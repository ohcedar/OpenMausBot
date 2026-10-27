import { runningApprovalMode, supportsLiveApprovalMode, type ApprovalMode } from "../../shared/approval-mode.ts";
import type { Store, BotRecord } from "../store.ts";
import type { ModelSelection } from "../contracts.ts";

export function createSourceApprovalMode(deps: {
  store(): Pick<Store, "projectBotForTask">;
  owner(botId: string, threadId: string): { bot: BotRecord; group?: unknown } | null;
  driverKind(selection: ModelSelection): string | undefined;
  forRequest(threadId: string, botId: string, fallback: () => ApprovalMode): ApprovalMode;
  approvalModeForTurn(bot: BotRecord, peerInitiated?: boolean, threadId?: string): ApprovalMode;
  isInternalTurn(threadId: string): boolean;
  delegatedMode?(botId: string, threadId: string): ApprovalMode | undefined;
  directTurnBots: Pick<Map<string, BotRecord>, "get">;
  dispatchedApprovalModes: Pick<WeakMap<BotRecord, ApprovalMode>, "get">;
}) {
  return (botId: string, threadId: string): ApprovalMode => {
    const owner = deps.owner(botId, threadId);
    if (!owner) return "ask";
    const selectedBot = deps.store().projectBotForTask(botId, threadId) ?? owner.bot;
    // A saved selection can change while a native turn is still running. Judge
    // its current level on the engine that received this turn's permissions.
    const dispatched = deps.directTurnBots.get(threadId);
    const bot = dispatched?.id === botId ? { ...selectedBot, modelSelection: dispatched.modelSelection } : selectedBot;
    const selected = () => deps.delegatedMode?.(botId, threadId) ?? deps.approvalModeForTurn(bot, deps.isInternalTurn(threadId), threadId);
    if (owner.group) return deps.forRequest(threadId, botId, selected);
    // Native turns retain their dispatched ceiling; revocation still applies.
    if (!supportsLiveApprovalMode(deps.driverKind(bot.modelSelection))) {
      const mode = dispatched && deps.dispatchedApprovalModes.get(dispatched);
      if (dispatched?.id === botId && mode !== undefined) return runningApprovalMode(
        mode, selected(), false);
    }
    return selected();
  };
}

export function effectiveRoomApprovalModeFor(input: {
  driverKind: string | undefined;
  selected(): ApprovalMode;
  dispatched(fallback: () => ApprovalMode): ApprovalMode;
}): ApprovalMode {
  return supportsLiveApprovalMode(input.driverKind) ? input.selected() : input.dispatched(input.selected);
}

/** Resolve a saved selection for an app-owned step on the running engine.
 * Callers with a native dispatched ceiling additionally apply createSourceApprovalMode. */
export interface LiveApprovalDeps {
  store: Pick<Store, "projectBotForTask">;
  turnLevel: (bot: BotRecord, peerInitiated: boolean, threadId: string) => ApprovalMode;
}

export function createLiveApprovalMode(deps: LiveApprovalDeps) {
  return (running: BotRecord, threadId: string, peerInitiated: boolean): ApprovalMode => {
    const saved = deps.store.projectBotForTask(running.id, threadId);
    return deps.turnLevel(saved ? { ...saved, modelSelection: running.modelSelection } : running, peerInitiated, threadId);
  };
}
