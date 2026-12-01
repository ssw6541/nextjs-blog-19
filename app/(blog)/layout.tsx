import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";
import { getPublishedPosts } from "@/lib/posts";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default async function BlogLayout({ children }: LayoutProps<"/">) {
  const posts = await getPublishedPosts();

  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-8 text-center sm:py-10">
          <Link href="/" className="text-2xl font-bold sm:text-3xl">
            {SITE_NAME}
          </Link>
          <p className="mt-2 text-sm break-keep text-muted">{SITE_DESCRIPTION}</p>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 content-start gap-4 px-4 py-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
        {/* 본문을 HTML에서 먼저 두고, 넓은 화면에서만 사이드바를 왼쪽에 놓는다. */}
        <main className="min-w-0 lg:col-start-2 lg:row-start-1">{children}</main>
        <aside className="space-y-4 lg:col-start-1 lg:row-start-1">
          <Sidebar posts={posts} />
        </aside>
      </div>
      <footer className="border-t border-line bg-surface px-4 py-6 text-center text-sm text-muted">
        <p>© {SITE_NAME}</p>
        <a href="/rss.xml" className="underline">
          RSS
        </a>
      </footer>
    </div>
  );
}
