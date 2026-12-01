/** 제목을 URL용 slug로 바꾼다. 한글은 그대로 두고 공백과 기호는 '-'로 바꾼다. */
export function slugify(input: string): string {
  return input
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

/** URL에서 받은 값은 퍼센트 인코딩 상태이거나 NFD(분리된 한글)일 수 있다. */
export function normalizeParam(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // 잘못된 인코딩은 원문 그대로 둔다. 일치하는 글이 없으면 404가 된다.
  }
  return decoded.normalize("NFC");
}

export const categoryLabel = (category: string) => category.replace(/-/g, " ");
