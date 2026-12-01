import Link from "next/link";
import { getCategories } from "@/lib/posts";
import { categoryPath, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { categoryLabel } from "@/lib/slug";

export default async function BlogLayout({ children }: LayoutProps<"/">) {
  const categories = await getCategories();

  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/" className="text-lg font-bold">
            {SITE_NAME}
          </Link>
          <nav aria-label="카테고리">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {categories.map((category) => (
                <li key={category}>
                  <Link href={categoryPath(category)} className="hover:underline">
                    {categoryLabel(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        <p>{SITE_DESCRIPTION}</p>
        <a href="/rss.xml" className="underline">
          RSS
        </a>
      </footer>
    </>
  );
}
