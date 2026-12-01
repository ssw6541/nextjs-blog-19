// EXAONE API(OpenAI 호환 chat completions)
import { normalizeArticle, parseArticle, validateArticle } from "./article.mjs";
import { fetchWithRetry } from "./http.mjs";

const BASE_URL = (process.env.EXAONE_BASE_URL || "https://api.exaone.ai/v1").replace(/\/+$/, "");
const MODEL = process.env.EXAONE_MODEL || "k-exaone_v2.5";
// 추론 강도(low, high, max). 다른 호스팅에서 지원하지 않으면 none으로 두어 보내지 않는다.
const REASONING_EFFORT = process.env.EXAONE_REASONING_EFFORT || "low";
const MAX_ATTEMPTS = 5;

async function chat(messages) {
  const response = await fetchWithRetry(
    "EXAONE",
    `${BASE_URL}/chat/completions`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.EXAONE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.8,
        // 추론 과정도 max_tokens에 포함되므로 넉넉하게 잡는다.
        max_tokens: 16000,
        ...(REASONING_EFFORT !== "none" && { reasoning_effort: REASONING_EFFORT }),
      }),
    },
    { timeoutMs: 300_000, retries: 2 },
  );
  const choice = (await response.json()).choices?.[0];
  if (choice?.finish_reason === "length") throw new Error("EXAONE 응답이 길이 제한에서 잘렸습니다.");
  const content = choice?.message?.content;
  if (!content) throw new Error("EXAONE 응답에 내용이 없습니다.");
  return content;
}

/** 원인을 알 수 있게 JSON이 깨진 위치의 앞뒤를 남긴다. */
function logBrokenJson(raw, error) {
  const position = Number(/position (\d+)/.exec(error.message)?.[1]);
  if (!Number.isFinite(position)) return;
  const json = raw.slice(raw.indexOf("{"));
  console.log(
    `깨진 위치 주변: ${JSON.stringify(json.slice(Math.max(0, position - 80), position))} ⟨여기⟩ ${JSON.stringify(json.slice(position, position + 40))}`,
  );
}

/** 발행 조건을 통과할 때까지 문제점을 알려 주며 다시 요청한다. 끝내 실패하면 발행하지 않는다. */
export async function generateArticle(messages, recentTitles, maxAttempts = MAX_ATTEMPTS) {
  let conversation = messages;
  let errors = [];

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const raw = await chat(conversation);
    let article;
    try {
      article = normalizeArticle(parseArticle(raw));
      errors = validateArticle(article, recentTitles);
    } catch (error) {
      errors = [`JSON을 읽을 수 없습니다: ${error.message}`];
      logBrokenJson(raw, error);
    }
    if (!errors.length) return article;

    console.log(`시나리오 검사 실패(${attempt}/${maxAttempts}):\n- ${errors.join("\n- ")}`);
    // 대화가 계속 길어지지 않도록 직전 응답과 수정 요청만 덧붙인다.
    conversation = [
      ...messages,
      { role: "assistant", content: raw },
      {
        role: "user",
        content: `다음 문제를 고쳐 주세요. 문제없는 부분은 그대로 두고, 같은 형식의 JSON 객체 전체를 다시 출력하세요.\n- ${errors.join("\n- ")}`,
      },
    ];
  }
  throw new Error(`발행 조건을 맞추지 못했습니다:\n- ${errors.join("\n- ")}`);
}
