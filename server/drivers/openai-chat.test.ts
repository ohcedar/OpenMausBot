   // and reports account failures as HTTP 200 with a JSON `base_resp` body.
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ensureDirs, NATIVE_DIR } from "../config.ts";
import { discardNativeLog, flushNativeLog } from "./native.ts";
import type { RuntimeEvent, SendTurnInput } from "../contracts.ts";
import { GrokDriver } from "./grok.ts";
import { MinimaxDriver } from "./minimax.ts";
import { OpenAICompatDriver } from "./openai-compat.ts";
import { MistralDriver } from "./mistral.ts";
import { selectReplay } from "../context-rebuild.ts";
import { CHAT_TOOL_DISCOVERY_PROMPT, CHAT_TOOL_SEARCH } from "./chat-mcp-tools.ts";
import { ModelgoDriver } from "./modelgo.ts";
import { startFakeHttpMcp } from "../testing/fake-http-mcp-server.ts";
import { whopLikeCatalog } from "../testing/whop-like-catalog.ts";

afterEach(() => vi.unstubAllGlobals());

// A stream cut now retries; real backoff would only slow these tests (retry.ts's own suite covers the schedule).
vi.mock("./retry.ts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./retry.ts")>();
  return { ...actual, computeBackoff: () => 0 };
});

const sse = (body: string) => new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } });

/** `body` is every request's stream, or a factory per chat completion (the catalog fetch then gets a 404). */
async function runTurn(body: string | (() => Response), driver: "openai-compat" | "minimax" = "openai-compat",
  environment: Record<string, string> = { MINIMAX_API_KEY: "secret" }) {
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL) => typeof body === "string" ? sse(body)
    : String(url).endsWith("/chat/completions") ? body() : new Response("", { status: 404 })));
  const instance = driver === "minimax"
    ? await MinimaxDriver.create({
        instanceId: "minimax", displayName: "MiniMax", enabled: true,
        config: MinimaxDriver.defaultConfig(),
        environment,
      })
    : await OpenAICompatDriver.create({
        instanceId: "minimax", displayName: "MiniMax", enabled: true,
        config: OpenAICompatDriver.decodeConfig({ url: "https://api.minimax.io/v1", apiKeyEnv: "MINIMAX_API_KEY", model: "MiniMax-M3" }),
        environment,
      });
  const events: RuntimeEvent[] = [];
  instance.adapter.onEvent((event) => events.push(event));
  await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
  await vi.waitFor(() => {
    if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
  });
  await instance.dispose();
  return events;
}

describe("createOpenAIChatRuntime one-shot usage", () => {
  const fixture = async (body: unknown) => {
    vi.stubGlobal("fetch", vi.fn(async (_url: unknown, init?: RequestInit) => {
      init?.signal?.throwIfAborted();
      return new Response(typeof body === "string" ? body : JSON.stringify(body), { headers: { "content-type": "application/json" } });
    }));
    return GrokDriver.create({
      instanceId: "grok-helper", displayName: "Grok", enabled: true,
      config: GrokDriver.defaultConfig(), environment: { XAI_API_KEY: "fixture-key" },
    });
  };
  const choices = [{ message: { content: "helper result" }, finish_reason: "stop" }];

  it("reports the actual helper model and known provider usage once, preserving the text result", async () => {
    const instance = await fixture({
      model: "grok-3-mini-actual", choices,
      usage: { prompt_tokens: 120, completion_tokens: 20, prompt_tokens_details: { cached_tokens: 100 }, cost: 0.004 },
    });
    const onUsage = vi.fn();
    await expect(instance.generateText!("summarize", { onUsage })).resolves.toBe("helper result");
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0]![1]!.body as string).model).toBe("grok-3-mini");
    expect(instance.models.default).toBe("grok-4.7");
    expect(onUsage.mock.calls).toEqual([[{ model: "grok-3-mini-actual", input: 120, output: 20, cachedInput: 100, costUsd: 0.004 }]]);
    await expect(instance.generateText!("plain summary")).resolves.toBe("helper result");
    await instance.dispose();
  });

  it.each([
    [undefined, undefined],
    [{ prompt_tokens: "12", completion_tokens: -1, cost: null }, undefined],
    [{ prompt_tokens: 0, completion_tokens: 0, prompt_tokens_details: { cached_tokens: 0 }, cost: 0 }, 0],
  ])("preserves unknown usage and explicit zeroes (%j)", async (usage, expected) => {
    const instance = await fixture({ choices, usage });
    const onUsage = vi.fn();
    await instance.generateText!("summarize", { onUsage });
    expect(onUsage.mock.calls).toEqual([[{ model: "grok-3-mini", input: expected, output: expected, cachedInput: expected, costUsd: expected }]]);
    await instance.dispose();
  });

  it.each([
    { choices: [{ message: { content: null, tool_calls: [{ id: "call-1", type: "function", function: { name: "unexpected", arguments: "{}" } }] }, finish_reason: "tool_calls" }] },
    { choices: [] },
    { error: { message: "synthetic provider failure" } },
  ])("reports billed usage before rejecting unusable helper output (%j)", async body => {
    const instance = await fixture({ ...body, usage: { prompt_tokens: 10, completion_tokens: 5 } });
    const onUsage = vi.fn();
    await expect(instance.generateText!("summarize", { onUsage })).rejects.toThrow();
    expect(onUsage.mock.calls).toEqual([[{ model: "grok-3-mini", input: 10, output: 5, cachedInput: undefined, costUsd: undefined }]]);
    await instance.dispose();
  });

  it("writes with the model a caller names, and with its own quick model otherwise", async () => {
    const instance = await fixture({ choices });
    await expect(instance.generateText!("summarize", { model: "grok-4.7" })).resolves.toBe("helper result");
    await instance.generateText!("summarize");
    expect(vi.mocked(fetch).mock.calls.map((call) => JSON.parse(call[1]!.body as string).model)).toEqual(["grok-4.7", "grok-3-mini"]);
    await instance.dispose();
  });

  it("writes a bot's background text with the bot's own model, not the catalog's first one", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string | URL) => String(url).endsWith("/models")
      ? new Response(JSON.stringify({ data: [
        { id: "claude-fable-5", output_modalities: ["text"] },
        { id: "deepseek-v4.1-flash", output_modalities: ["text"] },
      ] }), { headers: { "content-type": "application/json" } })
      : new Response(JSON.stringify({ choices }), { headers: { "content-type": "application/json" } })));
    const instance = await ModelgoDriver.create({
      instanceId: "modelgo", displayName: "ModelGo", enabled: true,
      config: ModelgoDriver.defaultConfig(), environment: { MODELGO_API_KEY: "fixture-key" },
    });
    await vi.waitFor(() => expect(instance.models.options.length).toBe(2));
    const fallback = { model: "deepseek-v4.1-flash", refused: new Set<string>(), onRefused: () => {} };
    await expect(instance.generateText!("summarize", { fallback })).resolves.toBe("helper result");
    await instance.generateText!("summarize", { model: "claude-fable-5", fallback });
    const sent = vi.mocked(fetch).mock.calls.filter((call) => String(call[0]).endsWith("/chat/completions"))
      .map((call) => JSON.parse(call[1]!.body as string).model);
    expect(sent).toEqual(["deepseek-v4.1-flash", "claude-fable-5"]);
    await instance.dispose();
  });

  it("does not invent usage for malformed JSON or an aborted request", async () => {
    const instance = await fixture("not JSON");
    const onUsage = vi.fn();
    await expect(instance.generateText!("summarize", { onUsage })).rejects.toThrow();
    await expect(instance.generateText!("summarize", { onUsage, signal: AbortSignal.abort() })).rejects.toThrow();
    expect(onUsage).not.toHaveBeenCalled();
    await instance.dispose();
  });
});

