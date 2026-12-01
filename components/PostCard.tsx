import Image from "next/image";
import Link from "next/link";
import { formatDate, publishedDate } from "@/lib/format";
import { isAllowedImageUrl } from "@/lib/images";
import { postPath } from "@/lib/site";
import { categoryLabel } from "@/lib/slug";
import type { PostSummary } from "@/lib/types";

export function PostCard({ post }: { post: PostSummary }) {
  const date = publishedDate(post);
  return (
    <article className="border-b border-line py-6">
      <Link href={postPath(post.slug)} className="group flex flex-col-reverse gap-4 sm:flex-row">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold break-keep group-hover:underline">{post.title}</h2>
          <p className="mt-2 line-clamp-2 text-muted">{post.excerpt}</p>
          <p className="mt-3 text-sm text-muted">
            {categoryLabel(post.category)} · <time dateTime={date}>{formatDate(date)}</time>
          </p>
        </div>
        {post.thumbnail && isAllowedImageUrl(post.thumbnail) && (
          <div className="relative aspect-video w-full shrink-0 self-start overflow-hidden rounded-lg sm:w-48">
            <Image
              src={post.thumbnail}
              alt={post.title}
              fill
              sizes="(min-width: 640px) 192px, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </Link>
    </article>
  );
}
