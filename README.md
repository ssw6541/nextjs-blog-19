# 오늘의 정보노트

분야를 가리지 않고 마이너한 정보를 집약하는 블로그입니다. Next.js(App Router) + Supabase로 만들었습니다. 검색엔진(Google, 네이버)이 글을 잘 수집하도록 구성했습니다.

## 실행 방법

```bash
npm install
npm run dev          # http://localhost:3000
```

프로덕션 확인:

```bash
npm run build
npm run start
```

Supabase를 연결하기 전에는 예시 글이 표시되고, 관리자 저장은 동작하지 않으며, 모든 페이지에 `noindex`가 붙습니다.

## Supabase 연결

1. Supabase 프로젝트를 만듭니다.
2. **SQL Editor**에서 `supabase/schema.sql` 전체를 실행합니다. 테이블, 트리거, 접근 권한, `post-images` 저장소가 만들어집니다.
3. **Authentication > Users**에서 관리자 계정(이메일, 비밀번호)을 만듭니다.
4. SQL Editor에서 이메일을 바꿔 실행합니다.

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```

5. 공개 회원가입은 끄는 것을 권장합니다(Authentication 설정의 신규 가입 허용 해제). 가입한 사용자가 있어도 `admins`에 없으면 글을 쓸 수 없습니다.
6. `.env.example`을 `.env`로 복사하고(이미 `.env`가 있으면 덮어쓰지 않습니다) Project URL과 anon(또는 publishable) 키를 입력합니다. **service_role/secret 키는 넣지 마세요.**
7. 개발 서버를 다시 시작하고(`npm run start`라면 다시 빌드) `/admin/login`에서 로그인합니다.

### 연결 후 확인

- [ ] 로그인하면 글 관리 화면이 열린다
- [ ] 초안을 저장하면 홈에 보이지 않고, 글 주소는 404다
- [ ] 공개로 저장하면 홈, 카테고리, `/sitemap.xml`에 바로 나타난다
- [ ] 대표 이미지와 본문 이미지가 업로드되고 화면에 표시된다
- [ ] 공개한 글의 slug를 바꾸면 이전 주소가 301로 이동한다
- [ ] 글을 삭제하면 해당 주소가 404가 된다

## 글 작성 규칙

- 본문은 Markdown입니다. 제목은 `##` → `###` 순서로 씁니다. `#`은 `h2`로 표시합니다.
- 이미지는 관리자 화면에서 업로드합니다. 설명(alt)이 없거나 외부 주소인 이미지는 저장되지 않습니다.
- 원시 HTML은 표시되지 않습니다.

## 자동 발행 (12시간마다)

GitHub Actions([.github/workflows/auto-post.yml](.github/workflows/auto-post.yml))가 한국 시간 09:17, 21:17에 마이너한 정보 글을 발행합니다. 그림 작법, 운동 요령, 희귀 동물, 해외 상식, 역사 등 분야를 돌아가며 쓰고, 분야마다 카테고리가 따로 만들어집니다. EXAONE이 글을 쓰고, Pixabay 사진을 Supabase 저장소에 옮겨 씁니다.

- 구성: 서론(대표 이미지, 제목, 글) → 본론 3개(이미지, 소제목, 글) → 결론(이미지, 제목, 글). 각 글은 공백 포함 200~300자입니다.
- 글자 수, 구성, 서론 첫 문장의 질문 여부, 핵심 낱말 반복, 제목 중복을 검사합니다. 초안이 5번 안에 통과하지 못하면 발행하지 않고 실행이 실패합니다.
- 통과한 초안은 EXAONE이 편집자 역할로 한 번 더 고칩니다. 고친 글이 3번 안에 검사를 통과하지 못하면 초안을 사용합니다.
- 말투, 주제 분야(추가는 `THEMES`에 항목 하나), 분량은 [scripts/auto-post/config.mjs](scripts/auto-post/config.mjs)에서 바꿉니다. 오래 안 쓴 분야부터 돌아갑니다.
- 글의 사실 여부는 자동으로 검사하지 않습니다. 발행된 글은 `/admin`에서 확인하고 고칠 수 있습니다.

### 준비

