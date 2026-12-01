"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getAdmin, requireAdmin } from "@/lib/auth";
import { isAllowedImageUrl } from "@/lib/images";
import { excerptFromMarkdown, validateMarkdown } from "@/lib/markdown";
import { POSTS_TAG } from "@/lib/posts";
import { slugify } from "@/lib/slug";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

export type FormState = { errors: string[] };

const NOT_CONFIGURED = "Supabase 환경변수가 설정되지 않았습니다.";
const SESSION_EXPIRED =
  "로그인이 만료되었습니다. 작성한 내용을 복사해 둔 뒤 다시 로그인하세요.";
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { errors: [NOT_CONFIGURED] };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: text(formData, "email"),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { errors: ["이메일 또는 비밀번호를 확인하세요."] };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { errors: ["관리자 권한이 없는 계정입니다."] };
  }
  redirect("/admin");
}

export async function logout() {
  if (isSupabaseConfigured) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function savePost(_state: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { errors: [NOT_CONFIGURED] };
  const admin = await getAdmin();
  if (!admin) return { errors: [SESSION_EXPIRED] };

  const id = text(formData, "id");
  const title = text(formData, "title");
  const content = String(formData.get("content") ?? "");
  const slug = slugify(text(formData, "slug") || title);
  const category = slugify(text(formData, "category"));
  const thumbnail = text(formData, "thumbnail");

  const errors = validateMarkdown(content);
  if (!title) errors.push("제목을 입력하세요.");
  if (!slug) errors.push("주소(slug)에 사용할 수 있는 글자나 숫자가 없습니다.");
  if (!category) errors.push("카테고리를 입력하세요.");
  if (!content.trim()) errors.push("본문을 입력하세요.");
  if (thumbnail && !isAllowedImageUrl(thumbnail)) {
    errors.push("대표 이미지는 이 화면에서 업로드한 이미지만 사용할 수 있습니다.");
  }
  if (errors.length) return { errors };

  const values = {
    slug,
    title,
    content,
    category,
    thumbnail: thumbnail || null,
    excerpt: text(formData, "excerpt") || excerptFromMarkdown(content),
    tags: [
      ...new Set(
        text(formData, "tags")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    ],
    published: formData.get("published") === "on",
  };

  const query = id
    ? admin.supabase.from("posts").update(values).eq("id", id)
    : admin.supabase.from("posts").insert(values);
  const { error } = await query.select("id").single();

  if (error) {
    return {
      errors: [
        error.code === "23505"
          ? "이미 사용 중인 주소(slug)입니다. 다른 값을 입력하세요."
          : `저장하지 못했습니다: ${error.message}`,
      ],
    };
  }

  // 글, 목록, 카테고리, sitemap, RSS 캐시를 모두 만료시킨다.
  updateTag(POSTS_TAG);
  redirect("/admin");
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("posts").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(`삭제하지 못했습니다: ${error.message}`);
  updateTag(POSTS_TAG);
  redirect("/admin");
}

export async function uploadImage(
  formData: FormData,
): Promise<{ url: string } | { error: string }> {
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };
  const admin = await getAdmin();
  if (!admin) return { error: SESSION_EXPIRED };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "이미지를 선택하세요." };
  const extension = IMAGE_EXTENSIONS[file.type];
  if (!extension) return { error: "JPG, PNG, WebP, GIF 이미지만 올릴 수 있습니다." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "이미지는 3MB 이하만 올릴 수 있습니다." };

  const bucket = admin.supabase.storage.from("post-images");
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await bucket.upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
  });
  if (error) return { error: `업로드하지 못했습니다: ${error.message}` };
  return { url: bucket.getPublicUrl(path).data.publicUrl };
}
