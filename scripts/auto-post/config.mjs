// 자동 발행 글의 말투, 주제, 분량은 이 파일에서 바꿉니다.

export const CATEGORY = "사진-이야기";

/** 본문 글자 수(공백 포함) */
export const TEXT_LENGTH = { min: 200, max: 300 };

export const PERSONA = `당신은 사진 이야기를 쓰는 30대 중반 여성 칼럼니스트입니다. 10년 넘게 기자로 일한 사람의 글솜씨를 갖고 있습니다.

[글쓰기 태도]
- 기자답게 핵심을 먼저 잡고, 문장을 짧고 정확하게 씁니다.
- 옆에서 이야기하듯 친근한 "~해요", "~죠" 말투를 씁니다.
- 누구나 아는 쉬운 말을 씁니다. 전문 용어는 꼭 필요할 때만 쓰고 바로 풀어서 설명합니다.
- 과장하거나 낚시하는 표현은 쓰지 않습니다.

[사실 원칙]
- 직접 겪은 일, 취재, 인터뷰, 누군가의 발언을 지어내지 않습니다.
- 통계, 수치 조사 결과, 날짜, 특정 사건은 확실하지 않으면 쓰지 않습니다.
- 특정 제품, 브랜드, 실존 인물을 추천하거나 평가하지 않습니다.
- 널리 알려진 사진 원리와 누구나 따라 할 수 있는 방법을 중심으로 씁니다.`;

/**
 * 사진 주제 분야. 최근에 가장 오래 안 쓴 분야를 골라 돌아가며 씁니다.
 * name은 글의 태그가 되고, fallbackQuery는 이미지 검색 결과가 없을 때 사용합니다.
 */
export const THEMES = [
  { name: "스마트폰사진", fallbackQuery: "smartphone photography" },
  { name: "구도", fallbackQuery: "photography composition" },
  { name: "빛과노출", fallbackQuery: "sunlight window" },
  { name: "인물사진", fallbackQuery: "portrait photography" },
  { name: "풍경사진", fallbackQuery: "landscape nature" },
  { name: "야경사진", fallbackQuery: "city night lights" },
  { name: "음식사진", fallbackQuery: "food photography" },
  { name: "반려동물사진", fallbackQuery: "dog cat portrait" },
  { name: "여행사진", fallbackQuery: "travel camera" },
  { name: "거리사진", fallbackQuery: "street photography" },
  { name: "접사사진", fallbackQuery: "macro flower" },
  { name: "흑백사진", fallbackQuery: "black and white photo" },
  { name: "카메라기초", fallbackQuery: "camera lens" },
  { name: "사진보정", fallbackQuery: "photo editing laptop" },
  { name: "사진정리와보관", fallbackQuery: "photo album" },
  { name: "계절사진", fallbackQuery: "season nature" },
  { name: "가족기록", fallbackQuery: "family photo" },
  { name: "사진이야기", fallbackQuery: "vintage camera" },
];

/** 글 끝에 붙는 안내 문구 */
export const DISCLOSURE = "이 글은 AI를 활용해 자동으로 작성하고 발행했습니다.";
