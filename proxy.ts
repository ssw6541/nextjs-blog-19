import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveSlug } from "@/lib/resolve-slug";
import { postPath } from "@/lib/site";
import { normalizeParam } from "@/lib/slug";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) return refreshSession(request);

  const match = request.nextUrl.pathname.match(/^\/blog\/([^/]+)$/);
  if (!match) return NextResponse.next();

  const result = await resolveSlug(normalizeParam(match[1]));

  if (result.status === "redirect") {
    const url = new URL(postPath(result.slug), request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }
  if (result.status === "missing") {
    // 어떤 라우트에도 없는 경로로 rewrite해 화면이 전송되기 전에 404를 확정한다.
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  return NextResponse.next();
}

/** 서버 컴포넌트는 쿠키를 쓸 수 없으므로 만료된 로그인 토큰은 여기에서 갱신한다. */
async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/blog/:slug*", "/admin/:path*"],
};
