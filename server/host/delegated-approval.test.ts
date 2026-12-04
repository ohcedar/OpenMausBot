import { afterEach, describe, expect, it, vi } from "vitest";
import { approvalModeFor } from "../../shared/approval-mode.ts";
import { readTeamRolesWith } from "../chief-level.ts";
import { approvalModeForOrigin } from "../auto-approve.ts";
import type { BotRecord, Store } from "../store.ts";
import type { Coordinator, HandoffView } from "../coordinator.ts";
import { createDelegatedApprovals } from "./delegated-approval.ts";
import { createSourceApprovalMode } from "./live-approval.ts";

const fixture = (custom = false, outside = false, teamDefaultBot = false, recordedOutside = "", bridge = false) => {
  const chief = { id: "chief", name: "Chief", ...(teamDefaultBot ? { defaultBot: { person: "chief@acme.test" } } : { chiefOfStaff: true }), approvalMode: "full", modelSelection: { instanceId: "codex" } } as BotRecord;
  const member = { id: "member", name: "Member", approvalMode: custom ? "custom" : "ask", modelSelection: { instanceId: "codex" } } as BotRecord;
  const middle = { ...member, id: "middle-bot", name: "Intermediate" };
  const bots = new Map([[chief.id, chief], [member.id, member], [middle.id, middle]]);
  const patchTask = vi.fn();
  const store = { bot: (id: string) => bots.get(id), projectBotForTask: (id: string) => bots.get(id), taskByThread: () => ({ approvalMode: "ask" }), patchTask, appendMessage: vi.fn() } as unknown as Store;
  const nodes = new Map<string, Partial<HandoffView>>([
    ["root", { id: "root", rootId: "root", botId: chief.id, threadId: "source", origin: outside ? { kind: "outside" } : { kind: "user", request: "Perform this synthetic assignment." } }],
    ["handoff", { id: "handoff", rootId: "root", parentId: "root", botId: member.id, threadId: "destination", mode: "work", level: "full" }],
  ]);
  const coordinator = { node: (id: string) => nodes.get(id) } as unknown as Coordinator;
  const levels = createDelegatedApprovals({ store: () => store, coordinator: () => coordinator, driverKind: () => "codex", cloudGuestDriven: () => false, handsNoLevel: threadId => threadId === recordedOutside, bridged: () => bridge,
    sourceApprovalMode: () => approvalModeFor(chief), approvalModeForTurn: (bot, peerInitiated) => approvalModeForOrigin(approvalModeFor(bot), { peerInitiated: Boolean(peerInitiated) }) });
  return { nodes, levels, chief, member, patchTask, source: { botId: chief.id, threadId: "source" } };
};

afterEach(() => readTeamRolesWith(() => null));

it.each(["ask", "auto", "full"] as const)("keeps a returning notice at the Chief's own %s level without reading its grant recursively", mode => {
  const f = fixture();
  f.chief.approvalMode = mode;
  Object.assign(f.nodes.get("root")!, { status: "completed" });
  f.nodes.set("notice", { id: "notice", rootId: "root", parentId: "handoff", botId: f.chief.id,
    threadId: "source", mode: "notify", status: "running", level: mode });
  const store = { bot: (id: string) => id === f.chief.id ? f.chief : f.member,
    projectBotForTask: (id: string) => id === f.chief.id ? f.chief : f.member } as unknown as Store;
  const sourceApprovalMode = vi.fn(createSourceApprovalMode({
    store: () => store, owner: () => ({ bot: f.chief }), driverKind: () => "claude",
    forRequest: (_threadId, _botId, fallback) => fallback(), approvalModeForTurn: approvalModeFor,
    isInternalTurn: () => true, directTurnBots: new Map(), dispatchedApprovalModes: new WeakMap(),
    delegatedMode: (_botId, threadId) => levels.roomTurnApprovalMode(f.chief, threadId, { roomHandoffId: "notice" }),
  }));
  const levels = createDelegatedApprovals({ store: () => store,
    coordinator: () => ({ node: (id: string) => f.nodes.get(id) }) as unknown as Coordinator,
    driverKind: () => "claude", cloudGuestDriven: () => false, sourceApprovalMode, approvalModeForTurn: approvalModeFor });

  expect(levels.roomTurnApprovalMode(f.chief, "source", { roomHandoffId: "notice" })).toBe(mode);
  expect(sourceApprovalMode).not.toHaveBeenCalled();
});

