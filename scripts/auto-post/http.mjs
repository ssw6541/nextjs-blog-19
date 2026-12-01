const RETRY_STATUS = new Set([429, 500, 502, 503, 504]);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 일시적인 오류는 잠시 기다렸다가 다시 시도한다.
 * Pixabay는 API 키가 주소에 들어가므로 오류 메시지에 주소를 넣지 않는다.
 */
export async function fetchWithRetry(label, url, options = {}, { timeoutMs = 30_000, retries = 3 } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    let response;
    let failure;
    try {
      response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      failure = `연결 실패(${error.name})`;
    }
    if (response?.ok) return response;

    const retryable = !response || RETRY_STATUS.has(response.status);
    if (!retryable || attempt >= retries) {
      const detail = response ? `HTTP ${response.status} ${(await response.text()).slice(0, 300)}` : failure;
      throw new Error(`${label} 요청 실패: ${detail}`);
    }
    const retryAfter = Number(response?.headers.get("retry-after"));
    const delay = retryAfter > 0 ? Math.min(retryAfter, 60) * 1000 : 3000 * 2 ** attempt;
    console.log(`${label} 요청을 ${Math.round(delay / 1000)}초 뒤에 다시 시도합니다.`);
    await wait(delay);
  }
}
