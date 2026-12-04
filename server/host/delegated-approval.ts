import { conversationLanguage, serverLine } from "../server-lines.ts";
import { DELEGATED_LEVEL_NAMES } from "./delegated-level.ts";
import { delegationOriginKind } from "./delegation-origin.ts";
import { delegatedApprovalMode } from "../auto-approve.ts";
import { approvalModeFor, type ApprovalMode } from "../../shared/approval-mode.ts";
import { chiefLevel } from "../chief-level.ts";
import type { BotRecord, Store } from "../store.ts";
import type { Coordinator, HandoffView } from "../coordinator.ts";
import type { ModelSelection } from "../contracts.ts";

export function createDelegatedApprovals(deps: {
  store(): Store;
  coordinator(): Coordinator;
  driverKind(selection: ModelSelection): string | undefined;
  cloudGuestDriven(threadId: string): boolean;
  handsNoLevel?(threadId: string): boolean;
  bridged?(from: BotRecord, target: BotRecord): boolean;
  sourceApprovalMode(botId: string, threadId: string): ApprovalMode;
  approvalModeForTurn(bot: BotRecord, peerInitiated?: boolean, threadId?: string): ApprovalMode;
}) {
type GrantSource = Pick<HandoffView, "botId" | "threadId"> & Partial<Pick<HandoffView, "parentId" | "mode" | "status">>;
function chiefSource(source: GrantSource | undefined, target: BotRecord): GrantSource | undefined {
  let grantSource = source;
  let below = target;
  const visited = new Set<string>();
  for (let steps = 0; grantSource && steps < 32; steps++) {
    if (grantSource.mode === "consult" || grantSource.status === "failed" || grantSource.status === "cancelled" || deps.handsNoLevel?.(grantSource.threadId)) { grantSource = undefined; break; }
    const sender = deps.store().bot(grantSource.botId);
    if (deps.bridged && (!sender || deps.bridged(sender, below))) return undefined;
    if (chiefLevel(sender)) break;
    if (sender) below = sender;
    const parent = grantSource.parentId;
    if (!parent || visited.has(parent)) { grantSource = undefined; break; }
    visited.add(parent);
    grantSource = deps.coordinator().node(parent);
  }
  return grantSource && chiefLevel(deps.store().bot(grantSource.botId)) ? grantSource : undefined;
}

function noteDelegation(bot: BotRecord, threadId: string, handoffId: string, selected: ApprovalMode): void {
  const handoff = deps.coordinator().node(handoffId);
  const source = handoff?.parentId ? deps.coordinator().node(handoff.parentId) : undefined;
  const origin = delegationOriginKind(handoff ? deps.coordinator().node(handoff.rootId) : undefined);
  const grant = chiefSource(source, bot);
  const chief = grant && deps.store().bot(grant.botId);
  const from = source && deps.store().bot(source.botId);
  const own = deps.approvalModeForTurn(deps.store().projectBotForTask(bot.id, threadId) ?? bot, true, threadId);
  const ranks: Partial<Record<ApprovalMode, number>> = { ask: 0, edits: 1, auto: 2, full: 3 };
  if (!handoff || !from || !chief || (ranks[selected] ?? -1) <= (ranks[own] ?? -1) ||
      roomTurnLevel(bot, threadId, source, origin, handoff.mode, handoff.level) !== selected) return;
  const name = DELEGATED_LEVEL_NAMES[selected] ?? selected;
  deps.store().appendMessage(threadId, { role: "bot", kind: "activity",
    tool: { name: serverLine(conversationLanguage(threadId), chief.id === from.id ? "server.localReview.delegatedDirect" : "server.localReview.delegatedVia", { level: name, from: from.name, chief: chief.name }), ok: true } },
    { kind: "delegation.note", key: handoff.id });
}

// Only authorized Chief work can inherit a grant; outside work and Custom recipients keep their own policy.
function delegatedLevel(from: BotRecord, fromThreadId: string, target: BotRecord, recipientMode: ApprovalMode, origin: "person" | "routine" | "outside" = "person"): ApprovalMode | null {
  if (from.id === target.id || origin === "outside" || deps.handsNoLevel?.(fromThreadId) || approvalModeFor(target) === "custom") return null;
  return delegatedApprovalMode({
    senderIsChief: chiefLevel(from),
    senderMode: deps.sourceApprovalMode(from.id, fromThreadId),
    sameBot: from.id === target.id,
    recipientMode,
    recipientDriverKind: deps.driverKind(target.modelSelection),
  });
}

 function roomTurnApprovalMode(bot: BotRecord, threadId: string, orchestration?: { roomHandoffId?: string }): ApprovalMode {
  const handoff = orchestration?.roomHandoffId ? deps.coordinator().node(orchestration.roomHandoffId) : undefined;
  const source = handoff?.parentId ? deps.coordinator().node(handoff.parentId) : undefined;
  const origin = delegationOriginKind(handoff ? deps.coordinator().node(handoff.rootId) : undefined);
  return roomTurnLevel(bot, threadId, source, origin, handoff?.mode, handoff?.parentId ? handoff.level : undefined);
}

 function roomTurnLevel(bot: BotRecord, threadId: string, source: Pick<HandoffView, "botId" | "threadId"> & Partial<Pick<HandoffView, "parentId" | "mode" | "status">> | undefined, origin: "person" | "routine" | "outside" = "outside", mode?: HandoffView["mode"], ceiling?: ApprovalMode): ApprovalMode {
  if (deps.cloudGuestDriven(threadId)) return "ask";
  const grantSource = deps.handsNoLevel?.(threadId) ? undefined : chiefSource(source, bot);
  const from = grantSource ? deps.store().bot(grantSource.botId) : undefined;
  const recipient = deps.store().projectBotForTask(bot.id, threadId) ?? bot;
  const own = deps.approvalModeForTurn(recipient, source !== undefined, threadId);
  const level = (mode !== "consult" && from && grantSource && delegatedLevel(from, grantSource.threadId, recipient, own, origin)) || own;
  const ranks: Partial<Record<ApprovalMode, number>> = { ask: 0, edits: 1, auto: 2, full: 3 };
  return ceiling && (ranks[level] ?? -1) > (ranks[ceiling] ?? -1) ? ceiling : level;
}


  return { delegatedLevel, roomTurnApprovalMode, roomTurnLevel, noteDelegation };
}
