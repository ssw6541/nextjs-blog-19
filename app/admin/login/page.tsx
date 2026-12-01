import { LoginForm } from "@/components/admin/LoginForm";
import { SetupNotice } from "@/components/admin/SetupNotice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function LoginPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-bold">관리자 로그인</h1>
      <LoginForm />
    </div>
  );
}
