import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import "./globals.css";

const naverVerification = process.env.NAVER_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: naverVerification ? { "naver-site-verification": naverVerification } : undefined,
  },
  // 예시 글 상태로 배포했을 때 예시 글이 검색에 등록되지 않게 막는다.
  robots: isSupabaseConfigured ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body className="flex min-h-screen flex-col antialiased">{children}</body>
    </html>
  );
}