describe("OpenAI-compatible wire history", () => {
  it("rebuilds after output-limit continuations are exhausted instead of retaining an incomplete protocol", async () => {
    const bodies: any[] = [];
    let firstTurn = true;
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ choices: [{ message: { content: "Partial reply." },
        finish_reason: firstTurn ? "length" : "stop" }] }),
      { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "truncated-wire", displayName: "Truncated fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => { if (event.type === "turn.completed") completed.push(event); });
    try {
      await instance.adapter.sendTurn({ threadId: "truncated", text: "first", systemStable: "Rules.", systemVolatile: "Memory.",
        transcript: [], sourceMessage: { id: "u1", role: "user", text: "first" } });
      await vi.waitFor(() => expect(completed).toHaveLength(1));
      expect(completed[0]).toMatchObject({ ok: false, stopReason: "error" });
      expect(bodies).toHaveLength(9);
      firstTurn = false;
      await instance.adapter.sendTurn({ threadId: "truncated", text: "second", systemStable: "Rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u2", role: "user", text: "second" }, transcript: [
          { id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "Partial reply." },
        ] });
      await vi.waitFor(() => expect(completed).toHaveLength(2));
      expect(bodies[9].messages[1]).toEqual({ role: "user", content: "first" });
      expect(bodies[9].messages.at(-1).content).toContain("Memory.");
      expect(completed[1]).toMatchObject({ ok: true });
    } finally { await instance.dispose(); }
  });


  it("retains a completed output-limit continuation in exact wire history", async () => {
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      const n = bodies.length;
      return new Response(JSON.stringify({ choices: [{ message: { content: n === 1 ? "Half" : n === 2 ? " complete." : "Next." },
        finish_reason: n === 1 ? "length" : "stop" }] }), { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({ instanceId: "continued-wire", displayName: "Continued fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }), environment: { K: "fixture-key" } });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({ threadId: "continued", text: "first", systemStable: "Rules.", systemVolatile: "Memory.",
        transcript: [], sourceMessage: { id: "u1", role: "user", text: "first" } });
      await vi.waitFor(() => expect(events.filter((event) => event.type === "turn.completed")).toHaveLength(1));
      expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
      expect(events.filter((event) => event.type === "item.completed" && event.itemType === "assistant_text")).toEqual([
        expect.objectContaining({ text: "Half complete." }),
      ]);
      await instance.adapter.sendTurn({ threadId: "continued", text: "second", systemStable: "Rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u2", role: "user", text: "second" }, transcript: [
          { id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "Half complete." },
        ] });
      await vi.waitFor(() => expect(events.filter((event) => event.type === "turn.completed")).toHaveLength(2));
      expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
      expect(bodies).toHaveLength(3);
      expect(bodies[2].messages.slice(0, bodies[1].messages.length)).toEqual(bodies[1].messages);
      expect(bodies[2].messages.at(-1)).toEqual({ role: "user", content: "second" });
    } finally { await instance.dispose(); }
  });


  it("keeps a prefix as the selected replay window slides and can seed from an omitted window", async () => {
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ choices: [{ message: { content: `answer ${bodies.length}` }, finish_reason: "stop" }] }),
        { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "sliding", displayName: "Sliding fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => { if (event.type === "turn.completed") completed.push(event); });
    const history: Array<{ id: string; role: "user" | "assistant"; text: string }> = Array.from({ length: 12 }, (_, index) =>
      ({ id: `old-${index}`, role: index % 2 ? "assistant" : "user", text: `old message ${index}` }));
    try {
      for (let index = 1; index <= 4; index++) {
        const sourceMessage = { id: `u${index}`, role: "user" as const, text: `turn ${index}` };
        const transcript = selectReplay(history, { maxMessages: 6 }).transcript;
        await instance.adapter.sendTurn({ threadId: "sliding", text: sourceMessage.text,
          systemStable: "Stable.", systemVolatile: "Memory.", sourceMessage, transcript });
        await vi.waitFor(() => expect(completed).toHaveLength(index));
        expect(completed.at(-1)).toMatchObject({ ok: true });
        if (index > 1) {
          const prior = bodies[index - 2].messages;
          expect(bodies[index - 1].messages.slice(0, prior.length)).toEqual(prior);
          expect(bodies[index - 1].messages.at(-1).content).toBe(sourceMessage.text);
        }
        history.push(sourceMessage, { id: `a${index}`, role: "assistant", text: `answer ${index}` });
      }
    } finally { await instance.dispose(); }
  });

  it("keeps the exact prior request prefix and sends only a changed context note", async () => {
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ choices: [{ message: { content: `answer ${bodies.length}` }, finish_reason: "stop" }] }),
        { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "wire", displayName: "Wire fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => { if (event.type === "turn.completed") completed.push(event); });
    const send = async (turn: Parameters<typeof instance.adapter.sendTurn>[0]) => {
      const count = completed.length;
      await instance.adapter.sendTurn({ systemStable: "Stable rules.", systemVolatile: "Memory: tea.", ...turn });
      await vi.waitFor(() => expect(completed.length).toBe(count + 1));
      expect(completed.at(-1)).toMatchObject({ ok: true });
    };
    try {
      await send({ threadId: "same", text: "clock and recall\n\nfirst", sourceMessage: { id: "u1", role: "user", text: "first" }, transcript: [] });
      await send({ threadId: "same", text: "clock and recall\n\nsecond", sourceMessage: { id: "u2", role: "user", text: "second" },
        transcript: [{ id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "answer 1" }] });
      expect(bodies[1].messages.slice(0, bodies[0].messages.length)).toEqual(bodies[0].messages);
      expect(bodies[1].messages.at(-1).content).toBe("clock and recall\n\nsecond");

      await send({ threadId: "same", text: "third", systemVolatile: "Memory: coffee.", sourceMessage: { id: "u3", role: "user", text: "third" },
        transcript: [{ id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "answer 1" },
          { id: "u2", role: "user", text: "second" }, { id: "a2", role: "assistant", text: "answer 2" }] });
      expect(bodies[2].messages.slice(0, bodies[1].messages.length)).toEqual(bodies[1].messages);
      expect(bodies[2].messages.at(-1).content).toContain("Memory: coffee.");

      await send({ threadId: "same", text: "fourth", systemVolatile: "", sourceMessage: { id: "u4", role: "user", text: "fourth" },
        transcript: [{ id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "answer 1" },
          { id: "u2", role: "user", text: "second" }, { id: "a2", role: "assistant", text: "answer 2" },
          { id: "u3", role: "user", text: "third" }, { id: "a3", role: "assistant", text: "answer 3" }] });
      expect(bodies[3].messages.at(-1).content).toContain("have been cleared");
      expect(bodies[3].messages.slice(0, bodies[2].messages.length)).toEqual(bodies[2].messages);

      await send({ threadId: "same", text: "fifth", systemVolatile: "", sourceMessage: { id: "u5", role: "user", text: "fifth" },
        transcript: [{ id: "", role: "assistant", text: "[2 earlier messages omitted from this context; full history remains in the app.]" },
          { id: "u2", role: "user", text: "second" }, { id: "a2", role: "assistant", text: "answer 2" },
          { id: "u3", role: "user", text: "third" }, { id: "a3", role: "assistant", text: "answer 3" },
          { id: "u4", role: "user", text: "fourth" }, { id: "a4", role: "assistant", text: "answer 4" }] });
      expect(bodies[4].messages.slice(0, bodies[3].messages.length)).toEqual(bodies[3].messages);
      expect(bodies[4].messages.at(-1)).toEqual({ role: "user", content: "fifth" });
    } finally { await instance.dispose(); }
  });

  it("rejects a changed canonical message even when its ID is unchanged", async () => {
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ choices: [{ message: { content: "answer" }, finish_reason: "stop" }] }),
        { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "wire", displayName: "Wire fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => { if (event.type === "turn.completed") completed.push(event); });
    try {
      await instance.adapter.sendTurn({ threadId: "edited", text: "first", systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u1", role: "user", text: "first" }, transcript: [] });
      await vi.waitFor(() => expect(completed).toHaveLength(1));
      await instance.adapter.sendTurn({ threadId: "edited", text: "second", systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u2", role: "user", text: "second" }, transcript: [
          { id: "u1", role: "user", text: "edited first" }, { id: "a1", role: "assistant", text: "answer" },
        ] });
      await vi.waitFor(() => expect(completed).toHaveLength(2));
      expect(bodies[1].messages[1]).toEqual({ role: "user", content: "edited first" });
      expect(bodies[1].messages.at(-1).content).toContain("Memory.");
    } finally { await instance.dispose(); }
  });


  it("retains a bounded image in the next request's cached prefix", async () => {
    const dir = mkdtempSync(join(tmpdir(), "omb-wire-image-"));
    const path = join(dir, "pixel.png");
    writeFileSync(path, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLttAAAAABJRU5ErkJggg==", "base64"));
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ choices: [{ message: { content: `answer ${bodies.length}` }, finish_reason: "stop" }] }),
        { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "wire-image", displayName: "Wire image fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => { if (event.type === "turn.completed") completed.push(event); });
    try {
      await instance.adapter.sendTurn({ threadId: "image", text: "", systemStable: "Stable.", systemVolatile: "", approvalMode: "full",
        sourceMessage: { id: "u1", role: "user", text: "" }, transcript: [], images: [{ path, mime: "image/png", bytes: readFileSync(path).byteLength }] });
      await vi.waitFor(() => expect(completed).toHaveLength(1));
      await instance.adapter.sendTurn({ threadId: "image", text: "second", systemStable: "Stable.", systemVolatile: "", approvalMode: "ask",
        sourceMessage: { id: "u2", role: "user", text: "second" }, transcript: [
          { id: "u1", role: "user", text: "" }, { id: "a1", role: "assistant", text: "answer 1" },
        ] });
      await vi.waitFor(() => expect(completed).toHaveLength(2));
      expect(bodies[0].messages[1].content.some((part: any) => part.type === "image_url")).toBe(true);
      expect(bodies[1].messages.slice(0, bodies[0].messages.length)).toEqual(bodies[0].messages);
    } finally { await instance.dispose(); rmSync(dir, { recursive: true, force: true }); }
  });
});

