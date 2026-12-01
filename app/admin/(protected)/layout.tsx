import { Suspense } from "react";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// 로그인 확인은 요청마다 쿠키를 읽으므로 Suspense 안에서 실행한다.
// 레이아웃은 화면을 이동할 때 다시 실행되지 않을 수 있어, 확인은 각 페이지에서 한다.
export default function ProtectedLayout({ children }: LayoutProps<"/admin">) {
  if (!isSupabaseConfigured) return <SetupNotice />;
  return <Suspense fallback={<p>불러오는 중…</p>}>{children}</Suspense>;
}
