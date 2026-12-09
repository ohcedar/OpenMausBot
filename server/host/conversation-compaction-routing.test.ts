import { expect, it, vi } from "vitest";
import type { AppConfig } from "../config.ts";
import type { ProviderInstance } from "../contracts.ts";
import type { BotRecord, Message, Store } from "../store.ts";
import { createConversationCompaction } from "./conversation-compaction.ts";

function fixture(checkpoint = false, protectedRecord = false, hanging = false, nativeResult: "done" | "skipped" | "stale" = "done") {
  const rows = Array.from({ length: 6 }, (_, i) => [
    { id: `u${i}`, role: "user", kind: "text", text: `Preserve user canary ${i}`, at: i * 2 },
    { id: `a${i}`, role: "bot", kind: "text", text: "Assistant claim", at: i * 2 + 1 },
  ]).flat() as Message[];
  if (protectedRecord) { rows[0]!.text = "Never deploy"; rows.push({ id: "protected", role: "bot", kind: "compaction", at: 20,
    compaction: { summary: "User instruction: Never deploy.", requirements: [{ id: "rule", text: "Never deploy", sourceIds: ["u0"] }], firstKeptId: "u2", foldedThroughId: "a1", tokensBefore: 1000, by: "harness" } });
    rows.push({ id: "u6", role: "user", kind: "text", text: "Continue reviewing", at: 21 } as Message, { id: "a6", role: "bot", kind: "text", text: "Review ongoing", at: 22 } as Message);
  }
  const appended: Message[] = [];
  const store = { taskByThread: () => ({ resumeCursors: {}, appliedCompactionId: protectedRecord ? "protected" : undefined }), activePath: () => rows,
    patchTask: vi.fn(), appendMessage: (_thread: string, row: Message) => { appended.push(row); return row; } } as unknown as Store;
  let began!: () => void;
  const started = new Promise<void>((resolve) => { began = resolve; });
  const engineCompact = vi.fn(async (_target: unknown, signal: AbortSignal) => {
    began();
    if (hanging) await new Promise<void>((_resolve, reject) => signal.addEventListener("abort", () => reject(signal.reason), { once: true }));
    return nativeResult;
  });
  const directContext = (_bot: BotRecord, _thread: string, messages: Message[]) => messages.map(m => ({ id: m.id, role: m.role === "user" ? "user" as const : "assistant" as const, text: m.text ?? "", sourceKind: m.role === "user" ? "user" as const : "assistant" as const }));
  const latestCompaction = (messages: readonly Message[]) => { const row = messages.findLast(m => m.compaction); return row?.compaction ? { ...row.compaction, id: row.id } : undefined; };
  const generateCheckpoint = vi.fn(async (prompt: string) => ({ text: prompt.includes("Never deploy") ? "User instruction: Never deploy." : "Preserve user canary 0", stopReason: "stop" as const }));
  const instance = { instanceId: "fixture", driverKind: "claudeAgent", models: { default: "fixture", options: [{ id: "fixture", contextWindow: 128000 }] },
    adapter: { capabilities: { nativeCompaction: true } }, ...(checkpoint ? { generateCheckpoint } : {}) } as unknown as ProviderInstance;
  const service = createConversationCompaction({ store: () => store, config: () => ({ context: { checkpointTailTokens: 256 } }) as AppConfig,
    watchdog: () => ({ setCheckpointOwnsDeadline: vi.fn() }), directContext, latestCompaction, bookUsage: vi.fn(), assertBudget: vi.fn(), isCurrent: () => true, stoppedError: () => new Error("stopped"),
    native: () => ({ store, context: () => ({}), directContext, latestCompaction, nativeCompactTokens: () => undefined, engineCompactionOn: () => true,
      resumesSession: () => true, currentSelection: () => ({ instanceId: "fixture", model: "fixture" }),
      engineCompact, generateText: () => undefined, claimIsCurrent: () => true, cancelled: reason => new Error(reason), idleFraction: 1 }),
  });
  const input = { bot: { id: "b", name: "Fixture", modelSelection: { instanceId: "fixture", model: "fixture" } } as BotRecord, threadId: "t", generation: "g", instance, model: "fixture", excludedIds: new Set<string>(), manual: true };
  return { service, input, rows, appended, engineCompact, generateCheckpoint, started };
}

it("uses a validated portable checkpoint when native compaction cannot run", async () => {
  const f = fixture(true, false, false, "skipped");
  await f.service.compactConversation(f.input);
  expect(f.engineCompact).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint.mock.calls[0]?.[0]).toContain("Preserve user canary 0");
  expect(f.appended[0]?.compaction).toMatchObject({ format: "prose", summary: "Preserve user canary 0", firstKeptId: "u1" });
  expect(f.appended[0]?.compaction).not.toHaveProperty("requirements");
});

it("uses the native session operation for an unsupported engine without a protected record", async () => {
  const f = fixture();
  await f.service.compactConversation(f.input);
  expect(f.engineCompact).toHaveBeenCalledOnce();
  expect(f.appended).toEqual([]);
});

it("retains the complete transcript when neither native nor tool-free portable compaction is available", async () => {
  const f = fixture(false, false, false, "skipped");
  const before = JSON.stringify(f.rows);
  await expect(f.service.compactConversation(f.input)).rejects.toThrow(/does not support.*checkpoints; original history retained/);
  expect(f.engineCompact).toHaveBeenCalledOnce();
  expect(f.appended).toEqual([]);
  expect(JSON.stringify(f.rows)).toBe(before);
});

it("never replaces a protected checkpoint with an unsupported native summary", async () => {
  const f = fixture(false, true, false, "skipped"); const before = JSON.stringify(f.rows);
  await expect(f.service.compactConversation(f.input)).rejects.toThrow(/does not support.*checkpoints/);
  expect(f.engineCompact).toHaveBeenCalledOnce();
  expect(f.appended).toEqual([]);
  expect(JSON.stringify(f.rows)).toBe(before);
});

it("aborts native compaction through the same live turn cancellation owner", async () => {
  const f = fixture(false, false, true);
  const work = f.service.compactConversation(f.input);
  await f.started;
  f.service.abort("t", "g", new Error("person stopped"));
  await expect(work).rejects.toThrow("person stopped");
  expect(f.appended).toEqual([]);
});

it.each([false, true])("prefers native compaction and preserves portable history (record=%s)", async record => {
  const f = fixture(true, record); const before = JSON.stringify(f.rows);
  await f.service.compactConversation(f.input);
  expect(f.engineCompact).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  expect(f.appended).toEqual([]);
  expect(JSON.stringify(f.rows)).toBe(before);
});
it("cold fallback carries the legacy checkpoint into cumulative prose", async () => {
  const f = fixture(true, true, false, "skipped");
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).toHaveBeenCalledOnce();
  expect(f.generateCheckpoint.mock.calls[0]?.[0]).toContain("Never deploy");
  expect(f.appended[0]?.compaction).toMatchObject({ format: "prose", summary: "User instruction: Never deploy." });
  expect(f.appended[0]?.compaction?.firstKeptId).toBeTruthy();
});
it("does not fall back after a stale native result", async () => {
  const f = fixture(true, true, false, "stale");
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  expect(f.appended).toEqual([]);
});
