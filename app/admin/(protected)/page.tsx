import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { postPath } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { PostSummary } from "@/lib/types";

type Row = Pick<PostSummary, "id" | "slug" | "title" | "published" | "updated_at">;

export default async function AdminPage() {
  if (!isSupabaseConfigured) return null;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("posts")
    .select("id,slug,title,published,updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`글 목록 조회 실패: ${error.message}`);
  const posts = data as Row[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">글 관리</h1>
        <div className="flex gap-2">
          <Link href="/admin/new" className="button button-primary">
            새 글
          </Link>
          <form action={logout}>
            <button className="button">로그아웃</button>
          </form>
        </div>
      </div>
      <ul className="mt-6">
        {posts.map((post) => (
          <li
            key={post.id}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-3"
          >
            <div>
              <Link href={`/admin/edit/${post.id}`} className="font-medium hover:underline">
                {post.title}
              </Link>
              <p className="text-sm text-muted">
                {post.published ? "공개" : "초안"} · {formatDate(post.updated_at)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {post.published && (
                <Link href={postPath(post.slug)} className="text-sm underline">
                  보기
                </Link>
              )}
              <DeleteButton id={post.id} title={post.title} />
            </div>
          </li>
        ))}
      </ul>
      {posts.length === 0 && <p className="mt-4 text-muted">아직 작성한 글이 없습니다.</p>}
    </>
  );
}
