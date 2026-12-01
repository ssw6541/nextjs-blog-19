export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "해결노트";

export const SITE_DESCRIPTION =
  process.env.NEXT_PUBLIC_SITE_DESCRIPTION ||
  "자주 검색하는 오류 해결 방법과 시스템 파일 설치 방법을 정리하는 블로그입니다.";

export const DEFAULT_OG_IMAGE = "/og-default.png";

export const absoluteUrl = (path: string) => new URL(path, `${SITE_URL}/`).toString();

export const postPath = (slug: string) => `/blog/${encodeURIComponent(slug)}`;

export const categoryPath = (category: string) =>
  `/category/${encodeURIComponent(category)}`;
