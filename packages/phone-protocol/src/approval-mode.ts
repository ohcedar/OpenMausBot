/** The approval levels exposed by the app. Native providers implement their
 * own modes; app-owned tools use the harness execution gate. */
export const APPROVAL_MODES = ["ask", "edits", "auto", "full", "custom"] as const;

export type ApprovalMode = (typeof APPROVAL_MODES)[number];

/** Whether work at `level` lets nothing through that `limit` would stop; "custom" is comparable only to itself. */
export const levelWithin = (level: ApprovalMode, limit: ApprovalMode): boolean =>
  level === limit || (level !== "custom" && limit !== "custom" && APPROVAL_MODES.indexOf(level) < APPROVAL_MODES.indexOf(limit));

/** Only providers with an implemented permission mapping may expose a level.
 * `edits` (auto-accept edits) exists where the engine has such a mode:
 * Claude and Grok (SuperGrok) `acceptEdits`, Antigravity `auto_edit`, Qwen `auto-edit`,
 * Gemini `auto_edit`, and Hermes `accept_edits`. Codex's Ask already runs
 * `workspace-write`, so an edits level would change nothing there. Full
 * access, the default level, runs on every engine: in the engine's own most
 * permissive mode, or, where it has none, with the harness answering the
 * permission requests it leaves (the chat-completions family, ACP agents such
 * as Kimi, Pi's computer confirms). */
export function supportsApprovalMode(driverKind: string | undefined, mode: ApprovalMode): boolean {
  if (mode === "custom") return driverKind === "codex";
  if (mode === "edits") return ["claudeAgent", "grokAgent", "antigravityAgent", "qwenAgent", "geminiAgent", "hermesAgent"].includes(driverKind ?? "");
  return true;
}

/** App-owned tool loops can read a new selection before each execution. */
export function supportsLiveApprovalMode(driverKind: string | undefined): boolean {
  return ["openai-compat", "grok", "minimax", "mistral", "cerebras", "groq", "meta"].includes(driverKind ?? "");
}

/** Native modes retain their dispatched ceiling while app gates honor revocation. */
export function runningApprovalMode(dispatched: ApprovalMode, selected: ApprovalMode, live: boolean): ApprovalMode {
  if (live) return selected;
  const rank = { ask: 0, edits: 1, auto: 2, custom: 2, full: 3 };
  return rank[selected] < rank[dispatched] ? selected : dispatched;
}

 export function modelSwitchNeedsAsk(
  mode: ApprovalMode,
  fromDriver: string | undefined,
  toDriver: string | undefined,
): boolean {
  return !supportsApprovalMode(toDriver, mode) || (mode === "custom" && fromDriver !== toDriver);
}


/** Chat providers review their own tool gate in an isolated app helper.
 * A missing or uncertain verdict still requires a person's approval. */
export function hasAppAutoReview(driverKind: string | undefined): boolean {
  return ["openai-compat", "grok", "minimax", "mistral", "cerebras", "groq", "meta"].includes(driverKind ?? "");
}

export function hasNativeAutoReview(driverKind: string | undefined): boolean {
  // Qwen Code's `--approval-mode auto` is an LLM classifier that approves
  // safe actions and blocks risky ones — a reviewer, not a rubber stamp.
  // dsh's session model reviews requests to leave workspace-write and sends denials to the user.
  return ["codex", "claudeAgent", "grokAgent", "grokBuild", "qwenAgent", "deepseekAgent"].includes(driverKind ?? "");
}

const APPROVAL_RANK: Record<ApprovalMode, number> = { ask: 0, edits: 1, auto: 2, full: 3, custom: 4 };

export interface ApprovalFields {
  approvalMode?: ApprovalMode;
  autoApprove?: boolean;
  alwaysAllow?: string[];
}

export function threadApproval(thread: ApprovalFields, bot: ApprovalFields): ApprovalFields {
  return {
    approvalMode: thread.approvalMode ?? (thread.autoApprove === undefined ? bot.approvalMode : undefined),
    autoApprove: thread.autoApprove ?? bot.autoApprove,
    alwaysAllow: structuredClone(thread.alwaysAllow ?? bot.alwaysAllow),
  };
}

export function approvalModeWidens(from: ApprovalMode, to: ApprovalMode): boolean {
  return APPROVAL_RANK[to] > APPROVAL_RANK[from];
}

export function isApprovalMode(value: unknown): value is ApprovalMode {
  return typeof value === "string" && (APPROVAL_MODES as readonly string[]).includes(value);
}

/** The level a bot or conversation runs at until a person picks one: Full
 * access, as in t3code (its DEFAULT_RUNTIME_MODE). Each provider maps it to
 * its own most permissive mode; a real question or a missing credential
 * still reaches a person. */
export const DEFAULT_APPROVAL_MODE: ApprovalMode = "full";

let defaultApprovalMode: ApprovalMode = DEFAULT_APPROVAL_MODE;

/** On a shared company workspace Full access comes only from the operator's
 * own policy, so its server makes Ask the default once, at startup. */
export function setDefaultApprovalMode(mode: ApprovalMode): void {
  defaultApprovalMode = mode;
}

 export function approvalModeFor(bot: {
  approvalMode?: unknown;
  autoApprove?: unknown;
  /** Server-only two-phase grant marker. Until Electron confirms it, the
   * stored elevated selection is deliberately executable only as Ask. */
  approvalGrant?: unknown;
  threadId?: string;
}): ApprovalMode {
  const grant = bot.approvalGrant;
  const otherThread = grant && typeof grant === "object" && "threadOnly" in grant && grant.threadOnly === true &&
    "threadId" in grant && typeof grant.threadId === "string" && typeof bot.threadId === "string" && grant.threadId !== bot.threadId;
  if (grant && !otherThread) return "ask";
  if (isApprovalMode(bot.approvalMode)) return bot.approvalMode;
  if (bot.autoApprove === true) return "auto";
  return bot.approvalMode === undefined ? defaultApprovalMode : "ask";
}

/** A private late-grant recovery may revoke an elevated mode even after a
 * turn began. It can only move to the fail-closed Ask mode, and it also stops
 * the running turn, which a native engine would otherwise finish elevated. */
export function isEmergencyApprovalDowngrade(
  current: ApprovalMode,
  next: ApprovalMode,
): boolean {
  return next === "ask" && (current === "full" || current === "custom");
}

/** The level a thread takes when it moves back onto its bot's model and its own level would need
 * confirming on that engine: the bot's own saved level there, instead of Ask. Null (Ask, as before)
 * when the bot's level is Ask, still a pending grant, or one the engine does not implement. A
 * thread-only grant belongs to its one thread, so it is not the bot's level. */
export function botLevelOnItsEngine(
  bot: { approvalMode?: unknown; autoApprove?: unknown; approvalGrant?: { threadOnly?: true } | null; alwaysAllow?: string[] },
  driverKind: string | undefined,
): { approvalMode: ApprovalMode; autoApprove: boolean; alwaysAllow: string[] } | null {
  const mode = approvalModeFor({ approvalMode: bot.approvalMode, autoApprove: bot.autoApprove, approvalGrant: bot.approvalGrant?.threadOnly ? undefined : bot.approvalGrant });
  if (mode === "ask" || !supportsApprovalMode(driverKind, mode)) return null;
  return { approvalMode: mode, autoApprove: mode === "auto", alwaysAllow: [...(bot.alwaysAllow ?? [])] };
}
