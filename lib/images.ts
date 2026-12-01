const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");

/** next/image로 표시할 수 있는 주소인지 확인한다. next.config.ts의 허용 목록과 같아야 한다. */
export function isAllowedImageUrl(url: string): boolean {
  if (url.startsWith("/")) return !url.startsWith("//") && !url.includes("?");
  return Boolean(
    supabaseUrl && url.startsWith(`${supabaseUrl}/storage/v1/object/public/`),
  );
}
