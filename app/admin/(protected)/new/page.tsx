import { PostForm } from "@/components/admin/PostForm";
import { requireAdmin } from "@/lib/auth";
import { getCategories } from "@/lib/posts";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function NewPostPage() {
  if (!isSupabaseConfigured) return null;
  await requireAdmin();
  const categories = await getCategories();
  return (
    <>
      <h1 className="text-2xl font-bold">새 글</h1>
      <PostForm categories={categories} />
    </>
  );
}
