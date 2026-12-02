// 시나리오(서론·본론 3개·결론)의 프롬프트, 검사, Markdown 변환
import { DISCLOSURE, PERSONA, TEXT_LENGTH } from "./config.mjs";

const { min, max } = TEXT_LENGTH;
const TITLE_LENGTH = { min: 10, max: 45 };

export const charCount = (text) => [...text].length;

export function buildMessages({ theme, recentTitles }) {
  const avoid = recentTitles.length
    ? recentTitles.map((title) => `- ${title}`).join("\n")
    : "- (아직 없음)";

  // 날짜를 알려 주면 모든 글이 지금 계절로 쏠리므로 알려 주지 않는다.
  const season =
    "언제 읽어도 쓸모 있는 주제를 정하세요. title, 소제목, 본문, image_query에 특정 계절, 월, 계절 날씨(눈, 단풍, 벚꽃 등)를 소재로 쓰지 않습니다.";

  const request = `이번 글의 분야: ${theme.name}
분야 안내: ${theme.focus}

이 분야에서 널리 알려지지 않은 마이너한 주제를 하나 정해 블로그 글을 써 주세요. 검색하면 흔하게 나오는 뻔한 주제는 피하되, 실제로 확인할 수 있는 내용만 다룹니다.
${season}

[이미 발행한 제목: 같거나 비슷한 주제는 피하세요]
${avoid}

[글의 구성]
1. message: 이 글이 전하려는 핵심 주제를 담은 한 문장
2. keyword: 핵심 주제를 대표하는 2~10자 낱말. 서론과 결론의 text에 똑같은 글자로 반드시 넣습니다.
3. intro(서론): 첫 문장은 반드시 물음표로 끝나는 질문입니다. 독자가 겪어 봤을 뜻밖의 상황이나 궁금증을 장면이 그려지게 묻습니다. 바로 답을 다 알려 주지 말고 "왜 그럴까?"가 남게 한 뒤, 이 글에서 전하려는 핵심 주제를 분명히 담습니다.
   - 좋은 첫 문장 예: "분명 눈으로 볼 땐 예뻤는데, 사진에는 왜 그 느낌이 안 담길까요?" (말투 예시일 뿐이니 그대로 베끼지 마세요.)
   - 나쁜 첫 문장 예: "오늘은 이 주제에 대해 알아볼게요."
4. sections(본론): 서로 겹치지 않는 소주제 정확히 3개. 각 소주제에는 독자가 새로 알게 되는 구체적인 사실이나 따라 할 수 있는 방법을 한 가지 이상 넣고, 무엇인지(어떻게 하는지)와 그런 이유를 설명합니다.
5. conclusion(결론): 본론을 정리하고 핵심 주제를 한 번 더 반복해 강조합니다. 서론 문장을 그대로 베끼지 않습니다.

[내용의 품질]
- title에서 약속한 내용은 본론에서 실제 내용으로 모두 설명합니다. 설명할 수 없는 내용은 title에 넣지 않습니다.
- 모든 문장은 그 부분의 소주제와 직접 관련이 있어야 합니다. 분량을 채우려고 상관없는 조언, 같은 말 반복, 감상만 있는 문장을 넣지 않습니다.
- 사실은 정확하게 설명합니다. 연도, 수치, 이름이 확실하지 않으면 쓰지 않고, 확실하지 않은 설명도 쓰지 않습니다. 소재가 실제로 존재하는지 확신할 수 없으면 다른 소재를 고릅니다.
- 우리말로 자연스럽게 읽히는 표현을 씁니다. 뜻이 모호한 비유는 피합니다.

[분량]
- intro, 본론 3개, 결론의 text는 각각 공백 포함 ${min}자 이상 ${max}자 이하입니다. ${min + 40}~${max - 30}자를 목표로, 5~7문장으로 쓰세요. 짧아지기 쉬우니 구체적인 방법과 이유로 채우세요.
- title은 ${TITLE_LENGTH.min}~${TITLE_LENGTH.max}자, heading은 30자 이내입니다.

[형식]
- text는 줄바꿈 없는 한 문단의 일반 문장입니다. Markdown, HTML, 이모지, 링크를 쓰지 않습니다.
- image_query는 그 부분에 어울리는 사진을 찾을 영어 검색어(2~4단어)입니다. 추상적인 말이나 사람 이름이 아니라 사진에 실제로 보이는 사물과 장면(동물 종류, 풍경, 물건 등)을 쓰세요. 글의 시간대, 장소가 사진에도 맞아야 합니다. 예를 들어 밤에 관한 글이면 다섯 검색어 모두에 night를 넣으세요. 5개 검색어는 서로 달라야 합니다.
- tags는 검색에 도움이 되는 한글 낱말 3~4개입니다.
- 아래 JSON 객체 하나만 출력하세요. 설명이나 코드 블록 표시는 붙이지 마세요.

{"title":"","message":"","keyword":"","tags":["","",""],
"intro":{"text":"","image_query":""},
"sections":[{"heading":"","text":"","image_query":""},{"heading":"","text":"","image_query":""},{"heading":"","text":"","image_query":""}],
"conclusion":{"heading":"","text":"","image_query":""}}`;

  return [
    { role: "system", content: PERSONA },
    { role: "user", content: request },
  ];
}

