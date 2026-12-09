import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import { cachedCheckpointBody, ColdCheckpointRequired, localCacheEndpoint } from "./cached-checkpoint.ts";
import { OpenAICompatDriver } from "./openai-compat.ts";
import { recordEvents } from "../testing/events.ts";

const schema = { type: "function", function: { name: "fictional_lookup", description: "Inert fixture declaration", parameters: { type: "object", properties: {} } } };
const prior = { model: "fixture", messages: [{ role: "user", content: "The chart is blue." }], tools: [schema], stream: true, max_tokens: 500, chat_template_kwargs: { enable_thinking: true } };
const next = { ...prior, messages: [...prior.messages, { role: "assistant", content: "Understood." }, { role: "user", content: "Summarize the chart." }] };

async function withFixture(run: (url: string, calls: Array<{ path: string; body: any }>, mismatch: (enabled: boolean) => void, toolReply: (enabled: boolean) => void) => Promise<void>) {
  const calls: Array<{ path: string; body: any }> = [];
  let changed = false;
  let returnsTool = false;
  const server = createServer(async (req, res) => {
    if (req.method !== "POST") { res.setHeader("content-type", "application/json"); res.end('{"data":[]}'); return; }
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = JSON.parse(Buffer.concat(chunks).toString());
    const path = req.url!;
    calls.push({ path, body });
    res.setHeader("content-type", "application/json");
    if (path === "/apply-template") {
      const prompt = JSON.stringify(body.tools ?? []) + "|" + body.messages.map((message: any) => `[${message.role}]${message.content}`).join("") + "[assistant]";
      res.end(JSON.stringify({ prompt: changed && body.tool_choice === "none" ? "DIFFERENT" + prompt : prompt }));
    } else if (path === "/tokenize") {
      res.end(JSON.stringify({ tokens: Array.from(body.content, (ch: string) => ch.codePointAt(0)) }));
    } else if (path === "/v1/chat/completions/count_tokens") {
      const prompt = JSON.stringify(body.tools ?? []) + "|" + body.messages.map((message: any) => `[${message.role}]${message.content}`).join("") + "[assistant]";
      res.end(JSON.stringify({ input_tokens: Array.from(prompt).length }));
    } else if (path === "/v1/chat/completions") {
      if (returnsTool && body.tool_choice === "none") {
        res.end(JSON.stringify({ model: "fixture", choices: [{ message: { content: null, tool_calls: [{ id: "fictional", type: "function", function: { name: "fictional_lookup", arguments: "{}" } }] }, finish_reason: "tool_calls" }] }));
        return;
      }
      res.end(JSON.stringify({ model: "fixture", choices: [{ message: { content: body.tool_choice === "none" || body.messages.length === 1 && body.messages[0].content === "Checkpoint source" ? "The chart is blue." : "Understood." }, finish_reason: "stop" }],
        usage: { prompt_tokens: 100, completion_tokens: 5, prompt_tokens_details: { cached_tokens: body.tool_choice === "none" ? 64 : 0 } } }));
    } else { res.writeHead(404); res.end("{}"); }
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("missing fixture port");
  try { await run(`http://127.0.0.1:${address.port}/v1`, calls, enabled => { changed = enabled; }, enabled => { returnsTool = enabled; }); }
  finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
}

it("checks a matching rendered-token proxy with actual token counts and leaves prior declarations inert", () => withFixture(async (url, calls, mismatch) => {
  const signal = new AbortController().signal;
  const body = await cachedCheckpointBody(url, "synthetic-key", prior, next, 20_000, 512, signal);
  expect(body).toMatchObject({ model: prior.model, tools: prior.tools, tool_choice: "none", chat_template_kwargs: prior.chat_template_kwargs, max_tokens: 512 });
  expect(body.messages).toEqual(next.messages);
  expect(calls.map(call => call.path)).toEqual(["/apply-template", "/tokenize", "/v1/chat/completions/count_tokens", "/apply-template", "/tokenize", "/v1/chat/completions/count_tokens"]);
  mismatch(true);
  await expect(cachedCheckpointBody(url, "synthetic-key", prior, next, 20_000, 512, signal)).rejects.toBeInstanceOf(ColdCheckpointRequired);
  expect(localCacheEndpoint("https://untrusted.example/v1")).toBeUndefined();
  await expect(cachedCheckpointBody(url, "synthetic-key", prior, next, 30, 512, signal)).rejects.toBeInstanceOf(ColdCheckpointRequired);
}));

it("uses retained exact local wire context only on the matching branch and falls back for a changed rendered prefix", () => withFixture(async (url, calls, mismatch, toolReply) => {
  const instance = await OpenAICompatDriver.create({ instanceId: randomUUID(), displayName: "Synthetic", enabled: true,
    config: { url, apiKeyEnv: "FIXTURE_KEY", tools: false }, environment: { FIXTURE_KEY: "synthetic-key" } });
  const recorder = recordEvents(instance.adapter);
  try {
    const threadId = randomUUID();
    const botId = "fixture-bot";
    const author = { id: "u1", role: "user" as const, text: "The chart is blue." };
    await instance.adapter.sendTurn({ threadId, botId, model: "fixture", sourceMessage: author, text: author.text, transcript: [], system: "Be concise.", systemStable: "Be concise." });
    await recorder.until(event => event.type === "turn.completed" && event.ok);
    const transcript = [author, { id: "a1", role: "assistant" as const, text: "Understood." }];
    const opts = { model: "fixture", signal: new AbortController().signal, maxTokens: 512, prefillTimeoutMs: 5_000, idleTimeoutMs: 5_000,
      cachedContext: { threadId, botId, window: 20_000, transcript } };
    const coldBefore = calls.length;
    const usage: unknown[] = [];
    expect(await instance.generateCheckpoint!("Checkpoint source", { ...opts, onUsage: value => usage.push(value) })).toMatchObject({ text: "The chart is blue.", stopReason: "stop" });
    expect(calls.slice(coldBefore).map(call => call.path)).toEqual(["/apply-template", "/tokenize", "/v1/chat/completions/count_tokens", "/apply-template", "/tokenize", "/v1/chat/completions/count_tokens", "/v1/chat/completions"]);
    expect(calls.at(-1)?.body).toMatchObject({ tool_choice: "none", messages: expect.arrayContaining([{ role: "assistant", content: "Understood." }]) });
    expect(usage).toEqual([expect.objectContaining({ cachedInput: 64 })]);
    toolReply(true);
    await expect(instance.generateCheckpoint!("Checkpoint source", opts)).rejects.toThrow(/tool calls|isolated text helper/);
    toolReply(false);
    mismatch(true);
    await instance.generateCheckpoint!("Checkpoint source", opts);
    expect(calls.at(-1)?.body.messages).toEqual([{ role: "user", content: "Checkpoint source" }]);
    expect(calls.at(-1)?.body.tool_choice).toBeUndefined();
    const beforeWrong = calls.length;
    await instance.generateCheckpoint!("Checkpoint source", { ...opts, cachedContext: { ...opts.cachedContext, botId: "different-bot" } });
    expect(calls.slice(beforeWrong).map(call => call.path)).toEqual(["/v1/chat/completions"]);
  } finally { recorder.stop(); await instance.dispose(); }
}));
