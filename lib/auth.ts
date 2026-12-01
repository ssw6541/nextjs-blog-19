import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "./supabase/server";

/** 로그인했고 admins 테이블에 등록된 사용자만 돌려준다. */
export async function getAdmin() {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error) throw new Error(`관리자 확인 실패: ${error.message}`);
  return isAdmin === true ? { supabase, user } : null;
}

/** 모든 관리자 페이지에서 호출한다. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
