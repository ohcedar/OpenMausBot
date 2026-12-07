import { afterEach, expect, it, vi } from "vitest";
import { reviewApproval } from "../approval-review.ts";
import { serverLine } from "../server-lines.ts";
import { OpenAICompatDriver } from "./openai-compat.ts";

afterEach(() => vi.unstubAllGlobals());

it.each(["gpt-4o", "o3", "local-model"])("does not assume reviewer effort support for %s on a generic endpoint", async model => {
  const bodies: Record<string, unknown>[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL, init?: RequestInit) => {
    if (!String(url).endsWith("/chat/completions")) return new Response("", { status: 404 });
    bodies.push(JSON.parse(String(init?.body)));
    const frame = { choices: [{ index: 0, delta: { content: JSON.stringify({ decision: "allow", reason: "Synthetic read authorized." }) }, finish_reason: "stop" }] };
    return new Response(`data: ${JSON.stringify(frame)}\n\ndata: [DONE]\n\n`, { headers: { "content-type": "text/event-stream" } });
  }));
  const provider = await OpenAICompatDriver.create({ instanceId: "fixture", displayName: "Fixture", enabled: true,
    config: OpenAICompatDriver.decodeConfig({ url: "http://127.0.0.1:9/v1", apiKeyEnv: "FIXTURE_KEY", model }), environment: { FIXTURE_KEY: "synthetic" } });
  const input = { action: { tool: "read_status", arguments: {} }, session: { instanceId: "fixture", model, variant: "high" },
    messages: [{ id: "person", at: 1, role: "user" as const, kind: "text" as const, text: "Read the synthetic status." }],
    getProvider: () => provider, isCurrent: () => true };
  try {
    expect(provider.adapter.capabilities.approvalReviewEffortLevels).toBeUndefined();
    expect(await reviewApproval({ ...input, settings: {} })).toMatchObject({ decision: "allow" });
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).not.toHaveProperty("reasoning_effort");
    for (const effort of ["none", "high", "max"] as const) {
      expect(await reviewApproval({ ...input, settings: { model: { ...input.session, effort } } }))
        .toMatchObject({ decision: "ask", reason: expect.stringContaining("effort is not supported") });
    }
    expect(bodies).toHaveLength(1);
  } finally { await provider.dispose(); }
});

it.each([
  { levels: ["high", "low", "none"], parameter: "reasoning_effort", expected: "none" },
  { levels: ["high", "medium", "low"], parameter: "reasoning", expected: "low" },
])("uses $expected for inherited review on endpoints that accept $parameter", async ({ levels, parameter, expected }) => {
  const model = "local-model";
  const bodies: Record<string, unknown>[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL, init?: RequestInit) => {
    if (String(url).endsWith("/models")) return Response.json({
      data: [{ id: model, supported_parameters: [parameter], reasoning_efforts: levels }],
    });
    if (!String(url).endsWith("/chat/completions")) return new Response("", { status: 404 });
    bodies.push(JSON.parse(String(init?.body)));
    return Response.json({ choices: [{ message: { content: JSON.stringify({ decision: "allow", reason: "Synthetic read authorized." }) }, finish_reason: "stop" }] });
  }));
  const provider = await OpenAICompatDriver.create({ instanceId: "fixture", displayName: "Fixture", enabled: true,
    config: OpenAICompatDriver.decodeConfig({ url: "http://127.0.0.1:9/v1", apiKeyEnv: "FIXTURE_KEY", model }), environment: { FIXTURE_KEY: "synthetic" } });
  const session = { instanceId: "fixture", model, variant: levels[0]! };
  const input = { action: { tool: "read_status", arguments: {} }, session, getProvider: () => provider, isCurrent: () => true, messages: [] };
  const wireValue = (value: string) => parameter === "reasoning" ? { effort: value } : value;
  try {
    await provider.refreshModels!();
    expect(await reviewApproval({ ...input, settings: {} })).toMatchObject({ decision: "allow", reviewer: { model, variant: expected } });
    expect(bodies.at(-1)).toMatchObject({ model, [parameter]: wireValue(expected) });
    expect(await reviewApproval({ ...input, settings: { model: session } })).toMatchObject({ decision: "allow", reviewer: session });
    expect(bodies.at(-1)).toMatchObject({ model, [parameter]: wireValue(session.variant) });
    const unavailable = { ...session, variant: "unavailable" };
    expect(await reviewApproval({ ...input, settings: { model: unavailable } })).toEqual({
      decision: "ask", reason: serverLine("en", "server.localReview.variantUnsupported"),
    });
    expect(bodies).toHaveLength(2);
    const signal = new AbortController().signal;
    await provider.generateCheckpoint!("Summarize fixture", { model, variant: session.variant, signal, maxTokens: 512, prefillTimeoutMs: 1_000, idleTimeoutMs: 1_000 });
    expect(bodies.at(-1)).toMatchObject({ model, [parameter]: wireValue(session.variant) });
    expect(bodies).toHaveLength(3);
    expect(bodies.every(body => !("tools" in body))).toBe(true);
  } finally { await provider.dispose(); }
});


it.each(["length", "stop"])("uses the larger output budget and refuses a truncated verdict (%s)", async finishReason => {
  const bodies: Record<string, unknown>[] = [];
  const verdict = JSON.stringify({ decision: "allow", reason: "Synthetic read authorized." });
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL, init?: RequestInit) => {
    if (!String(url).endsWith("/chat/completions")) return new Response("", { status: 404 });
    bodies.push(JSON.parse(String(init?.body)));
    return Response.json({ choices: [{ message: { content: verdict }, finish_reason: finishReason }] });
  }));
  const provider = await OpenAICompatDriver.create({ instanceId: "fixture", displayName: "Fixture", enabled: true,
    config: OpenAICompatDriver.decodeConfig({ url: "http://127.0.0.1:9/v1", apiKeyEnv: "FIXTURE_KEY", model: "fixture-model" }), environment: { FIXTURE_KEY: "synthetic" } });
  try {
    const result = await reviewApproval({ action: { tool: "read_status", arguments: {} },
      session: { instanceId: "fixture", model: "fixture-model" }, settings: {}, messages: [],
      getProvider: () => provider, isCurrent: () => true });
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({ max_tokens: 10_000 });
    if (finishReason === "length") {
      expect(result).toEqual({ decision: "ask", reason: serverLine("en", "server.localReview.outputLimit", { limit: 10_000 }) });
    } else expect(result).toMatchObject({ decision: "allow" });
  } finally { await provider.dispose(); }
});
