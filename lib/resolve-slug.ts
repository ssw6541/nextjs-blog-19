import { sampleRedirects, samplePosts } from "./sample-posts";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase/config";

export type SlugResolution =
  | { status: "ok" }
  | { status: "redirect"; slug: string }
  | { status: "missing" }
  /** DB 조회 실패. 정상 글을 404로 만들지 않도록 그대로 통과시킨다. */
  | { status: "unknown" };

/** proxy.ts에서 301과 404를 결정할 때 쓰는 가벼운 조회 */
export async function resolveSlug(slug: string): Promise<SlugResolution> {
  if (!isSupabaseConfigured) {
    if (samplePosts.some((post) => post.slug === slug)) return { status: "ok" };
    return Object.hasOwn(sampleRedirects, slug)
      ? { status: "redirect", slug: sampleRedirects[slug] }
      : { status: "missing" };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/resolve_slug`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ p_slug: slug }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as SlugResolution;
  } catch (error) {
    console.error("slug 확인 실패:", error);
    return { status: "unknown" };
  }
}
