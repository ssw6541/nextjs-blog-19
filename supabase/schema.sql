-- Supabase 대시보드 > SQL Editor에서 실행합니다. 다시 실행해도 안전합니다.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (char_length(slug) between 1 and 100 and slug !~ '[[:space:]/?#%\\]'),
  title text not null check (btrim(title) <> ''),
  excerpt text not null default '',
  content text not null default '',
  thumbnail text,
  category text not null check (btrim(category) <> ''),
  tags text[] not null default '{}',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx
  on public.posts (published_at desc) where published;

-- 이전 slug -> 글. 글 id를 가리키므로 slug를 여러 번 바꿔도 한 번에 이동합니다.
create table if not exists public.post_redirects (
  old_slug text primary key,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- updated_at, published_at 자동 입력
create or replace function public.set_post_timestamps()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    new.created_at := old.created_at;
    new.published_at := old.published_at;
  end if;
  if new.published and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;

drop trigger if exists posts_timestamps on public.posts;
create trigger posts_timestamps before insert or update on public.posts
  for each row execute function public.set_post_timestamps();

-- slug 변경 이력 기록
create or replace function public.track_post_slug()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- 지금 쓰는 slug는 더 이상 리다이렉트 대상이 아닙니다.
  delete from public.post_redirects where old_slug = new.slug;
  -- 한 번이라도 공개했던 글만 이전 주소를 남깁니다.
  if tg_op = 'UPDATE' then
    if old.slug <> new.slug and old.published_at is not null then
      insert into public.post_redirects (old_slug, post_id)
      values (old.slug, new.id)
      on conflict (old_slug) do update set post_id = excluded.post_id, created_at = now();
    end if;
  end if;
  return null;
end $$;

drop trigger if exists posts_track_slug on public.posts;
create trigger posts_track_slug after insert or update of slug on public.posts
  for each row execute function public.track_post_slug();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- proxy.ts가 301/404를 결정할 때 사용합니다. 초안 정보는 노출하지 않습니다.
create or replace function public.resolve_slug(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select jsonb_build_object('status', 'ok')
       from public.posts where slug = p_slug and published),
    (select jsonb_build_object('status', 'redirect', 'slug', p.slug)
       from public.post_redirects r
       join public.posts p on p.id = r.post_id
      where r.old_slug = p_slug and p.published),
    jsonb_build_object('status', 'missing')
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.resolve_slug(text) to anon, authenticated;

-- 접근 권한(RLS)
alter table public.posts enable row level security;
alter table public.post_redirects enable row level security; -- 정책 없음: 함수로만 조회
alter table public.admins enable row level security;         -- 정책 없음: API로 직접 접근 불가

grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;

drop policy if exists "공개 글 읽기" on public.posts;
create policy "공개 글 읽기" on public.posts
  for select to anon, authenticated using (published);

drop policy if exists "관리자 전체 권한" on public.posts;
create policy "관리자 전체 권한" on public.posts
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 이미지 저장소
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-images', 'post-images', true, 3145728,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "관리자 이미지 관리" on storage.objects;
create policy "관리자 이미지 관리" on storage.objects
  for all to authenticated
  using (bucket_id = 'post-images' and (select public.is_admin()))
  with check (bucket_id = 'post-images' and (select public.is_admin()));

-- 관리자 등록: Authentication > Users에서 계정을 만든 뒤,
-- 아래 이메일을 바꾸고 주석을 풀어 실행합니다.
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'admin@example.com'
-- on conflict (user_id) do nothing; -- 이미 등록돼 있어도 오류가 나지 않습니다.
