import type { Metadata } from "next";
import { PostCard } from "@/components/PostCard";
import { getPublishedPosts } from "@/lib/posts";
import { listMetadata } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const LATEST_COUNT = 20;

export const metadata: Metadata = listMetadata("/", SITE_NAME, SITE_DESCRIPTION);

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <div className="box">
        <h1 className="border-b-2 border-accent px-4 py-3 text-lg font-bold sm:px-6">새로 정리한 정보</h1>
        {posts.length === 0 && (
          <p className="px-4 py-8 text-muted sm:px-6">아직 정리된 정보가 없습니다.</p>
        )}
        {posts.slice(0, LATEST_COUNT).map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </>
  );
}
