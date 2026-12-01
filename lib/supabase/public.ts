import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./config";

/** 쿠키를 읽지 않는 익명 클라이언트. 'use cache' 안에서 쓸 수 있고 RLS상 공개 글만 보인다. */
export const createPublicClient = () =>
  createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