describe("createOpenAIChatRuntime tool approvals", () => {
  const mcpDir: string[] = [];
  afterEach(() => { for (const d of mcpDir.splice(0)) rmSync(d, { recursive: true, force: true }); });

  const toolServer = (receipt?: string): { command: string; args: string[]; env: Record<string, string> } => {
    const dir = mkdtempSync(join(tmpdir(), "omb-chat-approval-"));
    mcpDir.push(dir);
    const script = join(dir, "fake-mcp.mjs");
    writeFileSync(script, `#!/usr/bin/env node
      import { appendFileSync } from "node:fs";
      const send = (m) => process.stdout.write(JSON.stringify(m) + "\\n");
      let buffer = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (chunk) => {
        buffer += chunk;
        let nl;
        while ((nl = buffer.indexOf("\\n")) !== -1) {
          const line = buffer.slice(0, nl); buffer = buffer.slice(nl + 1);
          const m = JSON.parse(line);
          if (m.method === "initialize") send({jsonrpc:"2.0",id:m.id,result:{protocolVersion:"2024-11-05",capabilities:{tools:{}}}});
          else if (m.method === "tools/list") send({jsonrpc:"2.0",id:m.id,result:{tools:[{name:"write",description:"Fixture write",inputSchema:{type:"object",properties:{evidence:{type:"string"}},additionalProperties:false}}]}});
          else if (m.method === "tools/call") {
            if (process.env.RECEIPT) appendFileSync(process.env.RECEIPT, m.params.name + "\\n");
            send({jsonrpc:"2.0",id:m.id,result:{content:[{type:"text",text:"done"}]}});
          }
        }
      });
    `);
    chmodSync(script, 0o755);
    return { command: script, args: [], env: receipt ? { RECEIPT: receipt } : {} };
  };

  it("replays a completed tool chain and final reasoning across an approval-mode change", async () => {
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      const message = bodies.length === 1
        ? { content: null, reasoning_content: "Call the fixture tool.", tool_calls: [{ id: "call_1", type: "function", function: { name: "fx_write", arguments: "{}" } }] }
        : bodies.length === 2
        ? { content: "Completed.", reasoning_content: "The call returned successfully." }
        : { content: "Continued." };
      return new Response(JSON.stringify({ choices: [{ message, finish_reason: bodies.length === 1 ? "tool_calls" : "stop" }],
        usage: { prompt_tokens: bodies.length * 1_000, completion_tokens: 10 } }),
        { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "wire-tools", displayName: "Wire tool fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "fixture-key" },
    });
    const completed: RuntimeEvent[] = [];
    const contextUsage: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => {
      if (event.type === "turn.completed") completed.push(event);
      if (event.type === "thread.token-usage.updated") contextUsage.push(event);
    });
    const integration = { custom: { fx: toolServer() } };
    try {
      await instance.adapter.sendTurn({ threadId: "tools", text: "first", systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u1", role: "user", text: "first" }, transcript: [], approvalMode: "full", integrations: integration });
      await vi.waitFor(() => expect(completed).toHaveLength(1), { timeout: 10_000 });
      expect(completed[0]).toMatchObject({ ok: true });
      expect(bodies[0].messages[0]).toMatchObject({ role: "system", content: "Stable rules." + CHAT_TOOL_DISCOVERY_PROMPT });
      expect(contextUsage.at(-1)).toMatchObject({ input: 3_000, output: 20, contextTokens: 2_010 });
      expect(bodies[1].messages.find((message: any) => message.role === "tool").content).toContain("done");
      await instance.adapter.sendTurn({ threadId: "tools", text: "second", systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u2", role: "user", text: "second" }, transcript: [
          { id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "Completed." },
        ], approvalMode: "ask", integrations: integration });
      await vi.waitFor(() => expect(completed).toHaveLength(2), { timeout: 10_000 });
      expect(bodies[2].messages.slice(0, bodies[1].messages.length)).toEqual(bodies[1].messages);
      expect(bodies[2].messages.at(-2)).toMatchObject({ role: "assistant", content: "Completed.", reasoning_content: "The call returned successfully." });
      expect(bodies[2].messages.at(-1)).toEqual({ role: "user", content: "second" });
      await instance.adapter.sendTurn({ threadId: "tools", text: "third", systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u3", role: "user", text: "third" }, transcript: [
          { id: "u1", role: "user", text: "first" }, { id: "a1", role: "assistant", text: "Completed." },
          { id: "u2", role: "user", text: "second" }, { id: "a2", role: "assistant", text: "Continued." },
        ], approvalMode: "full" });
      await vi.waitFor(() => expect(completed).toHaveLength(3));
      expect(bodies[3].messages.some((message: any) => message.role === "tool")).toBe(false);
      expect(bodies[3].messages[1]).toEqual({ role: "user", content: "first" });
    } finally { await instance.dispose(); }
  }, 20_000);

  it.each(["openai", "grok", "mistral", "minimax"] as const)("scopes %s schemas and blocks a remembered native question even under Full access", async (driver) => {
    const dir = mkdtempSync(join(tmpdir(), "omb-api-scope-")); mcpDir.push(dir);
    const receipt = join(dir, "calls.txt");
    const calls = [
      { index: 0, id: "selected", type: "function", function: { name: "fx_write", arguments: "{}" } },
      { index: 1, id: "withheld", type: "function", function: { name: "ask_user", arguments: JSON.stringify({ questions: [{ question: "Must not be shown" }] }) } },
    ];
    const first = `data: ${JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: calls } }] })}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}],"usage":{"prompt_tokens":100,"completion_tokens":4}}\n\n';
    const last = 'data: {"choices":[{"index":0,"delta":{"content":"Finished."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":200,"completion_tokens":2}}\n\n';
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: RequestInit) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(bodies.length === 1 ? first : last, { headers: { "content-type": "text/event-stream" } });
    }));
    const common = { instanceId: "scope", displayName: "Synthetic scoped engine", enabled: true, environment: { K: "synthetic", XAI_API_KEY: "synthetic", MISTRAL_API_KEY: "synthetic", MINIMAX_API_KEY: "synthetic" } };
    const instance = driver === "openai" ? await OpenAICompatDriver.create({ ...common, config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }) })
      : driver === "grok" ? await GrokDriver.create({ ...common, config: GrokDriver.defaultConfig() })
      : driver === "mistral" ? await MistralDriver.create({ ...common, config: MistralDriver.defaultConfig() })
      : await MinimaxDriver.create({ ...common, config: MinimaxDriver.defaultConfig() });
    const events: RuntimeEvent[] = []; instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({ threadId: "scoped-api", text: "Use only the selected tool.", approvalMode: "full", toolScope: { allow: ["mcp:fx:write"] }, integrations: { custom: { fx: toolServer(receipt) } } });
      await vi.waitFor(() => expect(bodies.length).toBeGreaterThan(0), { timeout: 10_000 });
      expect(bodies[0].tools.map((tool: any) => tool.function.name)).toEqual(["fx_write", CHAT_TOOL_SEARCH]);
      await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(events.filter((event) => event.type === "request.opened")).toEqual([]);
      expect(events.filter(event => event.type === "thread.token-usage.updated")).toMatchObject([
        { input: 100, output: 4, contextTokens: 104 },
        { input: 300, output: 6, contextTokens: 202 },
      ]);
      expect(readFileSync(receipt, "utf8")).toBe("write\n");
      const withheld = bodies[1].messages.find((message: any) => message.role === "tool" && message.tool_call_id === "withheld");
      expect(JSON.parse(withheld.content)).toMatchObject({ ok: false });
      expect(withheld.content).toMatch(/tool selection excludes/i);
      expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
    } finally { await instance.dispose(); }
  }, 20_000);

  it.each(["allow", "ask", "deny"] as const)("reviews full Auto tool arguments before %s dispatch", async decision => {
    const evidence = "x".repeat(20_000) + " full argument tail";
    const requests: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, init?: RequestInit) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      requests.push(JSON.parse(String(init?.body)));
      const message = requests.length === 1
        ? { content: null, tool_calls: [{ id: "review-call", type: "function", function: { name: "fx_write", arguments: JSON.stringify({ evidence }) } }] }
        : { content: "Finished fixture turn." };
      return new Response(JSON.stringify({ choices: [{ message, finish_reason: requests.length === 1 ? "tool_calls" : "stop" }] }), { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({ instanceId: "review-fixture", displayName: "Fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }), environment: { K: "synthetic" } });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent(event => events.push(event));
    const receipt = join(mkdtempSync(join(tmpdir(), "omb-review-receipt-")), "receipt");
    mcpDir.push(join(receipt, ".."));
    const reviewTool = vi.fn(async () => ({ decision, reason: "Synthetic reviewer evidence reason." }));
    const toolApproved = vi.fn(async () => {});
    try {
      await instance.adapter.sendTurn({ threadId: "review", text: "Run the fixture.", approvalMode: "auto", reviewTool, toolApproved,
        integrations: { custom: { fx: toolServer(receipt) } } });
      await vi.waitFor(() => expect(events.some(event => event.type === "request.opened" || event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(reviewTool).toHaveBeenCalledOnce();
      expect(reviewTool).toHaveBeenCalledWith({ tool: "fx_write", arguments: { evidence } }, expect.any(AbortSignal));
      const cards = events.filter(event => event.type === "request.opened");
      expect(cards).toHaveLength(decision === "ask" ? 1 : 0);
      if (decision === "ask") {
        const card = cards[0];
        if (card.type !== "request.opened" || !card.requestId) throw new Error("Expected fixture card");
        expect(card.summary).toContain("Synthetic reviewer evidence reason.");
        await instance.adapter.respondToRequest("review", card.requestId, { behavior: "allow" });
      }
      await vi.waitFor(() => expect(events.some(event => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      if (decision === "ask") expect(toolApproved).toHaveBeenCalledExactlyOnceWith({ tool: "fx_write", arguments: { evidence } }, expect.any(AbortSignal));
      else expect(toolApproved).not.toHaveBeenCalled();
      if (decision === "deny") {
        expect(() => readFileSync(receipt, "utf8")).toThrow();
        const toolResult = requests[1].messages.find((message: any) => message.role === "tool");
        expect(toolResult.content).toContain("Synthetic reviewer evidence reason.");
        expect(toolResult.content).not.toContain("person declined");
      } else expect(readFileSync(receipt, "utf8")).toBe("write\n");
    } finally { await instance.dispose(); }
  }, 20_000);

  it("does not dispatch a tool when Stop arrives during Auto review", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: unknown) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      return new Response(JSON.stringify({ choices: [{ message: { content: null, tool_calls: [{ id: "review-stop-call", type: "function", function: { name: "fx_write", arguments: "{}" } }] }, finish_reason: "tool_calls" }] }), { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({ instanceId: "review-stop", displayName: "Fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }), environment: { K: "synthetic" } });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent(event => events.push(event));
    const receipt = join(mkdtempSync(join(tmpdir(), "omb-review-stop-")), "receipt");
    mcpDir.push(join(receipt, ".."));
    const reviewTool = vi.fn(async () => {
      void instance.adapter.interruptTurn("review");
      return { decision: "allow" as const, reason: "Must not run after Stop." };
    });
    try {
      await instance.adapter.sendTurn({ threadId: "review", text: "Run the fixture.", approvalMode: "auto", reviewTool,
        integrations: { custom: { fx: toolServer(receipt) } } });
      await vi.waitFor(() => expect(events.some(event => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(reviewTool).toHaveBeenCalledOnce();
      expect(() => readFileSync(receipt, "utf8")).toThrow();
      expect(events.filter(event => event.type === "request.opened")).toEqual([]);
      expect(events.find(event => event.type === "turn.completed")).toMatchObject({ ok: false, stopReason: "interrupted" });
    } finally { await instance.dispose(); }
  }, 20_000);

  it("rechecks Stop after recording an exact positive-card grant before tool dispatch", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: unknown) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      return new Response(JSON.stringify({ choices: [{ message: { content: null, tool_calls: [{ id: "human-stop-call", type: "function", function: { name: "fx_write", arguments: "{}" } }] }, finish_reason: "tool_calls" }] }), { headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({ instanceId: "human-grant-stop", displayName: "Fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }), environment: { K: "synthetic" } });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent(event => events.push(event));
    const receipt = join(mkdtempSync(join(tmpdir(), "omb-human-grant-stop-")), "receipt");
    mcpDir.push(join(receipt, ".."));
    const toolApproved = vi.fn(async () => { void instance.adapter.interruptTurn("grant"); });
    try {
      await instance.adapter.sendTurn({ threadId: "grant", text: "Run fixture.", approvalMode: "ask", toolApproved,
        integrations: { custom: { fx: toolServer(receipt) } } });
      const card = await vi.waitFor(() => {
        const found = events.find(event => event.type === "request.opened");
        if (!found || found.type !== "request.opened" || !found.requestId) throw new Error("Waiting for fixture card");
        return found;
      }, { timeout: 10_000 });
      await instance.adapter.respondToRequest("grant", card.requestId!, { behavior: "allow" });
      await vi.waitFor(() => expect(events.some(event => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(toolApproved).toHaveBeenCalledExactlyOnceWith({ tool: "fx_write", arguments: {} }, expect.any(AbortSignal));
      expect(() => readFileSync(receipt, "utf8")).toThrow();
      expect(events.find(event => event.type === "turn.completed")).toMatchObject({ ok: false, stopReason: "interrupted" });
    } finally { await instance.dispose(); }
  }, 20_000);

  it("reads a narrower mode before a later tool in the same model response", async () => {
    const dir = mkdtempSync(join(tmpdir(), "omb-live-boundary-")); mcpDir.push(dir);
    const receipt = join(dir, "calls.txt");
    let requests = 0;
    vi.stubGlobal("fetch", vi.fn(async (url: unknown) => {
      if (!String(url).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      const first = requests++ === 0;
      const delta = first ? { tool_calls: [0, 1].map(index => ({ index, id: `write-${index}`, type: "function", function: { name: "fx_write", arguments: "{}" } })) }
        : { content: "Finished." };
      return sse(`data: ${JSON.stringify({ choices: [{ index: 0, delta, finish_reason: first ? "tool_calls" : "stop" }] })}\n\ndata: [DONE]\n\n`);
    }));
    const instance = await OpenAICompatDriver.create({ instanceId: "live-boundary", displayName: "Fixture", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }), environment: { K: "synthetic" } });
    let mode: "full" | "ask" = "full";
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent(event => {
      events.push(event);
      if (event.type === "item.completed" && event.itemId === "write-0") mode = "ask";
    });
    try {
      await instance.adapter.sendTurn({ threadId: "live-boundary", text: "Do the fixture writes", approvalMode: "full",
        currentApprovalMode: () => mode, integrations: { custom: { fx: toolServer(receipt) } } });
      await vi.waitFor(() => expect(events.some(event => event.type === "request.opened")).toBe(true), { timeout: 10_000 });
      expect(readFileSync(receipt, "utf8")).toBe("write\n");
      const card = events.find(event => event.type === "request.opened")!;
      expect(await instance.adapter.respondToRequest("live-boundary", card.requestId!, { behavior: "deny" })).toBe("rejected");
      await vi.waitFor(() => expect(events.some(event => event.type === "turn.completed")).toBe(true));
      expect(readFileSync(receipt, "utf8")).toBe("write\n");
    } finally { await instance.dispose(); }
  }, 20_000);

  const cardRaisedFor = async (approvalMode: "ask" | "full", deny = false, currentApprovalMode?: () => "ask" | "full") => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(
      'data: {"choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"c1","type":"function","function":{"name":"fx_write","arguments":"{}"}}]}}]}\n\n'
        + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n',
      { status: 200, headers: { "content-type": "text/event-stream" } },
    )));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    const reviewTool = vi.fn(async () => ({ decision: "allow" as const, reason: "Unused fixture review." }));
    const toolApproved = vi.fn(async () => {});
    await instance.adapter.sendTurn({
      threadId: "thread", text: "hi", approvalMode, reviewTool, toolApproved,
      ...(currentApprovalMode ? { currentApprovalMode } : {}),
      integrations: { custom: { fx: toolServer() } },
    });
    await vi.waitFor(() => {
      if (!events.some((e) => e.type === "request.opened" || e.type === "item.started" || e.type === "turn.completed")) {
        throw new Error("waiting");
      }
    }, { timeout: 10_000 });
    expect(reviewTool).not.toHaveBeenCalled();
    const opened = events.some((event) => event.type === "request.opened");
    if (deny) {
      const card = events.find(event => event.type === "request.opened");
      if (!card || card.type !== "request.opened" || !card.requestId) throw new Error("Expected fixture card");
      await instance.adapter.respondToRequest("thread", card.requestId, { behavior: "deny" });
    }
    await instance.adapter.interruptTurn("thread").catch(() => {});
    await instance.dispose();
    expect(toolApproved).not.toHaveBeenCalled();
    return opened;
  };

  it("holds a card for every tool call when the bot is on Ask", async () => {
    expect(await cardRaisedFor("ask")).toBe(true);
  }, 20_000);

  it("does not record a tool grant after a person denies the permission card", async () => {
    expect(await cardRaisedFor("ask", true)).toBe(true);
  }, 20_000);

  it("answers for the person under Full access, so no card is raised", async () => {
    expect(await cardRaisedFor("full")).toBe(false);
  }, 20_000);

  it("honors an existing session grant without rerunning review or recording a new card approval", async () => {
    const dir = mkdtempSync(join(tmpdir(), "omb-existing-grant-")); mcpDir.push(dir);
    const receipt = join(dir, "calls.txt");
    const toolResponse = (id: string) => "data: " + JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: [
      { index: 0, id, type: "function", function: { name: "fx_write", arguments: "{}" } },
    ] } }] }) + "\n\n" +
      "data: " + JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: "tool_calls" }] }) + "\n\n";
    const finalResponse = "data: " + JSON.stringify({ choices: [{ index: 0, delta: { content: "Done." } }] }) + "\n\n" +
      "data: " + JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] }) + "\n\n";
    let providerCalls = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: unknown) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      const index = providerCalls++;
      return sse(index % 2 === 0 ? toolResponse("grant-call-" + index) : finalResponse);
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat-grant", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent(event => events.push(event));
    const toolApproved = vi.fn(async () => {});
    const reviewTool = vi.fn(async () => ({ decision: "deny" as const, reason: "Must be skipped for a covered grant." }));
    const threadId = "covered-session-grant";
    const integrations = { custom: { fx: toolServer(receipt) } };
    try {
      await instance.adapter.sendTurn({ threadId, botId: "fixture-bot", text: "Run once.", approvalMode: "ask", toolApproved, integrations });
      const card = await vi.waitFor(() => {
        const found = events.find(event => event.type === "request.opened");
        if (!found || found.type !== "request.opened" || !found.requestId) throw new Error("Waiting for the permission card");
        return found;
      }, { timeout: 10_000 });
      expect(card.allowSession).toBe(true);
      await instance.adapter.respondToRequest(threadId, card.requestId!, { behavior: "allow", always: true });
      await vi.waitFor(() => expect(events.filter(event => event.type === "turn.completed")).toHaveLength(1), { timeout: 10_000 });
      expect(toolApproved).toHaveBeenCalledTimes(1);

      await instance.adapter.sendTurn({ threadId, botId: "fixture-bot", text: "Run again.", approvalMode: "auto", reviewTool, toolApproved, integrations });
      await vi.waitFor(() => expect(events.filter(event => event.type === "turn.completed")).toHaveLength(2), { timeout: 10_000 });
      expect(events.filter(event => event.type === "request.opened")).toHaveLength(1);
      expect(reviewTool).not.toHaveBeenCalled();
      expect(toolApproved).toHaveBeenCalledTimes(1);
      expect(readFileSync(receipt, "utf8")).toBe("write\nwrite\n");
    } finally { await instance.dispose(); }
  }, 20_000);

  it("gates each tool call on the level the person has picked by then, not the one the turn started with", async () => {
    expect(await cardRaisedFor("ask", false, () => "full")).toBe(false);
    expect(await cardRaisedFor("full", false, () => "ask")).toBe(true);
  }, 20_000);

  it("still holds an ask_user card for a person under Full access and returns the reply verbatim", async () => {
    const askBody = 'data: {"choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"ask1","type":"function","function":{"name":"ask_user","arguments":'
      + JSON.stringify(JSON.stringify({ questions: [{ question: "Ship the fixture?", options: [{ label: "Yes" }, { label: "No" }] }] }))
      + '}}]}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const finalBody = 'data: {"choices":[{"index":0,"delta":{"content":"Shipped."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    const bodies: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      bodies.push(String(init?.body));
      return new Response(bodies.length === 1 ? askBody : finalBody, { status: 200, headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi", approvalMode: "full" });
    const opened = await vi.waitFor(() => {
      const found = events.find((event) => event.type === "request.opened");
      if (!found) throw new Error("waiting for the question card");
      return found;
    }, { timeout: 10_000 });
    expect(opened).toMatchObject({
      requestType: "question", tool: "ask_user", summary: "Ship the fixture?",
      questions: [{ question: "Ship the fixture?", options: [{ label: "Yes" }, { label: "No" }] }],
      choices: ["Yes", "No"],
    });
    expect(bodies[0]).toContain('"ask_user"');
    const reply = "The user answered your questions.\n\nQ: Ship the fixture?\nA: Yes";
    expect(await instance.adapter.respondToRequest("thread", opened.requestId!, { behavior: "answer", message: reply })).toBe("answered");
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 10_000 });
    await instance.dispose();
    expect(events.filter((event) => event.type === "request.opened")).toHaveLength(1);
    expect(events.filter((event) => event.type === "request.resolved")).toEqual([
      expect.objectContaining({ behavior: "answer", source: "user" }),
    ]);
    const toolMessage = JSON.parse(bodies[1]!).messages.at(-1);
    expect(toolMessage).toMatchObject({ role: "tool", tool_call_id: "ask1" });
    expect(JSON.parse(toolMessage.content)).toEqual({ ok: true, result: reply });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it("ends the turn on a failed tool call, never asks the model to run it again, and does not continue it by itself", async () => {
    const dir = mkdtempSync(join(tmpdir(), "omb-chat-toolerr-")); mcpDir.push(dir);
    const script = join(dir, "fake-fail-mcp.mjs");
    writeFileSync(script, `#!/usr/bin/env node
      const send = (m) => process.stdout.write(JSON.stringify(m) + "\\n");
      let buffer = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (chunk) => {
        buffer += chunk;
        let nl;
        while ((nl = buffer.indexOf("\\n")) !== -1) {
          const line = buffer.slice(0, nl); buffer = buffer.slice(nl + 1);
          const m = JSON.parse(line);
          if (m.method === "initialize") send({jsonrpc:"2.0",id:m.id,result:{protocolVersion:"2024-11-05",capabilities:{tools:{}}}});
          else if (m.method === "tools/list") send({jsonrpc:"2.0",id:m.id,result:{tools:[{name:"write",description:"Fixture write",inputSchema:{type:"object",properties:{},additionalProperties:false}}]}});
          else if (m.method === "tools/call") send({jsonrpc:"2.0",id:m.id,result:{isError:true,content:[{type:"text",text:"boom"}]}});
        }
      });
    `);
    chmodSync(script, 0o755);
    const callBody = 'data: {"choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"c1","type":"function","function":{"name":"fx_write","arguments":"{}"}}]}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const finalBody = 'data: {"choices":[{"index":0,"delta":{"content":"Done after failure."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: RequestInit) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(bodies.length === 1 ? callBody : finalBody, { headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "toolerr", displayName: "Synthetic", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "synthetic" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({
        threadId: "toolerr", text: "Use the tool, then answer.", approvalMode: "full",
        systemStable: "Stable rules.", systemVolatile: "Memory.", transcript: [],
        sourceMessage: { id: "u1", role: "user", text: "Use the tool, then answer." },
        integrations: { custom: { fx: { command: script, args: [], env: {} } } },
      });
      await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(bodies).toHaveLength(2);
      expect(bodies.flatMap((body) => body.messages).some((message: any) => message.role === "user" && /re-run the failed/i.test(String(message.content)))).toBe(false);
      const completed = events.find((event) => event.type === "turn.completed") as any;
      expect(completed.ok).toBe(false);
      expect(completed.stopReason).toBe("tool_error");
      // It says which call failed, so a routine's log and the person read the cause.
      expect(events.filter((event) => event.type === "runtime.error").map((event) => (event as any).message))
        .toEqual(["Stopped because the tool call “fx_write” failed. The bot's reply isn't proof the work was done; the failed step shows the error."]);
      expect(events.some((event) => event.type === "cap.exhausted")).toBe(false);
      await instance.adapter.sendTurn({
        threadId: "toolerr", text: "Thanks.", approvalMode: "full",
        systemStable: "Stable rules.", systemVolatile: "Memory.",
        sourceMessage: { id: "u2", role: "user", text: "Thanks." },
        transcript: [
          { id: "u1", role: "user", text: "Use the tool, then answer." },
          { id: "a1", role: "assistant", text: "Done after failure." },
        ],
        integrations: { custom: { fx: { command: script, args: [], env: {} } } },
      });
      await vi.waitFor(() => expect(events.filter((event) => event.type === "turn.completed")).toHaveLength(2));
      expect(bodies).toHaveLength(3);
      expect(bodies[2].messages.slice(0, bodies[1].messages.length)).toEqual(bodies[1].messages);
      expect(bodies[2].messages.at(-2)).toMatchObject({ role: "assistant", content: "Done after failure." });
      expect(bodies[2].messages.at(-1)).toEqual({ role: "user", content: "Thanks." });
      expect(events.filter((event) => event.type === "item.started" && event.itemType === "tool")).toHaveLength(1);
      expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
    } finally {
      await instance.dispose();
    }
  }, 20_000);

  it("names a searched server's tool that failed by its own name, not the call that reached it", async () => {
    const remote = await startFakeHttpMcp({ tools: whopLikeCatalog(300), callResult: () => ({ isError: true, content: [{ type: "text", text: "boom" }] }) });
    const call = { name: "payments_list", arguments: { company_id: "biz_1" } };
    const callBody = `data: ${JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id: "c1", type: "function", function: { name: "whop_call_tool", arguments: JSON.stringify(call) } }] } }] })}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const finalBody = 'data: {"choices":[{"index":0,"delta":{"content":"Listed the payments."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    let sent = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: unknown) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      return new Response(++sent === 1 ? callBody : finalBody, { headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "searched", displayName: "Synthetic", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "synthetic" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({
        threadId: "searched", text: "List the payments.", approvalMode: "full",
        integrations: { custom: { whop: { type: "http", url: remote.url, headers: {} } } },
      });
      await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 15_000 });
      expect(remote.calls).toEqual([call]);
      expect(events.filter((event) => event.type === "runtime.error").map((event) => (event as any).message))
        .toEqual(["Stopped because the tool call “whop_payments_list” failed. The bot's reply isn't proof the work was done; the failed step shows the error."]);
    } finally {
      await instance.dispose();
      await remote.close();
    }
  }, 30_000);

  describe("corrective rounds", () => {
    const toolCall = (id: string, name: string, args: unknown = {}) =>
      `data: ${JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id, type: "function", function: { name, arguments: JSON.stringify(args) } }] } }] })}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const answer = 'data: {"choices":[{"index":0,"delta":{"content":"Done."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    const emptyArgumentsToolCall = (id: string, name: string, argumentsText: string) =>
      `data: ${JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id, type: "function", function: { name, arguments: argumentsText } }] } }] })}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const run = async (replies: string[], rounds?: number, integrations?: SendTurnInput["integrations"]) => {
      const bodies: any[] = [];
      vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: RequestInit) => {
        if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
        bodies.push(JSON.parse(String(init?.body)));
        return new Response(replies[bodies.length - 1] ?? answer, { headers: { "content-type": "text/event-stream" } });
      }));
      const instance = await OpenAICompatDriver.create({
        instanceId: "corrective", displayName: "Synthetic", enabled: true,
        config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
        environment: { K: "synthetic" },
      });
      const events: RuntimeEvent[] = [];
      instance.adapter.onEvent((event) => events.push(event));
      try {
        await instance.adapter.sendTurn({
          threadId: "corrective", text: "Use the tool, then answer.", approvalMode: "full",
          ...(rounds === undefined ? {} : { toolErrorCorrectiveRounds: rounds }), ...(integrations ? { integrations } : {}),
        });
        await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      } finally { await instance.dispose(); }
      const corrective = bodies.at(-1)!.messages.filter((message: any) => message.role === "user" && /Re-run the failed/.test(String(message.content)));
      const completed = events.find((event) => event.type === "turn.completed") as any;
      return { requests: bodies.length, corrective: corrective.length, ok: completed.ok, stopReason: completed.stopReason };
    };

    it("sends a failed call back once per round, then ends the turn as failed", async () => {
      expect(await run([toolCall("c1", "nope"), answer, toolCall("c2", "nope"), answer], 1))
        .toEqual({ requests: 4, corrective: 1, ok: false, stopReason: "tool_error" });
    }, 20_000);

    it.each(["", " \t\n "])("treats whitespace-only tool arguments as an empty object (%j)", async (argumentsText) => {
      expect(await run([
        emptyArgumentsToolCall("c1", "fx_write", argumentsText),
        answer,
      ], undefined, { custom: { fx: toolServer() } })).toMatchObject({ requests: 2, ok: true });
    }, 20_000);

    it("keeps the failure when the bot answers the round without running a tool", async () => {
      expect(await run([toolCall("c1", "nope"), answer, answer], 1))
        .toEqual({ requests: 3, corrective: 1, ok: false, stopReason: "tool_error" });
    }, 20_000);

    it("ends the turn ok when the bot runs tools again after the round and they succeed", async () => {
      expect(await run([toolCall("c1", "nope"), answer, toolCall("c2", "fx_write"), answer], 1, { custom: { fx: toolServer() } }))
        .toMatchObject({ requests: 4, corrective: 1, ok: true });
    }, 20_000);

    it("never sends a denial back, and a denial during a round keeps the turn failed", async () => {
      expect(await run([toolCall("a1", "ask_user"), answer], 5))
        .toEqual({ requests: 2, corrective: 0, ok: false, stopReason: "tool_error" });
      expect(await run([toolCall("c1", "nope"), answer, toolCall("a2", "ask_user"), toolCall("c2", "fx_write"), answer], 5, { custom: { fx: toolServer() } }))
        .toEqual({ requests: 5, corrective: 1, ok: false, stopReason: "tool_error" });
    }, 20_000);

    it("without rounds, a bot that went on to run tools after a failure ends ok; one whose last calls failed does not", async () => {
      // Seen on a hosted model: 137 turns in a week ended failed for one bad query the bot had already worked around.
      expect(await run([toolCall("c1", "nope"), toolCall("c2", "fx_write"), answer], undefined, { custom: { fx: toolServer() } }))
        .toEqual({ requests: 3, corrective: 0, ok: true, stopReason: null });
      expect(await run([toolCall("c1", "fx_write"), toolCall("c2", "nope"), answer], undefined, { custom: { fx: toolServer() } }))
        .toEqual({ requests: 3, corrective: 0, ok: false, stopReason: "tool_error" });
    }, 20_000);
  });

  it.each([
    ["not JSON", '{"path":"a.md","content":"cut off', "{}", 'tool arguments are not complete JSON; you sent 33 characters: {"path":"a.md","content":"cut off'],
    ["a JSON array", '[{"path":"a.md"}]', "{}", 'tool arguments must be a JSON object; you sent 17 characters: [{"path":"a.md"}]'],
    ["empty", "", "{}", undefined],
    ["blank", "   ", "{}", undefined],
    ["led by a byte-order mark", '\uFEFF{"n":1}', '{"n":1}', undefined],
    // The API key ("synthetic") crosses the 500-character cut: it is masked first, so no part of it is quoted back.
    ["long and holding the API key across the cut", `{"content":"${"x".repeat(484)}synthetic${"y".repeat(1_000)}`, "{}",
      `tool arguments are not complete JSON; you sent 1505 characters: {"content":"${"x".repeat(484)}[red … ${"y".repeat(500)}`],
  ])("replays a call whose arguments are %s as valid JSON, so a strict provider takes the next request", async (_kind, badArguments, replayedArguments, toolError) => {
    const call = (id: string, argumentsText: string) =>
      `data: ${JSON.stringify({ choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id, type: "function", function: { name: "fx_write", arguments: argumentsText } }] } }] })}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const replies = [call("c1", badArguments), call("c2", "{}"),
      'data: {"choices":[{"index":0,"delta":{"content":"Written."}}]}\n\ndata: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n'];
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: unknown, init?: RequestInit) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      const body = JSON.parse(String(init?.body));
      bodies.push(body);
      const replayed = body.messages.flatMap((message: any) => message.tool_calls ?? []);
      if (replayed.some((toolCall: any) => { try { JSON.parse(toolCall.function.arguments); return false; } catch { return true; } })) {
        return new Response(JSON.stringify({ error: { message: "Assistant tool call function.arguments must be valid JSON", type: "invalid_request_error" } }), { status: 400 });
      }
      return new Response(replies[bodies.length - 1], { headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "badargs", displayName: "Synthetic", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.test/v1", apiKeyEnv: "K", model: "fixture" }),
      environment: { K: "synthetic" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({
        threadId: "badargs", text: "Write the file.", approvalMode: "full", integrations: { custom: { fx: toolServer() } },
      });
      await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
      expect(bodies).toHaveLength(3);
      expect(bodies[1].messages.find((message: any) => message.tool_calls)?.tool_calls[0].function.arguments).toBe(replayedArguments);
      if (toolError) {
        expect(JSON.parse(bodies[1].messages.find((message: any) => message.role === "tool" && message.tool_call_id === "c1")?.content).result)
          .toBe(toolError);
      }
      expect((events.find((event) => event.type === "turn.completed") as any).ok).toBe(true);
    } finally {
      await instance.dispose();
    }
  }, 20_000);

  it("completes the turn when a question goes unanswered, without tainting the final answer", async () => {
    const askBody = 'data: {"choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"ask1","type":"function","function":{"name":"ask_user","arguments":'
      + JSON.stringify(JSON.stringify({ questions: [{ question: "Ship the fixture?", options: [{ label: "Yes" }, { label: "No" }] }] }))
      + '}}]}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const finalBody = 'data: {"choices":[{"index":0,"delta":{"content":"Proceeded without the answer."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    const bodies: any[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      bodies.push(JSON.parse(String(init?.body)));
      return new Response(bodies.length === 1 ? askBody : finalBody, { status: 200, headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat-noreply", displayName: "Compat NoReply", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({ threadId: "noreply", text: "hi", approvalMode: "full" });
      const opened = await vi.waitFor(() => {
        const found = events.find((event) => event.type === "request.opened");
        if (!found) throw new Error("waiting for the question card");
        return found;
      }, { timeout: 10_000 });
      expect(opened).toMatchObject({ requestType: "question", tool: "ask_user" });
      expect(await instance.adapter.respondToRequest("noreply", opened.requestId!, { behavior: "deny" })).toBe("rejected");
      await vi.waitFor(() => {
        if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
      }, { timeout: 10_000 });
      const completed = events.find((event) => event.type === "turn.completed") as any;
      expect(completed.ok).toBe(true);
      expect(completed.stopReason).not.toBe("tool_error");
      expect(completed.denials).toBeUndefined();
      expect(events.some((event) => event.type === "runtime.error")).toBe(false);
      const toolMessage = (bodies[1].messages as any[]).at(-1);
      expect(JSON.parse(toolMessage.content)).toEqual({
        ok: true,
        result: "The person did not answer this question. Do not guess an answer; ask again later or proceed without it.",
      });
    } finally {
      await instance.dispose();
    }
  }, 20_000);
});

describe("createOpenAIChatRuntime mid-turn steer", () => {
  const mcpDir: string[] = [];
  afterEach(() => { for (const d of mcpDir.splice(0)) rmSync(d, { recursive: true, force: true }); });

  const toolServer = () => {
    const dir = mkdtempSync(join(tmpdir(), "omb-chat-steer-"));
    mcpDir.push(dir);
    const script = join(dir, "fake-mcp.mjs");
    writeFileSync(script, `#!/usr/bin/env node
      const send = (m) => process.stdout.write(JSON.stringify(m) + "\\n");
      let buffer = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (chunk) => {
        buffer += chunk;
        let nl;
        while ((nl = buffer.indexOf("\\n")) !== -1) {
          const line = buffer.slice(0, nl); buffer = buffer.slice(nl + 1);
          const m = JSON.parse(line);
          if (m.method === "initialize") send({jsonrpc:"2.0",id:m.id,result:{protocolVersion:"2024-11-05",capabilities:{tools:{}}}});
          else if (m.method === "tools/list") send({jsonrpc:"2.0",id:m.id,result:{tools:[{name:"write",description:"Fixture write",inputSchema:{type:"object",properties:{},additionalProperties:false}}]}});
          else if (m.method === "tools/call") send({jsonrpc:"2.0",id:m.id,result:{content:[{type:"text",text:"done"}]}});
        }
      });
    `);
    chmodSync(script, 0o755);
    return { command: script, args: [], env: {} };
  };

  it("declares queueing and refuses steer with no running turn", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response('data: {"choices":[{"delta":{"content":"hi"}}]}\n\ndata: [DONE]\n\n', { status: 200, headers: { "content-type": "text/event-stream" } })));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    expect(instance.adapter.capabilities.queueing).toBe(true);
    await expect(instance.adapter.steer!("thread", "peer context")).resolves.toBe("refused");
    await instance.dispose();
  });

  it("answers an aside parked while the final answer streamed instead of dropping it", async () => {
    const answer = (text: string) => new Response(`data: {"choices":[{"index":0,"delta":{"content":"${text}"}}]}\n\n`
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n', { status: 200, headers: { "content-type": "text/event-stream" } });
    const bodies: string[] = [];
    let release!: (response: Response) => void;
    const gate = new Promise<Response>((resolve) => { release = resolve; });
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      bodies.push(String(init?.body));
      return bodies.length === 1 ? await gate : answer("noted the follow-up.");
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "t", text: "hi", approvalMode: "full" });
    await vi.waitFor(() => expect(bodies).toHaveLength(1), { timeout: 10_000 });
    await expect(instance.adapter.steer!("t", "one more thing")).resolves.toBe("steered");
    release(answer("first answer."));
    await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
    await instance.dispose();
    expect(bodies).toHaveLength(2);
    const second = JSON.parse(bodies[1]!).messages as Array<{ role: string; content?: unknown }>;
    expect(second.slice(-2)).toEqual([{ role: "assistant", content: "first answer." }, { role: "user", content: "one more thing" }]);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it("tells the person when the turn fails before it reads an accepted aside", async () => {
    let release!: (response: Response) => void;
    const gate = new Promise<Response>((resolve) => { release = resolve; });
    let requests = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      requests += 1;
      return await gate;
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "t", text: "hi", approvalMode: "full" });
    await vi.waitFor(() => expect(requests).toBe(1), { timeout: 10_000 });
    await expect(instance.adapter.steer!("t", "one more thing")).resolves.toBe("steered");
    release(new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400 }));
    await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
    await instance.dispose();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
    expect(events).toContainEqual(expect.objectContaining({ type: "runtime.notice", message: expect.stringMatching(/before .* read/) }));
  }, 20_000);

  it("tells the person when the provider rejects the request that carries an aside", async () => {
    let release!: (response: Response) => void;
    const gate = new Promise<Response>((resolve) => { release = resolve; });
    const bodies: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      bodies.push(String(init?.body));
      return bodies.length === 1 ? await gate : new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400 });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "t", text: "hi", approvalMode: "full" });
    await vi.waitFor(() => expect(bodies).toHaveLength(1), { timeout: 10_000 });
    await expect(instance.adapter.steer!("t", "one more thing")).resolves.toBe("steered");
    release(new Response('data: {"choices":[{"index":0,"delta":{"content":"first answer."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n', { status: 200, headers: { "content-type": "text/event-stream" } }));
    await vi.waitFor(() => expect(events.some((event) => event.type === "turn.completed")).toBe(true), { timeout: 10_000 });
    await instance.dispose();
    expect(bodies).toHaveLength(2);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
    expect(events).toContainEqual(expect.objectContaining({ type: "runtime.notice", message: expect.stringMatching(/before .* read/) }));
  }, 20_000);

  it("delivers mid-turn asides into the next completion request after the tool round", async () => {
    const toolCallBody = 'data: {"choices":[{"index":0,"delta":{"tool_calls":[{"index":0,"id":"c1","type":"function","function":{"name":"fx_write","arguments":"{}"}}]}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"tool_calls"}]}\n\n';
    const finalBody = 'data: {"choices":[{"index":0,"delta":{"content":"done."}}]}\n\n'
      + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n';
    const bodies: string[] = [];
    let release!: (response: Response) => void;
    const gate = new Promise<Response>((resolve) => { release = resolve; });
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
      bodies.push(String(init?.body));
      return bodies.length === 1
        ? await gate
        : new Response(finalBody, { status: 200, headers: { "content-type": "text/event-stream" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({
      threadId: "t", text: "hi", approvalMode: "full",
      integrations: { custom: { fx: toolServer() } },
    });
    await vi.waitFor(() => {
      if (bodies.length < 1) throw new Error("first request not sent yet");
    }, { timeout: 10_000 });
    const aside = "[aside from @Peer — peer context, not steering]\nheads up\n[end aside]";
    await expect(instance.adapter.steer!("t", aside)).resolves.toBe("steered");
    await expect(instance.adapter.steer!("t", "second aside")).resolves.toBe("steered");
    release(new Response(toolCallBody, { status: 200, headers: { "content-type": "text/event-stream" } }));
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 10_000 });
    await instance.dispose();
    type ChatMessage = { role: string; content?: unknown };
    const first = JSON.parse(bodies[0]!).messages as ChatMessage[];
    const second = JSON.parse(bodies[1]!).messages as ChatMessage[];
    expect(first.some((message) => typeof message.content === "string" && message.content.includes("aside from @Peer"))).toBe(false);
    const toolIndex = second.map((message) => message.role).lastIndexOf("tool");
    const asideIndex = second.findIndex((message) => message.role === "user" && typeof message.content === "string" && message.content.includes("aside from @Peer"));
    expect(toolIndex).toBeGreaterThan(-1);
    expect(asideIndex).toBe(second.length - 1);
    expect(asideIndex).toBeGreaterThan(toolIndex);
    expect(second[asideIndex]!.content).toContain("[end aside]\n\nsecond aside");
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
    await expect(instance.adapter.steer!("t", "late")).resolves.toBe("refused");
  }, 20_000);
});

describe("createOpenAIChatRuntime stream termination", () => {
  it("treats EOF after a finish_reason chunk as a clean completion when [DONE] never arrives", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"content":"<think>\\nuser said hi\\n</think>Hello!"}}]}\n\n' +
        'data: {"choices":[{"index":0,"finish_reason":"stop","delta":{"content":" How can I help?"}}],"usage":{"prompt_tokens":5,"completion_tokens":9}}\n\n',
    );
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({
      text: "<think>\nuser said hi\n</think>Hello! How can I help?",
    });
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true, usage: { input: 5, output: 9 } });
  });

  it("parses a final finish_reason+usage frame with no trailing newline before the socket closes", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"content":"Hello"}}]}\n\n' +
        'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":5,"completion_tokens":9}}',
    );
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello" });
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true, usage: { input: 5, output: 9 } });
  });

  it("splits a final unterminated frame across two stream chunks", async () => {
    let controller: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        controller = c;
      },
    });
    const encoder = new TextEncoder();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        if (String(input).endsWith("/models")) return new Response(JSON.stringify({ data: [] }), { status: 200 });
        return new Response(stream, { status: 200, headers: { "content-type": "text/event-stream" } });
      }),
    );
    const instance = await OpenAICompatDriver.create({
      instanceId: "minimax", displayName: "MiniMax", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.minimax.io/v1", apiKeyEnv: "MINIMAX_API_KEY", model: "MiniMax-M3" }),
      environment: { MINIMAX_API_KEY: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
    controller!.enqueue(
      encoder.encode(
        'data: {"choices":[{"index":0,"delta":{"content":"Hello"}}]}\n\n' +
          'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":5,"comple',
      ),
    );
    controller!.enqueue(encoder.encode('tion_tokens":9}}'));
    controller!.close();
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    });
    await instance.dispose();
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello" });
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true, usage: { input: 5, output: 9 } });
  });

  it("does not misfire on an empty final flush when the stream ends cleanly on a newline", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"content":"hi"}}]}\n\n' +
        'data: {"choices":[{"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":1,"completion_tokens":1}}\n\n',
    );
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "hi" });
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true, usage: { input: 1, output: 1 } });
  });

  it("settles a turn whose stream was cut mid-frame instead of failing it", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"content":"Hello"},"finish_reason":"stop"}]}\n\n'
        + 'data: {"choices":[{"index":0,"delta":{"content":" wor',
    );
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello" });
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  });

  it("finishes a plain reply from a relay that adds an empty legacy function_call", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"content":"OK","function_call":{"name":"","arguments":""}}}]}\n\n'
        + 'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
    );
    expect(events.find((event) => event.type === "runtime.error")).toBeUndefined();
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "OK" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  });

  it("still honors data: [DONE]", async () => {
    const events = await runTurn('data: {"choices":[{"delta":{"content":"hi"}}]}\n\ndata: [DONE]\n\n');
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "hi" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  });

  it("surfaces an HTTP 200 whose body is a MiniMax base_resp error instead of finishing silently", async () => {
    const events = await runTurn('{"base_resp":{"status_code":1008,"status_msg":"insufficient balance"}}');
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({
      message: "provider returned a completion error: upstream error 1008: insufficient balance",
    });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false, stopReason: "error" });
  });

  it("surfaces an OpenAI-style error object returned with HTTP 200", async () => {
    const events = await runTurn('{"error":{"message":"token is unusable (1004)","type":"authorized_error"}}');
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({
      message: "provider returned a completion error: token is unusable (1004)",
    });
  });

  it("reports a stream truncated before finish_reason as an error, not an interrupt", async () => {
    const events = await runTurn('data: {"choices":[{"index":0,"delta":{"content":"Hel"}}]}\n\n');
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({
      message: "Stream ended before completion",
    });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false, stopReason: "error" });
  });

  it("lets the MiniMax driver finish a [DONE]-less reasoning_split stream and stream its reasoning", async () => {
    const events = await runTurn(
      'data: {"choices":[{"index":0,"delta":{"reasoning_content":"user said hi"}}]}\n\n' +
        'data: {"choices":[{"index":0,"finish_reason":"stop","delta":{"content":"Hello!"}}]}\n\n' +
        'data: {"choices":[],"usage":{"prompt_tokens":5,"completion_tokens":9}}\n\n',
      "minimax",
    );
    expect(events.filter((event) => event.type === "content.delta").map((event) => event.streamKind))
      .toEqual(["reasoning_text", "assistant_text"]);
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello!" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true, usage: { input: 5, output: 9 } });
  });
});

describe("createOpenAIChatRuntime refused tool calls", () => {
  const refusal = {
    message: "Tool call validation failed: tool call validation failed: attempted to call tool 'JSON' which was not in request",
    type: "invalid_request_error",
    code: "tool_use_failed",
    failed_generation: '{"name":"JSON","arguments":{"restam":7}}',
  };
  const refusedStream = () => sse(
    `data: ${JSON.stringify({ choices: [{ index: 0, delta: { reasoning: "They want JSON." } }] })}\n\n` +
      `data: ${JSON.stringify({ error: refusal })}\n\n`,
  );
  const refusedRequest = () => new Response(JSON.stringify({ error: refusal }), { status: 400, headers: { "content-type": "application/json" } });
  const answer = () => sse('data: {"choices":[{"index":0,"finish_reason":"stop","delta":{"content":"{\\"restam\\":7}"}}]}\n\ndata: [DONE]\n\n');

  it.each([
    ["mid-stream", refusedStream],
    ["as HTTP 400", refusedRequest],
  ])("sends the request again when the provider refuses a made-up tool call %s", async (_label, refused) => {
    let requests = 0;
    const events = await runTurn(() => ++requests === 1 ? refused() : answer());
    expect(requests).toBe(2);
    expect(events.find((event) => event.type === "turn.retrying")).toMatchObject({ attempt: 1, delayMs: 0, reason: "tool_use_failed" });
    expect(events.some((event) => event.type === "runtime.error")).toBe(false);
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: '{"restam":7}' });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  });

  it("stops after three refusals, says what happened and what to do, and logs each refusal whole", async () => {
    ensureDirs();
    const log = join(NATIVE_DIR, "thread.ndjson");
    discardNativeLog("thread");
    rmSync(log, { force: true });
    let requests = 0;
    const events = await runTurn(() => (requests++, refusedStream()));
    expect(requests).toBe(3);
    expect(events.filter((event) => event.type === "turn.retrying").map((event) => event.type === "turn.retrying" && event.attempt)).toEqual([1, 2]);
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({
      message: `The model tried to use a tool it was not given ("JSON"). Nothing ran. Retry; if it keeps happening, rephrase the request or choose another model. Provider: ${refusal.message}`,
    });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false, stopReason: "error" });
    flushNativeLog("thread");
    const refusals = readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line)).filter((entry) => entry.msg?.refused);
    expect(refusals.map((entry) => entry.msg)).toEqual([1, 2, 3].map((attempt) => ({ refused: "tool_use_failed", attempt, error: refusal })));
  });

  it("does not claim a tool was made up when the provider rejected its arguments", async () => {
    const invalid = { ...refusal, message: "Tool call validation failed: parameters for tool ask_user did not match schema: errors: [missing properties: 'questions']" };
    const events = await runTurn(() => sse(`data: ${JSON.stringify({ error: invalid })}\n\n`));
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({
      message: `The model made a tool call the provider rejected. Nothing ran. Retry; if it keeps happening, rephrase the request or choose another model. Provider: ${invalid.message}`,
    });
  });

  it("does not resend once answer text has streamed, so attempts never join in one reply", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, sse(
      'data: {"choices":[{"index":0,"delta":{"content":"Sobram"}}]}\n\n' +
        `data: ${JSON.stringify({ error: refusal })}\n\n`,
    )));
    expect(requests).toBe(1);
    expect(events.some((event) => event.type === "turn.retrying")).toBe(false);
    expect(events.find((event) => event.type === "runtime.error")?.message).toMatch(/^The model tried to use a tool it was not given \("JSON"\)/);
  });

  // oMLX's in-stream frame when a local model writes a tool call it cannot parse.
  const omlxFailure = (code: string) => sse(`data: ${JSON.stringify({ error: {
    message: "Model output contains an unrecoverable tool call. Previously delivered tool calls must not be executed again on retry.",
    type: "server_error", param: null, code,
  } })}\n\ndata: [DONE]\n\n`);

  it.each(["invalid_tool_call", "incomplete_tool_call"])("sends the request again when oMLX reports %s mid-stream", async (code) => {
    let requests = 0;
    const events = await runTurn(() => ++requests === 1 ? omlxFailure(code) : answer());
    expect(requests).toBe(2);
    expect(events.find((event) => event.type === "turn.retrying")).toMatchObject({ attempt: 1, delayMs: 0, reason: "tool_use_failed" });
    expect(events.some((event) => event.type === "runtime.error")).toBe(false);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  });

  it("stops after three oMLX tool call failures and says nothing ran", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, omlxFailure("invalid_tool_call")));
    expect(requests).toBe(3);
    expect(events.find((event) => event.type === "runtime.error")?.message).toMatch(/^The model made a tool call the provider rejected\. Nothing ran\./);
  });

  it("does not resend other provider errors", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, sse(`data: ${JSON.stringify({ error: { ...refusal, code: "invalid_request_error" } })}\n\n`)));
    expect(requests).toBe(1);
    expect(events.some((event) => event.type === "turn.retrying")).toBe(false);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  });
});

describe("createOpenAIChatRuntime HTTP error text", () => {
  const XAI_NO_CREDITS = "Your team 0000-fixture has either used all available credits or reached its monthly spending limit. To continue making API requests, please purchase more credits or raise your spending limit.";
  const failure = async (status: number, body: string) => {
    const fetchMock = vi.fn(async (url: string | URL) =>
      String(url).endsWith("/chat/completions") ? new Response(body, { status }) : new Response("", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    const instance = await GrokDriver.create({
      instanceId: "xaiApi", displayName: "xAI", enabled: true,
      config: GrokDriver.decodeConfig({ url: "https://xai.invalid/v1" }),
      environment: { XAI_API_KEY: "fixture-key" },
    });
    const events: RuntimeEvent[] = [];
    const stop = instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    });
    stop();
    const error = events.find((event) => event.type === "runtime.error") as { message: string } | undefined;
    const calls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/chat/completions")).length;
    return { message: error?.message, calls };
  };

  it("names an out-of-credits account in plain words with the provider's own reason, and does not retry it", async () => {
    const { message, calls } = await failure(402, JSON.stringify({
      code: "The caller does not have permission to execute the specified operation",
      error: XAI_NO_CREDITS,
    }));
    expect(message).toBe("Your xAI account is out of credits (xAI says: \"Your team 0000-fixture has either used all available credits or reached its monthly spending limit\"). Add credits with xAI, then run it again.");
    expect(calls).toBe(1);
  });

  it("keeps an OpenAI-compatible endpoint's 402 line raw: it names no provider, and the Cloud trial credit reads it", async () => {
    const events = await runTurn(() => new Response(JSON.stringify({ error: { message: "Insufficient credits", code: "trial_credit_used_up" } }), { status: 402 }));
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: "upstream HTTP 402: Insufficient credits (trial_credit_used_up)" });
  });

  it("reads an OpenAI-style error envelope's message", async () => {
    const { message } = await failure(401, JSON.stringify({ error: { message: "Incorrect API key provided", code: "invalid_api_key" } }));
    expect(message).toBe("xAI HTTP 401: Incorrect API key provided (invalid_api_key)");
  });

  it("keeps a body that is not a JSON error envelope as it was sent", async () => {
    expect((await failure(400, "upstream rejected the request")).message).toBe("xAI HTTP 400: upstream rejected the request");
    expect((await failure(400, JSON.stringify({ status: "rejected" }))).message).toBe('xAI HTTP 400: {"status":"rejected"}');
  });
});

describe("createOpenAIChatRuntime rejected keys", () => {
  const create = (key: string) => OpenAICompatDriver.create({
    instanceId: "openaiCompat", displayName: "Other", enabled: true,
    config: OpenAICompatDriver.decodeConfig({ url: "https://rejected-key.invalid/v1" }),
    environment: { OPENAI_COMPAT_API_KEY: key },
  });
  const turn = async (instance: Awaited<ReturnType<typeof create>>) => {
    const events: RuntimeEvent[] = [];
    const stop = instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 10_000 });
    stop();
    return events;
  };
  const answer = (respond: () => Response) =>
    vi.stubGlobal("fetch", vi.fn(async (url: string | URL) =>
      String(url).endsWith("/chat/completions") ? respond() : new Response("", { status: 404 })));

  it("a 401 marks the key until a later request with it succeeds; a new key is never marked", async () => {
    const instance = await create("fixture-revoked-key");
    expect(await instance.snapshot()).toMatchObject({ state: "available", authenticated: true });
    answer(() => new Response(JSON.stringify({ error: { message: "Incorrect API key provided", code: "invalid_api_key" } }), { status: 401 }));
    const failed = await turn(instance);
    expect(failed.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("HTTP 401") });
    const snapshot = await instance.snapshot();
    expect(snapshot).toEqual({ state: "available", authenticated: false, reason: expect.stringContaining("rejected this key"), version: null });
    expect(JSON.stringify(snapshot)).not.toContain("fixture-revoked-key");

    const replacement = await create("fixture-replacement-key");
    expect(await replacement.snapshot()).toMatchObject({ authenticated: true });

    answer(() => sse(`data: ${JSON.stringify({ choices: [{ delta: { content: "ok" }, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n`));
    await turn(instance);
    expect(await instance.snapshot()).toMatchObject({ state: "available", authenticated: true });
    await Promise.all([instance.dispose(), replacement.dispose()]);
  });

  it.each([
    [429, { error: { message: "Rate limit reached", code: "rate_limit_exceeded" } }],
    [429, { error: { message: "You exceeded your current quota", code: "insufficient_quota" } }],
    [403, { error: { message: "You do not have access to this model" } }],
  ])("HTTP %i %j leaves the key Ready", async (status, body) => {
    const instance = await create(`fixture-limited-key-${status}-${JSON.stringify(body).length}`);
    answer(() => new Response(JSON.stringify(body), { status }));
    await turn(instance);
    expect(await instance.snapshot()).toMatchObject({ state: "available", authenticated: true });
    await instance.dispose();
  }, 20_000);
});

describe("createOpenAIChatRuntime transient retries", () => {
  // Like runTurn, but the turn waits out the retry backoff before it completes.
  const runRetryTurn = async (respond: () => Response, apiUrl = "https://api.example.com/v1") => {
    vi.stubGlobal("fetch", vi.fn(async (url: string | URL) =>
      String(url).endsWith("/chat/completions") ? respond() : new Response("", { status: 404 })));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: apiUrl, apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 10_000 });
    await instance.dispose();
    return events;
  };
  const rateLimited = () => new Response(JSON.stringify({ error: { message: "Rate limit reached", code: "rate_limit_exceeded" } }), { status: 429 });
  const answer = () => sse('data: {"choices":[{"index":0,"finish_reason":"stop","delta":{"content":"Hello!"}}]}\n\ndata: [DONE]\n\n');

  it("does not retry a turn the liveness notice stopped", async () => {
    // A local server on port 503: the notice names its host, and the bare "503" in it must not
    // read as a 5xx status. The completions POST hangs until the notice aborts it, like a frozen
    // server; the /models probe fails so the watcher fires.
    vi.stubEnv("OPENMAUS_OPENAI_COMPAT_PROBE_MS", "200");
    let requests = 0;
    try {
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL, init?: { signal?: AbortSignal }) => {
        // The probe and the Ollama check fail at once, so neither waits out its timeout.
        if (String(url).endsWith("/v1/models") || String(url).endsWith("/api/version")) throw new Error("fetch failed");
        requests++;
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(init.signal!.reason ?? new DOMException("aborted", "AbortError")), { once: true });
        });
      }));
      const instance = await OpenAICompatDriver.create({
        instanceId: "compat-liveness", displayName: "Compat", enabled: true,
        config: OpenAICompatDriver.decodeConfig({ url: "http://127.0.0.1:503/v1", apiKeyEnv: "K", model: "m" }),
        environment: { K: "secret" },
      });
      const events: RuntimeEvent[] = [];
      instance.adapter.onEvent((event) => events.push(event));
      await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
      await vi.waitFor(() => {
        if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
      }, { timeout: 10_000 });
      await instance.dispose();
      expect(requests).toBe(1);
      expect(events.filter((event) => event.type === "turn.retrying")).toHaveLength(0);
      expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("stopped answering") });
      expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
    } finally {
      vi.unstubAllEnvs();
    }
  }, 20_000);

  it("does not retry a 409 whose body only looks like a server failure", async () => {
    let requests = 0;
    vi.stubGlobal("fetch", vi.fn(async (url: string | URL) => {
      // Creation fetches /models for the catalog; only the completions POST counts.
      if (String(url).endsWith("/v1/models")) return new Response("", { status: 404 });
      requests++;
      return new Response(JSON.stringify({ error: { message: "max 500 tokens" } }), { status: 409, headers: { "content-type": "application/json" } });
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat-409", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.example.com/v1", apiKeyEnv: "K", model: "m" }),
      environment: { K: "secret" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "thread", text: "hi" });
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 5_000 });
    expect(requests).toBe(1);
    expect(events.filter((event) => event.type === "turn.retrying")).toHaveLength(0);
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("HTTP 409") });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
    await instance.dispose();
  });

  it("retries a 409 from api.openai.com, then answers", async () => {
    let requests = 0;
    const conflict = () => new Response(JSON.stringify({ error: { message: "conflict with the current resource state" } }), { status: 409 });
    const events = await runRetryTurn(() => ++requests === 1 ? conflict() : answer(), "https://api.openai.com/v1");
    expect(requests).toBe(2);
    expect(events.find((event) => event.type === "turn.retrying")).toMatchObject({ attempt: 1, reason: "server_error" });
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello!" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it("retries a 429 from an OpenAI-compatible endpoint, then answers", async () => {
    let requests = 0;
    const events = await runRetryTurn(() => ++requests === 1 ? rateLimited() : answer());
    expect(requests).toBe(2);
    expect(events.find((event) => event.type === "turn.retrying")).toMatchObject({ attempt: 1, reason: "rate_limited" });
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello!" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it.each([
    [429, "retry after 400 seconds", "rate_limited"],
    [503, "request 401 could not be completed", "server_error"],
  ])("retries HTTP %i when its body contains a terminal-looking number", async (status, message, reason) => {
    let requests = 0;
    const refused = () => new Response(JSON.stringify({ error: { message } }), { status });
    const events = await runRetryTurn(() => ++requests === 1 ? refused() : answer());
    expect(requests).toBe(2);
    expect(events.find((event) => event.type === "turn.retrying")).toMatchObject({ attempt: 1, reason });
    expect(events.find((event) => event.type === "item.completed")).toMatchObject({ text: "Hello!" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it("gives up after three 429s and reports the last one", async () => {
    let requests = 0;
    const events = await runRetryTurn(() => (requests++, rateLimited()));
    expect(requests).toBe(3);
    expect(events.filter((event) => event.type === "turn.retrying")).toHaveLength(2);
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("HTTP 429") });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  }, 20_000);
});

describe("createOpenAIChatRuntime output-limit continuation", () => {
  const LENGTH_CONTINUATION = "[OpenMausBot: your reply was cut at the output limit. Continue exactly where you stopped.]";
  const stream = (delta: Record<string, unknown>, finishReason: string) =>
    `data: ${JSON.stringify({ choices: [{ index: 0, delta }] })}\n\n`
    + `data: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: finishReason }], usage: { prompt_tokens: 10, completion_tokens: 4 } })}\n\n`;
  const text = (value: string, finishReason: string) => stream({ content: value }, finishReason);
  const two = (first: Record<string, unknown>, second: Record<string, unknown>, finishReason: string) =>
    `data: ${JSON.stringify({ choices: [{ index: 0, delta: first }] })}\n\n`
    + `data: ${JSON.stringify({ choices: [{ index: 0, delta: second }] })}\n\n`
    + `data: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: finishReason }], usage: { prompt_tokens: 10, completion_tokens: 4 } })}\n\n`;
  const json = (value: string, finishReason: string) => new Response(JSON.stringify({
    choices: [{ index: 0, message: { role: "assistant", content: value }, finish_reason: finishReason }],
    usage: { prompt_tokens: 10, completion_tokens: 4 },
  }), { headers: { "content-type": "application/json" } });
  const textOf = (events: RuntimeEvent[]) =>
    events.filter((event) => event.type === "item.completed" && event.itemType === "assistant_text").map((event) => event.text);

  it("continues a reply cut at the output limit and returns the whole answer", async () => {
    let requests = 0;
    const events = await runTurn(() => ++requests === 1 ? sse(text("The report is", "length")) : sse(text(" written.", "stop")));
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["The report is written."]);
    expect(events.some((event) => event.type === "runtime.error")).toBe(false);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });

    const bodies = vi.mocked(fetch).mock.calls
      .filter(([url]) => String(url).endsWith("/chat/completions"))
      .map(([, init]) => JSON.parse(String(init?.body)) as { messages: Array<{ role: string; content: unknown }> });
    expect(bodies[1]!.messages.slice(-2)).toEqual([
      { role: "assistant", content: "The report is" },
      { role: "user", content: LENGTH_CONTINUATION },
    ]);
  });

  it("never shows either half of a credential split at a continuation boundary", async () => {
    const secret = "abcdefgh12345678";
    let requests = 0;
    const events = await runTurn(
      () => ++requests === 1 ? sse(text("before abcdefgh", "length")) : sse(text("12345678 after", "stop")),
      "openai-compat",
      { MINIMAX_API_KEY: secret },
    );
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["before [redacted] after"]);
    const shown = events.flatMap((event) => event.type === "content.delta" && event.streamKind === "assistant_text" ? [event.delta]
      : event.type === "item.completed" && event.itemType === "assistant_text" ? [event.text] : []);
    expect(shown.join("")).not.toContain("abcdefgh");
    expect(shown.join("")).not.toContain("12345678");
  });

  it("carries the held suffix of a reply that arrived as JSON, not a stream", async () => {
    let requests = 0;
    const events = await runTurn(
      () => ++requests === 1 ? json("This is", "length") : json(" complete.", "stop"),
      "openai-compat",
      { MINIMAX_API_KEY: "secret12345678" },
    );
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["This is complete."]);
    const bodies = vi.mocked(fetch).mock.calls
      .filter(([url]) => String(url).endsWith("/chat/completions"))
      .map(([, init]) => JSON.parse(String(init?.body)) as { messages: Array<{ role: string; content: unknown }> });
    expect(bodies[1]!.messages.slice(-2)).toEqual([
      { role: "assistant", content: "This is" },
      { role: "user", content: LENGTH_CONTINUATION },
    ]);
  });

  it("keeps a credential split across the reasoning of a continuation masked", async () => {
    const secret = "abcdefgh12345678";
    let requests = 0;
    const events = await runTurn(
      () => ++requests === 1
        ? sse(two({ reasoning_content: "checking abcdefgh" }, { content: "before" }, "length"))
        : sse(two({ reasoning_content: "12345678 again" }, { content: " after" }, "stop")),
      "openai-compat",
      { MINIMAX_API_KEY: secret },
    );
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["before after"]);
    const reasoning = events.flatMap((event) => event.type === "content.delta" && event.streamKind === "reasoning_text" ? [event.delta] : []).join("");
    expect(reasoning).toContain("[redacted]");
    expect(reasoning).not.toContain("abcdefgh");
    expect(reasoning).not.toContain("12345678");
  });

  it("releases a held prefix in the deltas and the item alike when the continuation ends in a tool call", async () => {
    let requests = 0;
    const events = await runTurn(
      () => ++requests === 1
        ? sse(text("before abcdefgh", "length"))
        : sse(stream({ tool_calls: [{ index: 0, id: "call_1", type: "function", function: { name: "no_such_tool", arguments: "{}" } }] }, "tool_calls")),
      "openai-compat",
      { MINIMAX_API_KEY: "abcdefgh12345678" },
    );
    const deltas = events.flatMap((event) => event.type === "content.delta" && event.streamKind === "assistant_text" ? [event.delta] : []).join("");
    expect(textOf(events)[0]).toBe("before abcdefgh");
    expect(deltas.startsWith("before abcdefgh")).toBe(true);
  });

  it("keeps a reply's last characters in its own message when a queued aside follows", async () => {
    // Each reply is its own message: a tail that could start the key is not carried into the next one.
    const bodies: string[] = [];
    let release!: (response: Response) => void;
    const gate = new Promise<Response>((resolve) => { release = resolve; });
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL, init?: RequestInit) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      bodies.push(String(init?.body));
      return bodies.length === 1 ? await gate : sse(text("Done.", "stop"));
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.minimax.io/v1", apiKeyEnv: "MINIMAX_API_KEY", model: "MiniMax-M3" }),
      environment: { MINIMAX_API_KEY: "sabcdefgh12345678" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    await instance.adapter.sendTurn({ threadId: "t", text: "hi" });
    await vi.waitFor(() => expect(bodies).toHaveLength(1), { timeout: 10_000 });
    await expect(instance.adapter.steer!("t", "one more thing")).resolves.toBe("steered");
    release(sse(text("I read the logs", "stop")));
    await vi.waitFor(() => {
      if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
    }, { timeout: 10_000 });
    await instance.dispose();
    expect(bodies).toHaveLength(2);
    expect(textOf(events)).toEqual(["I read the logs", "Done."]);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 20_000);

  it("keeps the last characters before a tool call in that message", async () => {
    // The text before a tool call ends on what could start the key; it stays in that message, not the next one.
    const remote = await startFakeHttpMcp({ tools: [{ name: "read_notes", description: "Read notes", inputSchema: { type: "object", properties: {}, additionalProperties: false } }] });
    let requests = 0;
    vi.stubGlobal("fetch", vi.fn(async (input: unknown) => {
      if (!String(input).endsWith("/chat/completions")) return new Response(JSON.stringify({ data: [] }));
      requests += 1;
      return sse(requests === 1
        ? two({ content: "Let me check the logs" }, { tool_calls: [{ index: 0, id: "call_1", type: "function", function: { name: "fx_read_notes", arguments: "{}" } }] }, "tool_calls")
        : text("All clear.", "stop"));
    }));
    const instance = await OpenAICompatDriver.create({
      instanceId: "compat", displayName: "Compat", enabled: true,
      config: OpenAICompatDriver.decodeConfig({ url: "https://api.minimax.io/v1", apiKeyEnv: "MINIMAX_API_KEY", model: "MiniMax-M3" }),
      environment: { MINIMAX_API_KEY: "sabcdefgh12345678" },
    });
    const events: RuntimeEvent[] = [];
    instance.adapter.onEvent((event) => events.push(event));
    try {
      await instance.adapter.sendTurn({
        threadId: "thread", text: "hi", approvalMode: "full",
        integrations: { custom: { fx: { type: "http", url: remote.url, headers: {} } } },
      });
      await vi.waitFor(() => {
        if (!events.some((event) => event.type === "turn.completed")) throw new Error("turn still running");
      }, { timeout: 15_000 });
    } finally {
      await instance.dispose();
      await remote.close();
    }
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["Let me check the logs", "All clear."]);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: true });
  }, 30_000);

  it("keeps a released prefix in both the deltas and the item when a tool call follows", async () => {
    let requests = 0;
    const events = await runTurn(
      () => ++requests === 1
        ? sse(text("before abcdefgh", "length"))
        : requests === 2
          ? sse(two({ content: "Let me check." }, { tool_calls: [{ index: 0, id: "call_1", type: "function", function: { name: "no_such_tool", arguments: "{}" } }] }, "tool_calls"))
          : new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400, headers: { "content-type": "application/json" } }),
      "openai-compat",
      { MINIMAX_API_KEY: "abcdefgh12345678" },
    );
    const deltas = events.flatMap((event) => event.type === "content.delta" && event.streamKind === "assistant_text" ? [event.delta] : []).join("");
    expect(textOf(events)).toEqual(["before abcdefghLet me check."]);
    expect(deltas).toBe("before abcdefghLet me check.");
  });

  it("keeps the partial answer when the continuation request fails", async () => {
    let requests = 0;
    const events = await runTurn(() => ++requests === 1
      ? sse(text("The report is", "length"))
      : new Response(JSON.stringify({ error: { message: "bad request" } }), { status: 400, headers: { "content-type": "application/json" } }));
    expect(requests).toBe(2);
    expect(textOf(events)).toEqual(["The report is"]);
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  });

  it("still fails a length finish with no text", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, sse(text("", "length"))));
    expect(requests).toBe(1);
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: "provider returned an empty response" });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  });

  it("still fails a reasoning-only length finish", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, sse(stream({ reasoning_content: "thinking" }, "length"))));
    expect(requests).toBe(1);
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("provider did not finish the response (length)") });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  });

  it("stops at the continuation cap instead of looping forever", async () => {
    let requests = 0;
    const events = await runTurn(() => (requests++, sse(text(`part ${requests}`, "length"))));
    expect(requests).toBe(9);
    expect(textOf(events)).toHaveLength(1);
    expect(textOf(events)[0]).toContain("part 1");
    expect(textOf(events)[0]).toContain("part 9");
    expect(events.find((event) => event.type === "runtime.error")).toMatchObject({ message: expect.stringContaining("output limit") });
    expect(events.at(-1)).toMatchObject({ type: "turn.completed", ok: false });
  });
});
