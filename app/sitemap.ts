import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/posts";
import { absoluteUrl, categoryPath, postPath } from "@/lib/site";
import type { PostSummary } from "@/lib/types";

const latestUpdate = (posts: PostSummary[]) =>
  posts.length
    ? new Date(Math.max(...posts.map((post) => Date.parse(post.updated_at))))
    : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  const categories = [...new Set(posts.map((post) => post.category))];

  return [
    { url: absoluteUrl("/"), lastModified: latestUpdate(posts) },
    ...categories.map((category) => ({
      url: absoluteUrl(categoryPath(category)),
      lastModified: latestUpdate(posts.filter((post) => post.category === category)),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(postPath(post.slug)),
      lastModified: new Date(post.updated_at),
    })),
  ];
}
