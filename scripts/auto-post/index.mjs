// 사진 이야기 글 한 편을 만들어 발행한다.
//   npm run auto-post              발행
//   npm run auto-post:preview      글만 만들어 미리보기(업로드·저장 안 함)
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { slugify } from "../../lib/slug.ts";
import { buildMessages, buildReviewMessages, charCount, toExcerpt, toMarkdown } from "./article.mjs";
import { CATEGORY, THEMES } from "./config.mjs";
import { generateArticle } from "./exaone.mjs";
import { fetchWithRetry } from "./http.mjs";
import { downloadPhoto, photoIdsIn, pickPhotos } from "./pixabay.mjs";

const BUCKET = "post-images";
const PREVIEW_FILE = "auto-post-output/preview.md";
// npm이 --dry-run을 가로채면 npm_config_dry_run으로 전달되므로 함께 확인한다.
const dryRun =
  process.argv.includes("--dry-run") ||
  process.env.DRY_RUN === "true" ||
  process.env.npm_config_dry_run === "true";

function requireEnv(names) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length) throw new Error(`환경변수가 비어 있습니다: ${missing.join(", ")}`);
}

/** 가장 오랫동안 쓰지 않은 분야를 고른다. posts는 최신순이다. */
function pickTheme(posts) {
  const lastUsed = (theme) => {
    const index = posts.findIndex((post) => post.tags.includes(theme.name));
    return index < 0 ? Infinity : index;
  };
  const oldest = Math.max(...THEMES.map(lastUsed));
  const candidates = THEMES.filter((theme) => lastUsed(theme) === oldest);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

async function main() {
  requireEnv(["EXAONE_API_KEY", "PIXABAY_API_KEY", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]);
  if (!dryRun) requireEnv(["ADMIN_EMAIL", "ADMIN_PASSWORD"]);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, ""),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  if (!dryRun) {
    // service_role 키 대신 관리자 계정으로 로그인해 RLS 권한 안에서만 작업한다.
    const { error } = await supabase.auth.signInWithPassword({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    if (error) throw new Error(`관리자 로그인 실패: ${error.message}`);
  }

  try {
    if (!dryRun) {
      const { data: isAdmin, error } = await supabase.rpc("is_admin");
      if (error || isAdmin !== true) throw new Error("이 계정은 admins에 등록되어 있지 않습니다.");
    }
    await run(supabase);
  } finally {
    if (!dryRun) await supabase.auth.signOut({ scope: "local" });
  }
}

async function run(supabase) {
  const { data: previous, error } = await supabase
    .from("posts")
    .select("title,tags,content")
    .eq("category", CATEGORY)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`이전 글 조회 실패: ${error.message}`);

  const theme = pickTheme(previous);
  const recentTitles = previous.map((post) => post.title);
  const today = new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "Asia/Seoul" }).format(new Date());
  console.log(`분야: ${theme.name}`);

  const messages = buildMessages({ theme: theme.name, today, recentTitles });
  const draft = await generateArticle(messages, recentTitles);
  console.log("초안이 검사를 통과했습니다. 편집 검토를 시작합니다.");

  let article = draft;
  try {
    article = await generateArticle(buildReviewMessages(messages, draft), recentTitles, 3);
  } catch (error) {
    console.log(`::warning::편집 검토에 실패해 검사를 통과한 초안을 사용합니다. ${error.message}`);
  }
  console.log(`제목: ${article.title}`);

  const parts = [article.intro, ...article.sections, article.conclusion];
  console.log(`글자 수(서론·본론·결론): ${parts.map((item) => charCount(item.text)).join(", ")}`);

  console.log(`사진 검색어: ${parts.map((item) => item.imageQuery).join(" | ")}`);

  const found = await pickPhotos(
    parts.map((item) => item.imageQuery),
    theme.fallbackQuery,
    previous.flatMap((post) => photoIdsIn(post.content)),
  );

  if (dryRun) {
    // 미리보기에서만 Pixabay 주소를 임시로 사용한다.
    const photos = found.map((photo) => ({ ...photo, url: photo.webformatURL }));
    const preview = `# ${article.title}\n\n> 핵심 주제: ${article.message}\n\n![대표 사진](${photos[0].url})\n\n${toMarkdown(article, photos)}\n`;
    await mkdir("auto-post-output", { recursive: true });
    await writeFile(PREVIEW_FILE, preview, "utf8");
    await summary(preview);
    console.log(`미리보기를 저장했습니다: ${PREVIEW_FILE} (발행하지 않았습니다)`);
    return;
  }

  const slug = await publish(supabase, article, theme, found);
  await notifySite(slug, article.title);
}

async function publish(supabase, article, theme, found) {
  const bucket = supabase.storage.from(BUCKET);
  const uploaded = [];
  try {
    const photos = [];
    for (const photo of found) {
      const { bytes, type, extension } = await downloadPhoto(photo);
      const path = `auto/${crypto.randomUUID()}.${extension}`;
      const { error } = await bucket.upload(path, bytes, { contentType: type, cacheControl: "31536000" });
      if (error) throw new Error(`이미지 업로드 실패: ${error.message}`);
      uploaded.push(path);
      photos.push({ ...photo, url: bucket.getPublicUrl(path).data.publicUrl });
    }

    const base = slugify(article.title) || `photo-${Date.now()}`;
    const values = {
      title: article.title,
      excerpt: toExcerpt(article.intro.text),
      content: toMarkdown(article, photos),
      thumbnail: photos[0].url,
      category: CATEGORY,
      tags: [...new Set([theme.name, "사진", ...article.tags.map((tag) => tag.replace(/^#/, "").replaceAll(",", ""))])],
      published: true,
    };
    // 같은 주소가 있으면 뒤에 숫자를 붙인다.
    for (const slug of [base, `${base.slice(0, 85)}-${Date.now()}`]) {
      const { error } = await supabase.from("posts").insert({ ...values, slug });
      if (!error) return slug;
      if (error.code !== "23505") throw new Error(`글 저장 실패: ${error.message}`);
    }
    throw new Error("사용할 수 있는 주소(slug)를 만들지 못했습니다.");
  } catch (error) {
    // 글이 저장되지 않으면 올려 둔 이미지를 지운다.
    if (uploaded.length) await bucket.remove(uploaded);
    throw error;
  }
}

/** 배포된 사이트의 캐시를 비워 홈, sitemap, RSS에 바로 나타나게 한다. 실패해도 발행은 유지된다. */
async function notifySite(slug, title) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
  const address = `${site}/blog/${encodeURIComponent(slug)}`;
  console.log(`발행했습니다: ${address}`);
  await summary(`### 발행 완료\n\n[${title}](${address})`);

  if (!site || !process.env.REVALIDATE_SECRET) {
    console.log("::warning::NEXT_PUBLIC_SITE_URL 또는 REVALIDATE_SECRET이 없어 캐시를 갱신하지 않았습니다. 목록 반영이 늦어질 수 있습니다.");
    return;
  }
  try {
    await fetchWithRetry("캐시 갱신", `${site}/api/revalidate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.REVALIDATE_SECRET}` },
    });
    console.log("사이트 캐시를 갱신했습니다.");
  } catch (error) {
    console.log(`::warning::${error.message} 글은 발행되었으며 목록 반영이 늦어질 수 있습니다.`);
  }
}

async function summary(text) {
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