/** 검사를 통과한 초안을 편집자 시점에서 한 번 더 고치게 한다. */
export function buildReviewMessages(messages, article) {
  const toJson = ({ heading, text, imageQuery }) => ({ ...(heading && { heading }), text, image_query: imageQuery });
  const draft = {
    title: article.title,
    message: article.message,
    keyword: article.keyword,
    tags: article.tags,
    intro: toJson(article.intro),
    sections: article.sections.map(toJson),
    conclusion: toJson(article.conclusion),
  };
  return [
    ...messages,
    { role: "assistant", content: JSON.stringify(draft) },
    {
      role: "user",
      content: `이제 깐깐한 편집장이 되어 위 초안을 문장 하나씩 검토하고 고쳐 주세요.
1. 사실과 다르거나 부정확한 설명은 정확하게 고칩니다. 연도, 수치, 이름, 원인과 결과가 맞는지 특히 확인하고, 확신할 수 없으면 삭제합니다. 소재가 실제로 존재하는지도 다시 확인합니다.
2. 소주제와 상관없는 문장, 반복되는 문장, 분량 채우기용 문장은 관련 있는 구체적인 설명으로 바꿉니다.
3. title에서 약속한 방법이 본론에 없으면 본론을 보강하거나 title을 바꿉니다.
4. 서론 첫 문장이 궁금증을 일으키는 질문인지 확인하고, 밋밋하면 더 생생하게 고칩니다.
5. 어색한 표현은 쉽고 자연스러운 말로 고칩니다.
6. image_query가 글의 내용, 시간대, 장소와 맞는지 확인합니다.

처음에 안내한 구성, 분량, 형식 규칙은 그대로 지키고, 고친 JSON 객체 전체만 출력하세요.`,
    },
  ];
}

/** 모델 응답에서 JSON 객체를 꺼낸다. */
export function parseArticle(raw) {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("응답에 JSON 객체가 없습니다.");
  const json = text.slice(start, end + 1);
  try {
    return JSON.parse(json);
  } catch (error) {
    // EXAONE이 sections 배열을 닫는 ]를 빠뜨리는 경우가 있어 한 번만 보정해 본다.
    const repaired = json.replace(/\}(\s*,\s*"conclusion"\s*:)/, "}]$1");
    if (repaired === json) throw error;
    try {
      return JSON.parse(repaired);
    } catch {
      throw error;
    }
  }
}

const clean = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

const part = (value) => ({
  heading: clean(value?.heading),
  text: clean(value?.text),
  imageQuery: clean(value?.image_query).slice(0, 100),
});

export function normalizeArticle(data) {
  return {
    title: clean(data?.title),
    message: clean(data?.message),
    keyword: clean(data?.keyword),
    tags: Array.isArray(data?.tags) ? data.tags.map(clean).filter(Boolean).slice(0, 4) : [],
    intro: part(data?.intro),
    sections: Array.isArray(data?.sections) ? data.sections.map(part) : [],
    conclusion: part(data?.conclusion),
  };
}

