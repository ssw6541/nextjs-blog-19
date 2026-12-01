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
      <h1 className="text-2xl font-bold">최신 글</h1>
      {posts.length === 0 && <p className="py-8 text-muted">아직 공개된 글이 없습니다.</p>}
      {posts.slice(0, LATEST_COUNT).map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </>
  );
}
