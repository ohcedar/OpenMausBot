import { expect, it, vi } from "vitest";
import type { AppConfig } from "../config.ts";
import type { ProviderInstance } from "../contracts.ts";
import type { BotRecord, Message, Store, TaskRecord } from "../store.ts";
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
  const task = { resumeCursors: {}, appliedCompactionId: protectedRecord ? "protected" : undefined } as TaskRecord;
  const store = { taskByThread: () => task, activePath: () => rows,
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
  return { service, input, rows, appended, engineCompact, generateCheckpoint, started, task, store };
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

it("reports a bot-only manual no-op without claiming a checkpoint or losing the original native context", async () => {
  const f = fixture(true, false, false, "skipped");
  for (const row of f.rows) row.role = "bot";
  f.input.instance = { ...f.input.instance, driverKind: "opencodeGo" };
  const before = JSON.stringify(f.rows);
  await f.service.compactConversation(f.input);
  expect(f.engineCompact).not.toHaveBeenCalled();
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  expect(f.appended).toEqual([expect.objectContaining({ kind: "activity", tool: {
    name: expect.stringContaining("Nothing older can be compacted"), ok: true,
  } })]);
  expect(JSON.stringify(f.rows)).toBe(before);
});

function nativeFixture() {
  const f = fixture(true, false, false, "skipped");
  for (const row of f.rows) row.role = "bot";
  f.task.lastInstanceId = "fixture";
  f.task.lastContextModel = "fixture:source-model";
  f.task.resumeCursors = { fixture: "ses_fixture" };
  const read = vi.fn(() => ({ fingerprint: "same", entries: [
    { id: "native:1", role: "assistant" as const, sourceKind: "receipt" as const, text: "Native fixture evidence" },
  ] }));
  f.input.instance = { ...f.input.instance, driverKind: "opencodeGo", readNativeCheckpointHistory: read };
  return { ...f, read };
}

it("cancels native supplemental compaction without changing either history", async () => {
  const f = nativeFixture();
  const before = JSON.stringify(f.rows);
  let enter!: () => void;
  const began = new Promise<void>(resolve => { enter = resolve; });
  f.generateCheckpoint.mockImplementationOnce(async () => {
    enter();
    return new Promise(() => undefined);
  });
  const pending = f.service.compactConversation(f.input);
  await began;
  f.service.abort("t", "g", new Error("stopped by person"));
  await expect(pending).rejects.toThrow("stopped by person");
  expect(f.read).toHaveBeenCalledOnce();
  expect(f.appended).toEqual([]);
  expect(JSON.stringify(f.rows)).toBe(before);
});

it("refuses to publish a native supplement if its source changes during summarization", async () => {
  const f = nativeFixture();
  f.read.mockImplementationOnce(() => ({ fingerprint: "old", entries: [{ id: "native:1", role: "assistant", sourceKind: "receipt", text: "Native fixture evidence" }] }));
  await expect(f.service.compactConversation(f.input)).rejects.toThrow(/native exchange changed/);
  expect(f.appended).toEqual([]);
});

it("includes exact current native tool receipts on an ordinary fold, never promotes runner text into user instructions, and skips a rewound cursor", async () => {
  for (const rewound of [false,true]) {
    const f = fixture(true);
    Object.assign(f.input.instance, {driverKind:"opencodeGo"});
    Object.assign(f.task, {lastContextModel:"fixture:fixture",lastInstanceId:"fixture",resumeCursors:{fixture:"ses_fixture"},rewound});
    const read = vi.fn(() => ({fingerprint:"unchanged",entries:[
      {id:"raw",role:"assistant" as const,sourceKind:"assistant" as const,text:"RAW_NATIVE_INPUT_NOT_USER"},
      {id:"tool",role:"assistant" as const,sourceKind:"receipt" as const,text:"OBSERVED_RESULT_CANARY"},
    ]}));
    f.input.instance.readNativeCheckpointHistory = read;
    await f.service.compactConversation(f.input);
    expect(f.generateCheckpoint.mock.calls[0][0]).not.toContain("RAW_NATIVE_INPUT_NOT_USER");
    expect(f.generateCheckpoint.mock.calls[0][0].includes("OBSERVED_RESULT_CANARY")).toBe(!rewound);
    expect(read).toHaveBeenCalledTimes(rewound ? 0 : 2);
    expect(f.appended[0].compaction?.sourceCoverage).toBe(rewound ? "saved-transcript" : "with-native-receipts");
  }
});

/** Tiny visible conversation with an independently settled exact runner meter. The ordinary ACP
 * usage notification is intentionally inaccurate; it cannot qualify occupancy on its own. */
function measuredNativeAutoFixture(tokens: number, reducibleTokens = 40_000, window: number | undefined = 200_000) {
  const f = fixture(true, false, false, "skipped");
  f.rows.splice(2);
  f.input.manual = false;
  Object.assign(f.task, {
    lastInstanceId: "fixture", lastContextModel: "fixture:fixture", resumeCursors: { fixture: "ses_fixture" },
    usage: { input: 2_000_000, output: 500_000, turns: 1, costUsd: null, context: { tokens: 100, window } },
  });
  const evidence: { tokens: number; reducibleTokens: number; revision: string; window?: number; baselineTokens?: number } = { tokens, reducibleTokens, revision: "settled-1", window };
  const meter = vi.fn((_cursor: string, _model: string) => evidence);
  const read = vi.fn((_cursor: string, _model: string) => ({
    fingerprint: "same", entries: [
      { id: "native:receipt", role: "assistant" as const, sourceKind: "receipt" as const, text: "Confirmed tool output. ".repeat(5_000) },
    ],
  }));
  f.input.instance = {
    ...f.input.instance, driverKind: "opencodeGo",
    models: { default: "fixture", options: [{ id: "fixture", label: "Fixture", contextWindow: window }] },
    adapter: { capabilities: { contextReading: "meter" } } as ProviderInstance["adapter"],
    readNativeCheckpointHistory: read, readNativeContextEvidence: meter,
  };
  return { ...f, meter, read, evidence };
}

it.each([
  [159_999, 1, false], [160_000, 1, true],
  [135_999, 0.85, false], [136_000, 0.85, true],
] as const)("triggers portable folding at the measured context threshold: %d tokens, fraction %d, fold=%s", async (tokens, fraction, expected) => {
  const f = measuredNativeAutoFixture(tokens);
  const before = JSON.stringify(f.rows);
  await f.service.compactConversation({
    ...f.input, ...(fraction === 1 ? {} : { budgetFraction: fraction, idle: new AbortController().signal }),
  });
  expect(f.meter).toHaveBeenCalledWith("ses_fixture", "fixture");
  if (expected) {
    expect(f.generateCheckpoint).toHaveBeenCalled();
    expect(f.appended[0]?.compaction).toMatchObject({
      nativeSupplement: true, format: "prose", sourceCoverage: "with-native-receipts", tokensBefore: tokens, by: "harness",
    });
  } else {
    expect(f.generateCheckpoint).not.toHaveBeenCalled();
    expect(f.appended).toEqual([]);
  }
  expect(JSON.stringify(f.rows)).toBe(before);
});

it.each(["rewound", "wrong model", "no qualified evidence", "unknown capacity", "fixed overhead"] as const)(
  "does not repeatedly shrink a tiny durable chat based on stale, unbounded or insufficiently reducible context: %s", async condition => {
  const f = measuredNativeAutoFixture(180_000, condition === "fixed overhead" ? 1 : 40_000);
  if (condition === "rewound") f.task.rewound = true;
  if (condition === "wrong model") f.task.lastContextModel = "fixture:old-model";
  if (condition === "no qualified evidence") f.input.instance.readNativeContextEvidence = () => null;
  if (condition === "unknown capacity") {
    f.input.instance.models!.options[0]!.contextWindow = undefined;
    f.task.usage!.context!.window = undefined;
    f.evidence.window = undefined;
  }
  await f.service.compactConversation(f.input);
  await f.service.compactConversation({ ...f.input, budgetFraction: 0.85, idle: new AbortController().signal });
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  expect(f.appended).toEqual([]);
});

it("does not repeatedly retry a failed automatic fold for the same native settled revision", async () => {
  const f = measuredNativeAutoFixture(180_000);
  const before = JSON.stringify(f.rows);
  f.generateCheckpoint.mockRejectedValueOnce(new Error("helper unavailable"));
  // The host is allowed to propagate the original error or handle it as an automatic no-op.
  await f.service.compactConversation({ ...f.input, budgetFraction: 0.85, idle: new AbortController().signal }).catch(error => {
    expect(String(error)).toContain("helper unavailable");
  });
  const calls = f.generateCheckpoint.mock.calls.length;
  expect(calls).toBeGreaterThan(0);
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).toHaveBeenCalledTimes(calls);
  expect(f.appended).toEqual([]);
  expect(JSON.stringify(f.rows)).toBe(before);
  f.evidence.revision = "settled-2";
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint.mock.calls.length).toBeGreaterThan(calls);
  expect(f.appended[0]?.compaction).toMatchObject({ by: "harness", nativeSupplement: true });
});

