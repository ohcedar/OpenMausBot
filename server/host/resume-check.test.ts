import { describe, expect, it } from "vitest";
import type { BotRecord } from "../store.ts";
import type { ContextMessage } from "../delta-context.ts";
import { createResumeCheck } from "./resume-check.ts";

const bot = { id: "b", name: "B" } as BotRecord;
const history: ContextMessage[] = Array.from({ length: 250 }, (_, n) => ({ id: String(n), role: n % 2 ? "assistant" : "user", text: `${n}: ${"requirements ".repeat(40)}` }));
const helper = createResumeCheck({ directContext: () => history, latestCompaction: () => undefined, context: () => ({ rebuildBytes: 1024 }), everyBotRules: () => undefined, sectionPrompt: () => "" });

describe("checkpoint-aware extracted replay inputs", () => {
  it("keeps every active-tail entry for a checkpoint-capable engine despite a small native rebuild budget", () => {
    const result = helper.replayInputs(bot, "thread", [], new Set(), true);
    expect(result.selection.compacted).toBe(0);
    expect(result.selection.transcript.map((m) => m.id)).toEqual(history.map((m) => m.id));
    expect(result.selection.transcript.map((m) => m.text)).toEqual(history.map((m) => m.text));
  });
  it("retains the bounded native fallback for an engine without checkpoint support", () => {
    const result = helper.replayInputs(bot, "thread", [], new Set(), false);
    expect(result.selection.compacted).toBe(0);
    expect(result.selection.dropped).toBeGreaterThan(0);
    expect(result.selection.transcript.length).toBeLessThan(history.length);
    expect(result.selection.transcript.at(-1)?.id).toBe(history.at(-1)?.id);
  });
});
