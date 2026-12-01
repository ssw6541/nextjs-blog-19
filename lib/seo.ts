import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "./site";

/** alternates와 openGraph는 하위 페이지에서 통째로 덮어쓰이므로 공통값을 여기서 채운다. */
export const alternatesFor = (path: string): Metadata["alternates"] => ({
  canonical: path,
  types: { "application/rss+xml": [{ url: "/rss.xml", title: `${SITE_NAME} RSS` }] },
});

export function listMetadata(path: string, title: string, description: string): Metadata {
  return {
    description,
    alternates: alternatesFor(path),
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      locale: "ko_KR",
      title,
      description,
      images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_NAME }],
    },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE] },
  };
}