it.each(["openai-compat", "codex"] as const)("continues using latest-call occupancy rather than cumulative billing for %s", async driverKind => {
  for (const tokens of [150_000, 180_000]) {
    const f = fixture(true, false, false, "skipped");
    f.input.manual = false;
    Object.assign(f.input.instance, { driverKind, adapter: { capabilities: {} },
      models: { default: "fixture", options: [{ id: "fixture", label: "Fixture", contextWindow: 200_000 }] },
    });
    Object.assign(f.task, {
      lastInstanceId: "fixture", lastContextModel: "fixture:fixture", resumeCursors: { fixture: "ses_fixture" },
      usage: { input: 3_000_000, output: 1_000_000, turns: 10, costUsd: null, context: { tokens, window: 200_000 } },
    });
    // Enough genuinely reducible history, but well below the byte-estimated threshold.
    f.rows[0]!.text = "Important source data. ".repeat(6_000);
    f.rows[2]!.text = "More important source data. ".repeat(4_000);
    await f.service.compactConversation(f.input);
    expect(f.generateCheckpoint.mock.calls.length > 0).toBe(tokens >= 160_000);
    if (tokens >= 160_000) expect(f.appended[0]?.compaction).toMatchObject({ by: "harness", tokensBefore: tokens });
  }
});

