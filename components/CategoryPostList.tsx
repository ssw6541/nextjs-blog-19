import Link from "next/link";
import { formatDate, publishedDate } from "@/lib/format";
import { categoryPath, postPath } from "@/lib/site";
import { categoryLabel } from "@/lib/slug";
import type { PostSummary } from "@/lib/types";

const VISIBLE = 5;

/** 글 아래에 같은 카테고리의 글 목록을 보여준다. 현재 글이 포함된 5개를 고른다. */
export function CategoryPostList({
  category,
  posts,
  currentId,
}: {
  category: string;
  posts: PostSummary[];
  currentId: string;
}) {
  const index = posts.findIndex((post) => post.id === currentId);
  const start = Math.max(0, Math.min(index - 2, posts.length - VISIBLE));

  return (
    <nav aria-label="같은 카테고리의 글" className="box mt-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 text-sm">
        <p className="font-bold">
          &lsquo;{categoryLabel(category)}&rsquo; 카테고리의 글{" "}
          <span className="text-accent">({posts.length})</span>
        </p>
        <Link href={categoryPath(category)} className="text-muted underline">
          전체 보기
        </Link>
      </div>
      <ul className="py-1 text-sm">
        {posts.slice(start, start + VISIBLE).map((post) => (
          <li key={post.id}>
            <Link
              href={postPath(post.slug)}
              aria-current={post.id === currentId ? "page" : undefined}
              className="flex items-center justify-between gap-3 px-4 py-2 hover:text-accent aria-[current=page]:font-bold aria-[current=page]:text-accent"
            >
              <span className="truncate">{post.title}</span>
              <time dateTime={publishedDate(post)} className="shrink-0 text-xs text-muted">
                {formatDate(publishedDate(post))}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
