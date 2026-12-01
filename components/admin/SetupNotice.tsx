export function SetupNotice() {
  return (
    <div className="rounded-lg border border-line p-4">
      <h1 className="text-xl font-bold">Supabase 설정이 필요합니다</h1>
      <p className="mt-2 text-muted">
        .env.local에 Supabase 주소와 키를 넣고 supabase/schema.sql을 실행하세요. 지금은 예시 글만
        표시됩니다. 자세한 순서는 README.md에 있습니다.
      </p>
    </div>
  );
}
