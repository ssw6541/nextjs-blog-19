import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/PostCard";
import { getCategories, getPostsByCategory } from "@/lib/posts";
import { listMetadata } from "@/lib/seo";
import { categoryPath } from "@/lib/site";
import { categoryLabel, normalizeParam } from "@/lib/slug";

// 빌드 때 없던 카테고리도 완성된 HTML로 응답한다.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const categories = await getCategories();
  // cacheComponents에서는 빈 배열이면 빌드가 실패한다.
  return (categories.length ? categories : ["__placeholder__"]).map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/category/[category]">): Promise<Metadata> {
  const category = normalizeParam((await params).category);
  const posts = await getPostsByCategory(category);
  if (posts.length === 0) return { title: "카테고리를 찾을 수 없습니다" };

  const title = `${categoryLabel(category)} 글 목록`;
  const description = `${categoryLabel(category)} 카테고리의 글 ${posts.length}개를 모았습니다.`;
  return { title, ...listMetadata(categoryPath(category), title, description) };
}

export default async function CategoryPage({ params }: PageProps<"/category/[category]">) {
  const category = normalizeParam((await params).category);
  const posts = await getPostsByCategory(category);
  if (posts.length === 0) notFound();

  return (
    <div className="box">
      <h1 className="border-b-2 border-accent px-4 py-3 text-lg font-bold sm:px-6">
        {categoryLabel(category)} <span className="text-accent">({posts.length})</span>
      </h1>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
