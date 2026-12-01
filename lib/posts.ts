import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publishedDate } from "./format";
import { samplePosts } from "./sample-posts";
import { isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/public";
import type { Post, PostSummary } from "./types";

export const POSTS_TAG = "posts";

const SUMMARY_COLUMNS =
  "id,slug,title,excerpt,thumbnail,category,tags,published,published_at,created_at,updated_at";
const PAGE_SIZE = 1000; // Supabase의 기본 최대 행 수

const byNewest = (a: PostSummary, b: PostSummary) =>
  Date.parse(publishedDate(b)) - Date.parse(publishedDate(a));

/** 공개된 모든 글(본문 제외), 최신순. 1시간마다 갱신하고, 관리자가 저장하면 즉시 만료한다. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(POSTS_TAG);

  if (!isSupabaseConfigured) {
    return [...samplePosts].sort(byNewest);
  }

  const supabase = createPublicClient();
  const posts: PostSummary[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("posts")
      .select(SUMMARY_COLUMNS)
      .eq("published", true)
      .order("published_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    // 오류를 빈 목록으로 캐시하지 않도록 던진다.
    if (error) throw new Error(`글 목록 조회 실패: ${error.message}`);
    posts.push(...(data as PostSummary[]));
    if (data.length < PAGE_SIZE) return posts;
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(POSTS_TAG);

  if (!isSupabaseConfigured) {
    return samplePosts.find((post) => post.slug === slug) ?? null;
  }

  const { data, error } = await createPublicClient()
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw new Error(`글 조회 실패: ${error.message}`);
  return data as Post | null;
}

export async function getCategories(): Promise<string[]> {
  const posts = await getPublishedPosts();
  return [...new Set(posts.map((post) => post.category))].sort();
}

export async function getPostsByCategory(category: string): Promise<PostSummary[]> {
  const posts = await getPublishedPosts();
  return posts.filter((post) => post.category === category);
}
