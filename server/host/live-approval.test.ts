import { expect, it } from "vitest";
import { approvalModeFor, type ApprovalMode } from "../../shared/approval-mode.ts";
import type { BotRecord } from "../store.ts";
import { createSourceApprovalMode } from "./live-approval.ts";

function fixture(driverKind: string, dispatched: ApprovalMode) {
  const bot = { id: "member", approvalMode: "ask", modelSelection: { instanceId: "fixture", model: "fixture" } } as BotRecord;
  const modes = new WeakMap<BotRecord, ApprovalMode>([[bot, dispatched]]);
  let delegated: ApprovalMode | undefined = "full";
  const read = createSourceApprovalMode({
    store: () => ({ projectBotForTask: () => bot }), owner: () => ({ bot }), driverKind: () => driverKind,
    forRequest: (_thread, _bot, fallback) => fallback(), approvalModeForTurn: approvalModeFor, isInternalTurn: () => false,
    directTurnBots: new Map([["thread", bot]]), dispatchedApprovalModes: modes, delegatedMode: () => delegated,
  });
  return { read: () => read(bot.id, "thread"), update: (mode?: ApprovalMode) => { delegated = mode; } };
}

it("narrows a native delegated grant when its authority is revoked or its assignment ends", () => {
  const f = fixture("claudeAgent", "full");
  expect(f.read()).toBe("full");
  f.update("ask"); expect(f.read()).toBe("ask");
  f.update(); expect(f.read()).toBe("ask");
});
it("keeps a native turn within its dispatched ceiling", () => {
  const f = fixture("claudeAgent", "auto");
  expect(f.read()).toBe("auto");
});
it("lets app-owned tool gates use a current authorized selection", () => {
  const f = fixture("openai-compat", "ask");
  expect(f.read()).toBe("full");
  f.update("ask"); expect(f.read()).toBe("ask");
});
