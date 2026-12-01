import type { Post } from "./types";

// Supabase를 연결하기 전에만 사용하는 예시 글이다.
export const samplePosts: Post[] = [
  {
    id: "sample-1",
    slug: "윈도우-msvcp140-dll-없음-오류-해결",
    title: "윈도우 MSVCP140.dll 없음 오류 해결 방법",
    excerpt:
      "프로그램 실행 시 MSVCP140.dll이 없다는 오류가 나올 때 Microsoft Visual C++ 재배포 패키지로 해결하는 방법입니다.",
    content: `## 오류가 생기는 이유

\`MSVCP140.dll\`은 Microsoft Visual C++ 재배포 패키지에 포함된 파일입니다.

## 해결 방법

### 재배포 패키지 설치

Microsoft 공식 사이트에서 최신 **Visual C++ 재배포 패키지**를 내려받아 설치합니다. DLL 파일 하나만 따로 내려받는 방식은 안전하지 않습니다.

### 시스템 파일 검사

설치 후에도 오류가 나면 관리자 권한 PowerShell에서 실행합니다.

\`\`\`powershell
sfc /scannow
\`\`\`
`,
    thumbnail: null,
    category: "오류-해결",
    tags: ["윈도우", "DLL", "Visual C++"],
    published: true,
    published_at: "2026-11-20T01:00:00.000Z",
    created_at: "2026-11-20T01:00:00.000Z",
    updated_at: "2026-11-21T01:00:00.000Z",
  },
  {
    id: "sample-2",
    slug: "윈도우-net-framework-3-5-설치-방법",
    title: "윈도우에서 .NET Framework 3.5 설치하는 방법",
    excerpt: "오래된 프로그램에 필요한 .NET Framework 3.5를 설치하는 방법입니다.",
    content: `## 윈도우 기능에서 설치

1. **Windows 기능 켜기/끄기**를 엽니다.
2. **.NET Framework 3.5** 항목을 선택하고 확인을 누릅니다.

## 명령어로 설치

관리자 권한 명령 프롬프트에서 실행합니다.

\`\`\`dos
DISM /Online /Enable-Feature /FeatureName:NetFx3 /All
\`\`\`
`,
    thumbnail: null,
    category: "설치-방법",
    tags: ["윈도우", ".NET"],
    published: true,
    published_at: "2026-11-25T01:00:00.000Z",
    created_at: "2026-11-25T01:00:00.000Z",
    updated_at: "2026-11-25T01:00:00.000Z",
  },
];

// slug 변경 301 동작을 확인하기 위한 예시 (이전 slug → 현재 slug)
export const sampleRedirects: Record<string, string> = {
  "msvcp140-오류": "윈도우-msvcp140-dll-없음-오류-해결",
};