1. [EXAONE API](https://docs.exaone.ai/en/docs/quick-start)와 [Pixabay](https://pixabay.com/api/docs/)에서 API 키를 발급받습니다.
2. GitHub 저장소의 **Settings > Secrets and variables > Actions**에 등록합니다.

   | 구분 | 이름 | 값 |
   |---|---|---|
   | Secret | `EXAONE_API_KEY` | EXAONE API 키 |
   | Secret | `PIXABAY_API_KEY` | Pixabay API 키 |
   | Secret | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | `admins`에 등록된 계정 |
   | Secret | `REVALIDATE_SECRET` | 직접 만든 긴 무작위 문자열 |
   | Variable | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | Variable | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon 키 (service_role 금지) |
   | Variable | `NEXT_PUBLIC_SITE_URL` | 배포한 사이트 주소 |
   | Variable(선택) | `EXAONE_BASE_URL`, `EXAONE_MODEL`, `EXAONE_REASONING_EFFORT` | 기본값 `https://api.exaone.ai/v1`, `k-exaone_v2.5`, `low`. 다른 호스팅이 추론 강도를 지원하지 않으면 `none` |

3. 호스팅 서비스(Vercel)에도 같은 `REVALIDATE_SECRET`을 등록하고 다시 배포합니다. 발행 직후 홈, sitemap을 갱신하는 데 씁니다. `ADMIN_EMAIL`, `ADMIN_PASSWORD`는 Vercel에 넣지 않습니다.

무작위 문자열은 `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`로 만들 수 있습니다.

### 실행

1. 변경 내용을 기본 브랜치(`main`)에 푸시합니다. 예약 실행은 기본 브랜치의 워크플로만 동작합니다.
2. **Actions > 자동 글 발행 > Run workflow**를 `dry_run`을 켠 채 실행합니다. 실행 요약에서 미리보기를 확인합니다. 미리보기는 발행하지 않지만 API는 호출합니다.
3. 결과가 괜찮으면 `dry_run`을 끄고 한 번 실행해 실제 발행을 확인합니다.

로컬에서는 `.env`에 같은 값을 넣고 `npm run auto-post:preview`로 미리 볼 수 있습니다(Node 24 이상). `npm run auto-post`는 **실제로 발행**합니다.

- 예약 실행은 GitHub 사정에 따라 늦어지거나 빠질 수 있습니다.
- 공개 저장소는 60일 동안 활동이 없으면 예약 실행이 꺼집니다. Actions 화면에서 다시 켭니다.
- 멈추려면 Actions 화면에서 워크플로를 **Disable** 합니다.

## 환경변수

로컬 환경변수 파일은 `.env` 하나만 사용합니다. `.env.local`은 만들지 마세요. 있으면 `.env`보다 우선 적용됩니다. 항목은 `.env.example`을 참고하세요. 배포할 때는 호스팅 서비스에 같은 값을 등록합니다.

## 캐시와 URL 처리

- `cacheComponents`를 사용하므로 `export const revalidate` 대신 `'use cache'` + `cacheLife('hours')`를 씁니다(`lib/posts.ts`). 1시간 주기로 갱신하고, 관리자 화면에서 저장하거나 삭제하면 즉시 만료합니다.
- Supabase 대시보드에서 직접 수정한 내용은 캐시 때문에 늦게 반영될 수 있습니다.
- `proxy.ts`가 글 요청마다 `resolve_slug`를 한 번 호출해 301과 404를 결정합니다. 조회에 실패하면 요청을 그대로 통과시킵니다.
- 카테고리 주소가 바뀌어도 자동 리다이렉트는 없습니다.

## 배포

1. 호스팅 서비스에 환경변수를 등록합니다. `NEXT_PUBLIC_SITE_URL`은 실제 주소(`https://...`)여야 합니다. 비어 있으면 canonical, sitemap이 `localhost`를 가리킵니다.
2. `NEXT_PUBLIC_*` 값을 바꾸면 다시 빌드합니다.
3. 도메인이 정해지기 전에는 검색엔진 등록을 미룹니다. 임시 주소로 등록하면 도메인을 바꿀 때 주소를 옮기는 작업이 필요합니다.
4. 사이트명을 바꾸면 기본 공유 이미지 `public/og-default.png`도 원하는 이미지로 교체합니다(1200×630).

## 검색엔진 등록

`https://내도메인.com`을 실제 도메인으로 바꿔 사용합니다.

### Google Search Console

1. URL 접두어 속성을 추가하고 **HTML 태그** 확인 방식을 선택합니다.
2. 태그의 `content` 값만 `GOOGLE_SITE_VERIFICATION`에 넣고 다시 배포한 뒤 확인합니다.
3. **Sitemaps** 메뉴에 `https://내도메인.com/sitemap.xml`을 제출합니다.

### 네이버 서치어드바이저

1. 사이트를 등록하고 **HTML 태그** 소유 확인을 선택합니다.
2. `content` 값만 `NAVER_SITE_VERIFICATION`에 넣고 다시 배포한 뒤 확인합니다.
3. **요청 > 사이트맵 제출**: `https://내도메인.com/sitemap.xml`

## 배포 후 SEO 확인 목록

- [ ] `/robots.txt`: 전체 허용, `/admin` 차단, sitemap이 실제 도메인
- [ ] `/sitemap.xml`: 홈, 카테고리, 공개 글만 있고 `localhost`가 없음
- [ ] `/rss.xml`이 404이고 페이지 어디에도 RSS 링크가 없음
- [ ] 글의 "페이지 소스 보기": 본문, `<title>`, description, canonical이 HTML에 있음
- [ ] 글 소스에 `noindex`가 없음 (있으면 Supabase 환경변수 누락 확인)
- [ ] `og:type`이 `article`, `og:image`와 발행일이 있고 이미지 주소가 열림
- [ ] 글의 `h1`이 하나이고 본문은 `h2`, `h3` 순서
- [ ] Google [리치 결과 테스트](https://search.google.com/test/rich-results)와 [Schema 검사기](https://validator.schema.org/)에서 BlogPosting 오류 없음
- [ ] 상태 코드: 정상 글 200, 없는 글 404, 이전 slug 301

  ```powershell
  curl.exe -I https://내도메인.com/blog/글-slug
  ```

- [ ] 네이버 로봇 응답에도 제목과 메타태그가 `<head>`에 있음

  ```powershell
  curl.exe -A "Yeti/1.1" https://내도메인.com/blog/글-slug
  ```

- [ ] Search Console **URL 검사**와 서치어드바이저 **웹 페이지 최적화/수집 요청**에서 대표 글 확인
- [ ] 휴대전화에서 가로 스크롤 없이 읽히고, 긴 코드 블록은 블록 안에서만 스크롤됨

검색 등록은 수집을 돕는 절차이며 노출 시점이나 순위를 보장하지 않습니다.
