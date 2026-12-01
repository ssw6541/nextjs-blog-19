import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/PostForm";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/posts";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Post } from "@/lib/types";

export default async function EditPostPage({ params }: PageProps<"/admin/edit/[id]">) {
  if (!isSupabaseConfigured) return null;
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  // 22P02: UUID 형식이 아닌 id
  if (error && error.code !== "22P02") throw new Error(`글 조회 실패: ${error.message}`);
  if (!data) notFound();

  const post = data as Post;
  const categories = await getCategories();
  return (
    <>
      <h1 className="text-2xl font-bold">글 수정</h1>
      <PostForm key={`${post.id}-${post.updated_at}`} post={post} categories={categories} />
    </>
  );
}