describe("delegated connector authority", () => {
  it.each(["person", "routine"] as const)("inherits a Chief grant for an authorized %s lineage", origin => {
    const f = fixture();
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source, origin)).toBe("full");
  });
  it("retains routine authority despite the legacy outside evidence view", () => {
    const f = fixture();
    Object.assign(f.nodes.get("root")!, { origin: { kind: "outside" }, originKind: "routine" });
    expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("full");
  });
  it("does not borrow a Chief grant for outside work or an unknown lineage", () => {
    const f = fixture(false, true);
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source, "outside")).toBe("ask");
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source)).toBe("ask");
    expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("ask");
    expect(f.patchTask).not.toHaveBeenCalled();
  });
  it("does not elevate a Custom recipient after peer normalization", () => {
    const f = fixture(true);
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source, "person")).toBe("auto");
    expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("auto");
    expect(f.patchTask).not.toHaveBeenCalled();
  });
  it.each(["owner", "admin"] as const)("recognizes an eligible Team Cloud %s MausBot as a Chief grant source", role => {
    readTeamRolesWith(email => email === "chief@acme.test" ? role : null);
    const f = fixture(false, false, true);
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source, "person")).toBe("full");
  });
  it("does not give a Team Cloud member's MausBot inherited Chief authority", () => {
    readTeamRolesWith(() => "member");
    const f = fixture(false, false, true);
    expect(f.levels.roomTurnLevel(f.member, "destination", f.source, "person")).toBe("ask");
  });
});

it("keeps delegated authority transient and rechecks revocation and consultation", () => {
  const f = fixture();
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("full");
  f.chief.approvalMode = "ask";
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("ask");
  f.chief.approvalMode = "full";
  Object.assign(f.nodes.get("handoff")!, { mode: "consult" });
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("ask");
  expect(f.levels.roomTurnLevel(f.member, "destination", f.source, "person", "consult")).toBe("ask");
  expect(f.levels.roomTurnApprovalMode(f.member, "destination")).toBe("ask");
  expect(f.patchTask).not.toHaveBeenCalled();
});

it("does not exceed the queued assignment's grant ceiling", () => {
  const f = fixture();
  Object.assign(f.nodes.get("handoff")!, { level: "auto" });
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("auto");
});


it("rechecks the nearest Chief through intermediate hops without saving a recipient grant", () => {
  const f = fixture();
  f.nodes.set("middle", { botId: "middle-bot", threadId: "middle-thread", parentId: "root", mode: "work" });
  const source = f.nodes.get("middle") as HandoffView;
  expect(f.levels.roomTurnLevel(f.member, "destination", source, "person", "work")).toBe("full");
  f.chief.approvalMode = "ask";
  expect(f.levels.roomTurnLevel(f.member, "destination", source, "person", "work")).toBe("ask");
  f.chief.approvalMode = "full";
  expect(f.levels.roomTurnLevel(f.member, "destination", source, "outside", "work")).toBe("ask");
  Object.assign(source, { mode: "consult" });
  expect(f.levels.roomTurnLevel(f.member, "destination", source, "person", "work")).toBe("ask");
  expect(f.patchTask).not.toHaveBeenCalled();
});

it.each(["source", "destination"])("does not inherit authority when the %s has a persistent outside marker", marked => {
  const f = fixture(false, false, false, marked);
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("ask");
  expect(f.patchTask).not.toHaveBeenCalled();
});


it("does not inherit a grant across a department-only bridge", () => {
  const f = fixture(false, false, false, "", true);
  expect(f.levels.roomTurnApprovalMode(f.member, "destination", { roomHandoffId: "handoff" })).toBe("ask");
  expect(f.patchTask).not.toHaveBeenCalled();
});
