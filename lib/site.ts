export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "오늘의 정보노트";

export const SITE_DESCRIPTION =
  process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
  "분야를 가리지 않고, 쉽게 찾기 어려운 마이너한 정보를 한곳에 모아 정리하는 블로그입니다.";

export const DEFAULT_OG_IMAGE = "/og-default.png";

export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString();

export const postPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`;

export const categoryPath = (category: string) =>
  `/category/${encodeURIComponent(category)}`;