it("uses the qualified capacity, not a stale catalog denominator, for automatic native folding", async () => {
  const f = measuredNativeAutoFixture(170_000);
  f.input.instance.models!.options[0]!.contextWindow = 128_000;
  f.task.usage!.context!.window = 250_000;
  f.evidence.window = 250_000;
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  f.evidence.tokens = 205_000;
  f.evidence.revision = "settled-2";
  await f.service.compactConversation(f.input);
  expect(f.appended[0]?.compaction).toMatchObject({ tokensBefore: 205_000, by: "harness" });
});

it("does not commit an automatic native checkpoint that expands rather than reduces the context", async () => {
  const f = measuredNativeAutoFixture(180_000, 3_000);
  f.generateCheckpoint.mockResolvedValue({ text: "Oversized summary. ".repeat(2_000), stopReason: "stop" });
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).toHaveBeenCalled();
  expect(f.appended).toEqual([]);
  const calls = f.generateCheckpoint.mock.calls.length;
  await f.service.compactConversation(f.input);
  expect(f.generateCheckpoint).toHaveBeenCalledTimes(calls);
});

it("does not use native evidence from the old cursor while a portable checkpoint is pending replay", async () => {
  const f = measuredNativeAutoFixture(180_000);
  f.rows.push({ id: "protected", role: "bot", kind: "compaction", at: 10,
    compaction: { summary: "Previous portable checkpoint", format: "prose", firstKeptId: "u0", foldedThroughId: "", nativeSupplement: true, tokensBefore: 170_000, by: "harness" },
  });
  await f.service.compactConversation(f.input);
  expect(f.meter).not.toHaveBeenCalled();
  expect(f.generateCheckpoint).not.toHaveBeenCalled();
  expect(f.appended).toEqual([]);
});


it.each([false, true])("updates an applied portable checkpoint from newly accumulated native receipts without reopening its earlier cut (old supplement=%s)", async previousSupplement => {
  // 170K is above the 160K trigger, but below the 180K hard cap. If we
  // accidentally save the latest 170K as the floor, the fold is suppressed.
  const f = measuredNativeAutoFixture(170_000);
  f.evidence.baselineTokens = 25_000;
  f.rows[0]!.text = "OLD-DURABLE-CANARY: archived original instruction";
  const oldRecord = {
    summary: "Cumulative checkpoint preserves earlier request.", format: "prose" as const,
    firstKeptId: previousSupplement ? "u0" : "u1", foldedThroughId: previousSupplement ? "" : "a0",
    ...(previousSupplement ? { nativeSupplement: true as const } : {}),
    tokensBefore: 180_000, by: "harness" as const,
  };
  if (!previousSupplement) f.rows.push(
    { id: "u1", role: "user", kind: "text", at: 2, text: "Recent literal question" },
    { id: "a1", role: "bot", kind: "text", at: 3, text: "Recent literal answer" },
  );
  f.rows.push(
    { id: "previous", role: "bot", kind: "compaction", at: 4, compaction: oldRecord },
    { id: "u2", role: "user", kind: "text", at: 5, text: "Read the new native tool evidence" },
    { id: "a2", role: "bot", kind: "text", at: 6, text: "New visible answer" },
  );
  f.task.appliedCompactionId = "previous";
  await f.service.compactConversation(f.input);
  expect(f.store.patchTask).toHaveBeenCalledWith("b", "t", { contextFloor: 25_000 });
  expect(f.generateCheckpoint).toHaveBeenCalled();
  expect(f.generateCheckpoint.mock.calls[0]?.[0]).toContain(oldRecord.summary);
  if (!previousSupplement) expect(f.generateCheckpoint.mock.calls[0]?.[0]).not.toContain("OLD-DURABLE-CANARY");
  expect(f.appended[0]?.compaction).toMatchObject({
    firstKeptId: oldRecord.firstKeptId, foldedThroughId: oldRecord.foldedThroughId,
    tokensBefore: 170_000, by: "harness", projection: { foldedEntries: 0 },
  });
  expect(f.appended[0]?.compaction?.nativeSupplement === true).toBe(previousSupplement);
});
