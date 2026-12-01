import Link from "next/link";
import { categoryPath, postPath, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { categoryLabel } from "@/lib/slug";
import type { PostSummary } from "@/lib/types";

const RECENT_COUNT = 5;

// 상자 제목은 heading을 쓰지 않는다. 본문의 h1~h3 계층에 섞이지 않게 한다.
const boxTitle = "border-b border-line px-4 py-2.5 text-sm font-bold";

/** posts는 최신순이어야 한다. */
export function Sidebar({ posts }: { posts: PostSummary[] }) {
  const counts = new Map<string, number>();
  for (const { category } of posts) counts.set(category, (counts.get(category) ?? 0) + 1);
  const categories = [...counts].sort(([a], [b]) => a.localeCompare(b, "ko"));

  return (
    <>
      <section className="box px-4 py-6 text-center">
        <div
          aria-hidden="true"
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent text-2xl font-bold text-white"
        >
          {SITE_NAME.slice(0, 1)}
        </div>
        <p className="mt-3 font-bold">{SITE_NAME}</p>
        <p className="mt-2 text-sm break-keep text-muted">{SITE_DESCRIPTION}</p>
        <a href="/rss.xml" className="mt-3 inline-block text-sm text-muted underline">
          RSS 구독
        </a>
      </section>

      <nav aria-label="카테고리" className="box">
        <p className={boxTitle}>카테고리</p>
        <ul className="py-2 text-sm">
          <li>
            <Link href="/" className="block px-4 py-1.5 hover:text-accent">
              전체보기 <span className="text-muted">({posts.length})</span>
            </Link>
          </li>
          {categories.map(([category, count]) => (
            <li key={category}>
              <Link href={categoryPath(category)} className="block px-4 py-1.5 hover:text-accent">
                {categoryLabel(category)} <span className="text-muted">({count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {posts.length > 0 && (
        <nav aria-label="최근 글" className="box">
          <p className={boxTitle}>최근 글</p>
          <ul className="py-2 text-sm">
            {posts.slice(0, RECENT_COUNT).map((post) => (
              <li key={post.id}>
                <Link href={postPath(post.slug)} className="block truncate px-4 py-1.5 hover:text-accent">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
