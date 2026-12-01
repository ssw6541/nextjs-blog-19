// Pixabay 이미지 검색과 내려받기. 영구 직접 링크는 금지되어 있어 파일을 저장소에 옮겨 쓴다.
import { fetchWithRetry } from "./http.mjs";

const MAX_BYTES = 3 * 1024 * 1024; // post-images 저장소의 파일 크기 제한
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function search(query) {
  const url = new URL("https://pixabay.com/api/");
  url.search = new URLSearchParams({
    key: process.env.PIXABAY_API_KEY,
    q: query.slice(0, 100),
    lang: "en",
    image_type: "photo",
    orientation: "horizontal",
    safesearch: "true",
    min_width: "1280",
    per_page: "30",
  });
  const response = await fetchWithRetry("Pixabay 검색", url);
  return (await response.json()).hits ?? [];
}

/** 검색어의 낱말이 사진 태그에 몇 개 들어 있는지 센다. */
function tagScore(hit, query) {
  const tags = new Set(String(hit.tags ?? "").toLowerCase().split(/[^a-z0-9]+/));
  return query.toLowerCase().split(/\s+/).filter((word) => tags.has(word)).length;
}

/** 검색어마다 아직 쓰지 않은 사진을 하나씩 고른다. usedIds에는 이전 글에서 쓴 사진 번호를 넣는다. */
export async function pickPhotos(queries, fallbackQuery, usedIds) {
  const taken = new Set(usedIds);
  const cache = new Map(); // 같은 검색어는 한 번만 요청한다.
  const photos = [];

  for (const query of queries) {
    let photo;
    for (const candidate of [query, fallbackQuery, "photography camera"]) {
      if (!cache.has(candidate)) cache.set(candidate, await search(candidate));
      const unused = cache.get(candidate).filter((hit) => !taken.has(String(hit.id)));
      // 태그가 검색어와 가장 많이 겹치는 사진 중에서 무작위로 골라 글마다 다른 사진이 나오게 한다.
      const best = Math.max(0, ...unused.map((hit) => tagScore(hit, candidate)));
      const top = unused.filter((hit) => tagScore(hit, candidate) === best).slice(0, 10);
      photo = top[Math.floor(Math.random() * top.length)];
      if (photo) break;
    }
    if (!photo) throw new Error(`어울리는 사진을 찾지 못했습니다: ${query}`);
    if (!photo.pageURL?.startsWith("https://pixabay.com/")) {
      throw new Error("Pixabay 응답의 출처 주소가 올바르지 않습니다.");
    }
    taken.add(String(photo.id));
    photos.push(photo);
  }
  return photos;
}

export async function downloadPhoto(photo) {
  for (const source of [photo.largeImageURL, photo.webformatURL]) {
    if (!source) continue;
    const response = await fetchWithRetry("Pixabay 이미지", source);
    const type = response.headers.get("content-type")?.split(";")[0].trim() ?? "";
    const extension = TYPES[type];
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (extension && bytes.length > 0 && bytes.length <= MAX_BYTES) return { bytes, type, extension };
  }
  throw new Error(`사진을 내려받지 못했습니다: ${photo.id}`);
}

/** 이전 글의 출처 링크에서 사진 번호를 모은다. */
export const photoIdsIn = (markdown) =>
  [...markdown.matchAll(/https:\/\/pixabay\.com\/[^)>\s]*?-(\d+)\/?(?=[)>\s])/g)].map((match) => match[1]);