function bigrams(text) {
  const letters = [...text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")];
  return new Set(letters.slice(1).map((letter, i) => letters[i] + letter));
}

/** 두 제목이 얼마나 겹치는지 0~1로 계산한다. */
export function similarity(a, b) {
  const left = bigrams(a);
  const right = bigrams(b);
  if (!left.size || !right.size) return 0;
  const shared = [...left].filter((item) => right.has(item)).length;
  return (2 * shared) / (left.size + right.size);
}

/** 발행 조건을 검사하고 문제 목록을 돌려준다. */
export function validateArticle(article, recentTitles) {
  const errors = [];
  const titleLength = charCount(article.title);
  if (titleLength < TITLE_LENGTH.min || titleLength > TITLE_LENGTH.max) {
    errors.push(`title은 ${TITLE_LENGTH.min}~${TITLE_LENGTH.max}자여야 합니다(현재 ${titleLength}자).`);
  }
  const duplicate = recentTitles.find((title) => similarity(title, article.title) >= 0.6);
  if (duplicate) errors.push(`이미 발행한 "${duplicate}"와 비슷합니다. 다른 주제로 글 전체를 새로 쓰세요.`);
  if (!article.message) errors.push("message가 비어 있습니다.");
  if (article.sections.length !== 3) {
    errors.push(`sections는 정확히 3개여야 합니다(현재 ${article.sections.length}개).`);
  }

  const parts = [
    ["intro", article.intro, false],
    ...article.sections.map((section, i) => [`sections[${i}]`, section, true]),
    ["conclusion", article.conclusion, true],
  ];
  for (const [name, item, needsHeading] of parts) {
    if (needsHeading && (!item.heading || charCount(item.heading) > 30)) {
      errors.push(`${name}.heading은 1~30자여야 합니다.`);
    }
    if (!item.imageQuery) errors.push(`${name}.image_query가 비어 있습니다.`);
    // 주소만 적어도 자동으로 링크가 되므로 아예 받지 않는다.
    if (/https?:\/\/|www\.|\S@\S+\.\S/i.test(`${item.heading} ${item.text}`)) {
      errors.push(`${name}에서 인터넷 주소와 이메일을 빼세요.`);
    }
    const length = charCount(item.text);
    if (length < min) {
      errors.push(`${name}.text가 ${length}자입니다. ${min}~${max}자가 되도록 ${min + 40 - length}자쯤 늘리세요.`);
    } else if (length > max) {
      errors.push(`${name}.text가 ${length}자입니다. ${min}~${max}자가 되도록 ${length - (max - 40)}자쯤 줄이세요.`);
    }
  }

  if (!/^[^.!?]*\?/.test(article.intro.text)) {
    errors.push("intro.text의 첫 문장은 물음표로 끝나는 질문이어야 합니다.");
  }

  if (!article.keyword) {
    errors.push("keyword가 비어 있습니다.");
  } else {
    for (const name of ["intro", "conclusion"]) {
      if (!article[name].text.includes(article.keyword)) {
        errors.push(`${name}.text에 핵심 낱말 "${article.keyword}"을(를) 그대로 넣으세요.`);
      }
    }
  }
  return errors;
}

/** 모델이 쓴 글자가 Markdown 문법(제목, 링크, 이미지, 목록 등)으로 해석되지 않게 한다. */
export const escapeMarkdown = (text) =>
  text
    .replace(/[\\`*_[\]<>#|~!&]/g, "\\$&")
    .replace(/^([-+=])/, "\\$1")
    .replace(/^(\d+)([.)])/, "$1\\$2");

const credit = (photo) =>
  `*사진: [${escapeMarkdown(photo.user)}](<${photo.pageURL}>) · Pixabay*`;

const figure = (photo, alt) => `![${escapeMarkdown(alt)}](${photo.url})\n\n${credit(photo)}`;

/**
 * 서론 이미지는 대표 이미지(thumbnail)로 글 제목 바로 아래에 표시되므로
 * 본문에는 출처만 적는다. photos 순서: 서론, 본론 3개, 결론
 */
export function toMarkdown(article, photos) {
  const [introPhoto, ...rest] = photos;
  const blocks = [...article.sections, article.conclusion].map((item, i) =>
    [
      figure(rest[i], `${item.heading} 관련 사진`),
      `## ${escapeMarkdown(item.heading)}`,
      escapeMarkdown(item.text),
    ].join("\n\n"),
  );

  return [
    credit(introPhoto),
    escapeMarkdown(article.intro.text),
    ...blocks.flatMap((block) => ["---", block]),
    "---",
    `*${DISCLOSURE}*`,
  ].join("\n\n");
}

export const toExcerpt = (text) => {
  const letters = [...text];
  return letters.length > 150 ? `${letters.slice(0, 149).join("")}…` : text;
};
