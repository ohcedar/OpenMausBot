import { afterEach, expect, it, vi } from "vitest";
import { OpenAICompatDriver } from "./openai-compat.ts";

const transport = vi.hoisted(() => ({ limits: [] as unknown[], requests: [] as RequestInit[] }));
vi.mock("undici", () => ({ default: {
  Agent: class { constructor(limits: unknown) { transport.limits.push(limits); } },
  fetch: async (_url: string, request: RequestInit) => {
    transport.requests.push(request);
    return new Response(JSON.stringify({ choices: [{ message: { content: "synthetic completion" }, finish_reason: "stop" }] }), { headers: { "content-type": "application/json" } });
  },
} }));
afterEach(() => { vi.unstubAllGlobals(); transport.requests.length = 0; });

it.each(["long reply", "unbounded checkpoint prefill"] as const)("keeps host cancellation while bypassing transport's five-minute cap for %s", async mode => {
  const controller = new AbortController();
  const fetch = vi.fn(async (url: string) => {
    if (url === "http://127.0.0.1:1/api/version") return new Response("Not Ollama", { status: 404 });
    if (url === "http://127.0.0.1:1/v1/models") return new Response(JSON.stringify({ data: [{ id: "fixture" }] }));
    throw new Error(`unexpected default transport request: ${url}`);
  });
  vi.stubGlobal("fetch", fetch);
  const instance = await OpenAICompatDriver.create({ instanceId: "transport-fixture", displayName: "Fixture", enabled: true,
    config: { url: "http://127.0.0.1:1/v1", apiKeyEnv: "FIXTURE_KEY", model: "fixture", ...(mode === "long reply" ? { replyWaitMinutes: 20 } : {}) }, environment: { FIXTURE_KEY: "synthetic-key" } });
  try {
    fetch.mockClear();
    if (mode === "long reply") expect(await instance.generateText!("fixture", { signal: controller.signal })).toBe("synthetic completion");
    else expect((await instance.generateCheckpoint!("fixture", { signal: controller.signal, maxTokens: 256, prefillTimeoutMs: null, idleTimeoutMs: 1000 })).text).toBe("synthetic completion");
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(["http://127.0.0.1:1/v1/models"]);
    expect(transport.limits).toContainEqual({ headersTimeout: 0, bodyTimeout: 0 });
    expect(transport.requests).toHaveLength(1);
    const request = transport.requests[0]!;
    expect(request.signal?.aborted).toBe(false);
    controller.abort();
    expect(request.signal?.aborted).toBe(true);
    const body = JSON.parse(String(request.body));
    expect(body.messages.at(-1).content).toContain("fixture");
    if (mode !== "long reply") expect(body.max_tokens).toBe(256);
  } finally { await instance.dispose(); }
});
