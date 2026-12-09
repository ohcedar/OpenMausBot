import { expect, it, vi } from "vitest";
import type { AppConfig } from "../config.ts";
import type { ProviderInstance, CheckpointGenerationOptions } from "../contracts.ts";
import type { BotRecord, Message, Store } from "../store.ts";
import { createConversationCompaction } from "./conversation-compaction.ts";

function setup(hang = false) {
  const messages = Array.from({ length: 8 }, (_, i) => [
    { id: `u${i}`, role: "user", kind: "text", text: `Requirement ${i}: preserve exact canary-${i}`, at: i * 2 },
    { id: `a${i}`, role: "bot", kind: "text", text: "assistant claim ".repeat(500), at: i * 2 + 1 },
  ]).flat() as Message[];
  const appended: Message[] = [];
  const task = { threadId: "t", appliedCompactionId: undefined };
  const store = {
    taskByThread: () => task,
    activePath: () => messages,
    patchTask: vi.fn(),
    appendMessage: (_thread: string, value: Message) => {
      const result = { ...value, id: "checkpoint" }; messages.push(result); appended.push(result); return result;
    },
  } as unknown as Store;
  let started!: () => void;
  const began = new Promise<void>(resolve => { started = resolve; });
  const generateCheckpoint = vi.fn(async (prompt: string, options: CheckpointGenerationOptions) => {
    started();
    if (hang) await new Promise<never>((_resolve, reject) => {
      const stop = () => reject(options.signal.reason);
      options.signal.addEventListener("abort", stop, { once: true });
      if (options.signal.aborted) stop();
    });
    return { text: prompt.includes("canary-0") ? "Preserve exact canary-0." : "Continue the current task.", stopReason: "stop" as const };
  });
  const instance = { instanceId: "fixture", driverKind: "openai-compat", models: { default: "fixture", options: [{ id: "fixture", contextWindow: 128000 }] }, adapter: { capabilities: {} }, generateCheckpoint } as unknown as ProviderInstance;
  const deadline = vi.fn();
  const service = createConversationCompaction({
    store: () => store, config: () => ({ context: { compactAt: 5000, checkpointTailTokens: 256 } }) as AppConfig,
    watchdog: () => ({ setCheckpointOwnsDeadline: deadline }),
    directContext: (_bot, _thread, rows) => rows.map(m => ({ id: m.id, role: m.role === "user" ? "user" as const : "assistant" as const, text: m.text ?? "", sourceKind: m.role === "user" ? "user" as const : "assistant" as const })),
    latestCompaction: rows => { const row = rows.findLast(m => m.compaction); return row?.compaction ? { ...row.compaction, id: row.id } : undefined; },
    bookUsage: vi.fn(), assertBudget: vi.fn(), isCurrent: () => false, stoppedError: () => new Error("no active turn"),
  });
  const input = { bot: { id: "b", name: "Fixture", modelSelection: { instanceId: "fixture", model: "fixture" } } as BotRecord, threadId: "t", generation: "idle-fixture", instance, model: "fixture", excludedIds: new Set<string>(), manual: false, budgetFraction: 0.85 };
  return { service, input, began, messages, appended, generateCheckpoint, deadline };
}

it("writes one cumulative prose checkpoint while idle from the genuine user history", async () => {
  const f = setup(); const idle = new AbortController();
  await f.service.compactConversation({ ...f.input, idle: idle.signal });
  expect(f.appended).toHaveLength(1);
  expect(f.generateCheckpoint.mock.calls[0]![0]).toContain('"id":"u0"');
  expect(f.generateCheckpoint.mock.calls[0]![0]).toContain("canary-0");
  expect(f.appended[0]!.compaction).toMatchObject({ format: "prose", summary: "Preserve exact canary-0.", firstKeptId: "u6" });
  expect(f.appended[0]!.compaction).not.toHaveProperty("requirements");
  await f.service.compactConversation({ ...f.input, idle: idle.signal });
  expect(f.generateCheckpoint).toHaveBeenCalledOnce();
  expect(f.deadline).not.toHaveBeenCalled();
});

it("cancels idle generation without replacing original history", async () => {
  const f = setup(true); const idle = new AbortController(); const before = JSON.stringify(f.messages);
  const result = f.service.compactConversation({ ...f.input, idle: idle.signal });
  await f.began; idle.abort(new Error("person returned"));
  await expect(result).rejects.toThrow("person returned");
  expect(JSON.stringify(f.messages)).toBe(before);
  expect(f.appended).toEqual([]);
  expect(f.deadline).not.toHaveBeenCalled();
});

it("rejects an idle result if conversation ancestry changes meanwhile", async () => {
  const f = setup();
  f.generateCheckpoint.mockImplementationOnce(async prompt => {
    f.messages[0] = { ...f.messages[0]!, text: "corrected requirement" };
    return { text: prompt.includes("canary-0") ? "Preserve exact canary-0." : "Continue the current task.", stopReason: "stop" };
  });
  await f.service.compactConversation({ ...f.input, idle: new AbortController().signal });
  expect(f.appended).toEqual([]);
});

it("writes one cumulative prose checkpoint while idle after Start fresh without earlier requirements", async () => {
  const f = setup();
  f.messages.unshift(
    { id: "old", role: "user", kind: "text", text: "retired-requirement-canary", at: -2 },
    { id: "fresh", role: "bot", kind: "compaction", at: -1,
      compaction: { fresh: true, summary: "", firstKeptId: "", foldedThroughId: "old", tokensBefore: 0, by: "person" } },
  );
  await f.service.compactConversation({ ...f.input, idle: new AbortController().signal });
  expect(f.appended).toHaveLength(1);
  expect(f.generateCheckpoint).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint.mock.calls[0]![0]).not.toContain("retired-requirement-canary");
  expect(f.generateCheckpoint.mock.calls[0]![0]).toContain('"id":"u0"');
  expect(f.appended[0]!.compaction).toMatchObject({ format: "prose", summary: "Preserve exact canary-0.", firstKeptId: "u6" });
  expect(f.appended[0]!.compaction).not.toHaveProperty("requirements");
});

it("rejects an idle result when Start fresh divides the conversation during generation", async () => {
  const f = setup();
  f.generateCheckpoint.mockImplementationOnce(async prompt => {
    f.messages.push({ id: "fresh", role: "bot", kind: "compaction", at: 20,
      compaction: { fresh: true, summary: "", firstKeptId: "", foldedThroughId: "a7", tokensBefore: 0, by: "person" } });
    return { text: prompt.includes("canary-0") ? "Preserve exact canary-0." : "Continue the current task.", stopReason: "stop" };
  });
  await f.service.compactConversation({ ...f.input, idle: new AbortController().signal });
  expect(f.appended).toEqual([]);
});

it("allows 32K generation on a large compatible context while keeping the local history intact", async () => {
  const f = setup();
  const instance = { ...f.input.instance, models: { default: "fixture", options: [{ id: "fixture", label: "fixture", contextWindow: 1_010_000 }] } };
  await f.service.compactConversation({ ...f.input, instance, idle: new AbortController().signal });
  expect(f.generateCheckpoint).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint.mock.calls[0]![1]).toMatchObject({ maxTokens: 32_768, effort: "low" });
  expect(f.appended).toHaveLength(1);
});
