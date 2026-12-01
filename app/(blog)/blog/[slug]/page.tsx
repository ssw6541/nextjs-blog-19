import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryPostList } from "@/components/CategoryPostList";
import { JsonLd } from "@/components/JsonLd";
import { PostContent } from "@/components/PostContent";
import { formatDate, publishedDate } from "@/lib/format";
import { isAllowedImageUrl } from "@/lib/images";
import { getPostBySlug, getPostsByCategory, getPublishedPosts } from "@/lib/posts";
import { alternatesFor } from "@/lib/seo";
import { absoluteUrl, categoryPath, DEFAULT_OG_IMAGE, postPath, SITE_NAME } from "@/lib/site";
import { categoryLabel, normalizeParam } from "@/lib/slug";

// 빌드 후에 쓴 글도 빈 화면 없이 완성된 HTML로 응답한다.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  // cacheComponents에서는 빈 배열이면 빌드가 실패한다.
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPostBySlug(normalizeParam((await params).slug));
  if (!post) return { title: "글을 찾을 수 없습니다" };

  const path = postPath(post.slug);
  const images = [{ url: post.thumbnail || DEFAULT_OG_IMAGE, alt: post.title }];

  return {
    title: post.title,
    description: post.excerpt,
    alternates: alternatesFor(path),
    openGraph: {
      type: "article",
      url: path,
      siteName: SITE_NAME,
      locale: "ko_KR",
      title: post.title,
      description: post.excerpt,
      images,
      publishedTime: publishedDate(post),
      modifiedTime: post.updated_at,
      section: categoryLabel(post.category),
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPostBySlug(normalizeParam((await params).slug));
  if (!post) notFound();

  const categoryPosts = await getPostsByCategory(post.category);
  const url = absoluteUrl(postPath(post.slug));
  const date = publishedDate(post);
  const organization = { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") };

  return (
    <>
      <article className="box px-4 py-6 sm:px-8 sm:py-8">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            image: [absoluteUrl(post.thumbnail || DEFAULT_OG_IMAGE)],
            datePublished: date,
            dateModified: post.updated_at,
            url,
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            author: organization,
            publisher: organization,
            articleSection: categoryLabel(post.category),
            keywords: post.tags.join(", "),
            inLanguage: "ko-KR",
          }}
        />
        <header className="mb-8 border-b border-line pb-5">
          <Link href={categoryPath(post.category)} className="text-sm font-bold text-accent hover:underline">
            {categoryLabel(post.category)}
          </Link>
          <h1 className="mt-2 text-2xl leading-snug font-bold break-keep sm:text-3xl">{post.title}</h1>
          <p className="mt-3 text-sm text-muted">
            <time dateTime={date}>{formatDate(date)}</time>
            {formatDate(post.updated_at) !== formatDate(date) && (
              <>
                {" "}
                · 수정 <time dateTime={post.updated_at}>{formatDate(post.updated_at)}</time>
              </>
            )}
          </p>
        </header>
        {post.thumbnail && isAllowedImageUrl(post.thumbnail) && (
          <div className="relative mb-8 aspect-video overflow-hidden rounded-lg">
            <Image
              src={post.thumbnail}
              alt={post.title}
              fill
              preload
              sizes="(min-width: 768px) 736px, 100vw"
              className="object-cover"
            />
          </div>
        )}
        <PostContent content={post.content} />
        {post.tags.length > 0 && (
          <ul aria-label="태그" className="mt-10 flex flex-wrap gap-2 text-sm text-muted">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded-full border border-line px-3 py-1">
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </article>
    <CategoryPostList category={post.category} posts={categoryPosts} currentId={post.id} />
    </>
  );
}
