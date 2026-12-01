import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { POSTS_TAG } from "@/lib/posts";

const hash = (value: string) => createHash("sha256").update(value).digest();

/** 관리자 화면 밖(자동 발행)에서 글을 저장했을 때 글 캐시를 만료시킨다. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(hash(given), hash(`Bearer ${secret}`))) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  // Route Handler에서는 updateTag를 쓸 수 없어 즉시 만료를 지정한다.
  revalidateTag(POSTS_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
