export class ColdCheckpointRequired extends Error {
  constructor() { super("The local cache-prefix candidate could not be qualified"); }
}

export function localCacheEndpoint(base: string): string | undefined {
  try {
    const url = new URL(base);
    if (!["http:", "https:"].includes(url.protocol) || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
      || url.username || url.password || url.search || url.hash || !/^\/v1\/?$/.test(url.pathname)) return undefined;
    return url.origin;
  } catch { return undefined; }
}

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_RENDER_BYTES = 8 * 1024 * 1024;
const object = (value: unknown): Record<string, unknown> | undefined =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;

async function boundedJson(response: Response): Promise<unknown> {
  if (!response.ok || !response.body) throw new ColdCheckpointRequired();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_RENDER_BYTES) throw new ColdCheckpointRequired();
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } finally { await reader.cancel().catch(() => undefined); }
}

/** Require exact wire-prefix equality and a matching rendered-token proxy before attempting a no-tool request.
 * A server can render special tokens differently for generation; actual cache residency is measured from usage, never assumed. */
export async function cachedCheckpointBody(base: string, key: string, before: Record<string, unknown>,
  candidate: Record<string, unknown>, window: number, outputTokens: number, signal: AbortSignal): Promise<Record<string, unknown>> {
  const origin = localCacheEndpoint(base);
  if (!origin || !Array.isArray(before.messages) || !Array.isArray(candidate.messages) || before.model !== candidate.model
    || before.functions !== undefined || before.function_call !== undefined || before.response_format !== undefined
    || before.previous_response_id !== undefined || !Number.isSafeInteger(window) || window < 1
    || JSON.stringify(candidate.messages.slice(0, before.messages.length)) !== JSON.stringify(before.messages)) throw new ColdCheckpointRequired();
  const body: Record<string, unknown> = { ...before, messages: candidate.messages, stream: true,
    stream_options: { include_usage: true }, tool_choice: "none" };
  delete body.max_tokens;
  delete body.max_completion_tokens;
  if (candidate.max_completion_tokens !== undefined) body.max_completion_tokens = candidate.max_completion_tokens;
  else body.max_tokens = outputTokens;
  if (Buffer.byteLength(JSON.stringify(before)) > MAX_BODY_BYTES || Buffer.byteLength(JSON.stringify(body)) > MAX_BODY_BYTES) throw new ColdCheckpointRequired();
  const post = async (path: string, data: unknown): Promise<unknown> => boundedJson(await fetch(origin + path, {
    method: "POST", redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(5_000)]),
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` }, body: JSON.stringify(data),
  }));
  try {
    const render = async (request: Record<string, unknown>) => {
      const rendered = object(await post("/apply-template", request));
      const prompt = rendered?.prompt;
      if (typeof prompt !== "string") throw new ColdCheckpointRequired();
      const tokenized = object(await post("/tokenize", { content: prompt, add_special: false, parse_special: true, with_pieces: false }));
      const tokens = tokenized?.tokens;
      if (!Array.isArray(tokens) || !tokens.length || tokens.some(token => !Number.isSafeInteger(token) || token < 0)) throw new ColdCheckpointRequired();
      const count = object(await post("/v1/chat/completions/count_tokens", request))?.input_tokens;
      if (typeof count !== "number" || count !== tokens.length) throw new ColdCheckpointRequired();
      return tokens as number[];
    };
    const previous = await render(before);
    const next = await render(body);
    if (next.length <= previous.length || previous.some((token, index) => token !== next[index])
      || next.length + outputTokens > Math.floor(window * 0.9)) throw new ColdCheckpointRequired();
    signal.throwIfAborted();
    return body;
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof ColdCheckpointRequired) throw error;
    throw new ColdCheckpointRequired();
  }
}
