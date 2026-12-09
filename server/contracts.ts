import { APPROVAL_REVIEW_RUBRIC } from "../shared/approval-review-policy.ts";

import type { ApprovalMode } from "../shared/approval-mode.ts";
import type { ToolIdentity, ToolScope } from "../shared/tool-scope.ts";
import type { EffortLevel } from "../shared/wire.ts";
import type {
  DriverKind, InstanceId, ModelVariantOption, RuntimeEventListener, ThreadId, TurnId,
} from "../shared/runtime-events.ts";
import type { LocalModelFacts, OllamaProblem } from "../shared/local-model.ts";
import type { ProviderIcon } from "../shared/provider-icon.ts";
import type { EngineCliReason } from "../shared/engine-cli-reason.ts";
import type { ContextBreakdown } from "../shared/context-breakdown.ts";
import type { SignInOutcome } from "../shared/sign-in-outcome.ts";

  export type { CloudBackend, EffortLevel, ModelSelection } from "../shared/wire.ts";
  export type {
  DriverKind, InstanceId, ModelVariantOption, ModelVariantState, RuntimeEvent,
  RuntimeEventBase, RuntimeEventListener, ThreadId, TurnId,
} from "../shared/runtime-events.ts";


export type ProviderErrorCode =
  | "missing_cli"
  | "invalid_credentials"
  | "inactive_subscription"
  /** The account has no credit left for a pay-as-you-go model. */
  | "insufficient_funds"
  | "quota_or_region_restriction"
  | "upstream_outage"
  | "model_catalog_outage";

export class ProviderError extends Error {
  readonly code: ProviderErrorCode;

  constructor(code: ProviderErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ProviderError";
    this.code = code;
  }
}

 export class TurnNotStartedError extends Error {
  readonly turnId: TurnId;

  constructor(turnId: TurnId, message: string) {
    super(message);
    this.name = "TurnNotStartedError";
    this.turnId = turnId;
  }
}

/** The CLI refused sign-in before any model or tool activity, and its process stopped. `known`: refused here because the
 * engine is already known to be signed out, so it is no new refusal. */
export class TurnAuthenticationRefusedError extends TurnNotStartedError {
  override readonly name = "TurnAuthenticationRefusedError";
  readonly known: boolean;

  constructor(turnId: TurnId, message: string, known = false) {
    super(turnId, message);
    this.known = known;
  }
}

/** The engine's usage limit refused the turn before any model or tool activity (or is known to be refusing until
 * `resetsAt`), and no process of it is running the turn. `scope`: the limit is the account's on that engine, or one
 * model's own window ("model") or extra usage credits ("credits"), which leave the engine's other models working.
 * `known`: refused here by a limit already noted, so it is no new refusal. */
export class TurnUsageLimitRefusedError extends TurnNotStartedError {
  override readonly name = "TurnUsageLimitRefusedError";
  readonly resetsAt: number | undefined;
  readonly scope: "engine" | "model" | "credits";
  readonly known: boolean;

  constructor(turnId: TurnId, message: string, resetsAt?: number, scope: "engine" | "model" | "credits" = "engine", known = false) {
    super(turnId, message);
    this.resetsAt = resetsAt;
    this.scope = scope;
    this.known = known;
  }
}

/** Variants are opaque provider IDs, not the cross-engine effort enum. */
export function isModelVariant(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 256 &&
    value.trim() === value && !/\p{Cc}/u.test(value);
}


 export interface TurnImageInput {
  path: string;
  mime: "image/png" | "image/jpeg" | "image/gif" | "image/webp";
  bytes: number;
  /** Set on a frame sampled from an attached video, so a content-type router can tell it apart from a person's own picture. */
  source?: "video-frame";
}

/** A video already admitted to the private attachment store; a driver with `nativeImageInput` gets it as the clip within its `nativeVideoBytes`. Otherwise, best effort, a driver with `nativeImageInput` gets TurnImageInput frames when the turn has image slots left and ffprobe and ffmpeg can sample it, and none when they can't. */
export interface TurnVideoInput {
  path: string;
  mime: "video/mp4" | "video/webm" | "video/quicktime";
  bytes: number;
}

    export interface InstanceConfig {
  driver: DriverKind;
  displayName?: string;
  accentColor?: string;
  icon?: ProviderIcon;
  environment?: Record<string, string>;
  enabled?: boolean;
  /** Left out of every model list, picker and automatic choice; the engine itself (its CLI and sign-in) is untouched. */
  hidden?: boolean;
  /** Picker group over the driver's default: an `openai-compat` instance on a provider's own key is "api". */
  access?: EngineAccess;
  config?: unknown;
}

export type InstanceConfigMap = Record<InstanceId, InstanceConfig>;

  export type RequestOutcome = "allowed-once" | "rejected" | "answered" | "unavailable";

     export interface SendTurnInput {
  threadId: ThreadId;
  botId?: string;
  text: string;
  /** The recall block the harness put in front of `text`, for this turn. A transcript engine replays it as sent, so each
   * later request starts with this one and the provider's prompt cache keeps matching. */
  recalled?: string;
  approvalMode?: ApprovalMode;
  /** App-owned gates read this before execution; native modes are dispatched per turn. */
  currentApprovalMode?: () => ApprovalMode;
  approvalModeNow?: () => ApprovalMode;
  /** Fresh owner selection, independent of execution approval and resume state. */
  toolScope?: ToolScope;
  /** Review full arguments for app-owned gates or confirmed inactive native review. */
  reviewTool?: (action: { tool: string; arguments: Record<string, unknown> }, signal: AbortSignal) => Promise<{ decision: "allow" | "ask" | "deny"; reason: string }>;
  /** Record an exact action grant after a positive permission-card answer, before dispatch. */
  toolApproved?: (action: { tool: string; arguments: Record<string, unknown> }, signal: AbortSignal) => void | Promise<void>;
  /** The engine's own picture tools are off for this turn: no person's message started it, or today's image cap is
   * reached. A driver whose engine makes pictures under the person's sign-in turns that tool off. */
  noEngineImages?: true;
  /** A guest turn: no shell or command execution, no reads outside its folder. Sent only to drivers whose guestTurns is "confined". */
  guestConfined?: boolean;
  /** Work from the person's other place while it may not run commands here (server/bot-link/far-side.ts): no shell,
   * command execution or reads outside the working folders, at the level `approvalMode` says (writes in the working
   * folder only). Sent only to drivers whose guestTurns is "confined". */
  linkLimited?: true;
  /** Why this turn is confined, in the owner's words, for a refusal to end with. */
  confinedWhy?: string;
  images?: TurnImageInput[];
  /** Video clips for this user turn only, sent as they are; set only for a driver with `capabilities.nativeVideoBytes`. */
  videos?: TurnVideoInput[];
  model?: string;
  effort?: EffortLevel;
  variant?: string;
  resumeCursor?: unknown;
  sessionReset?: boolean;
  /** No later turn resumes this session (a room turn that sends the whole conversation each time), so a driver whose engine
   * can skip saving it does: the engine's own apps list every saved session as the person's history. */
  ephemeral?: boolean;
  /** Hold the startup ACK until prompt dispatch (Claude: first model activity); a retired transient setup failure or sign-in refusal may reject with TurnNotStartedError. */
  startupRecovery?: boolean;
  /** Given to a driver with `capabilities.engineAdmission`: awaited right before it starts an engine process ("process") or
   * adds this thread's session to the running one whose pid is `joining` ("session"); rejects with TurnNotStartedError when
   * the turn is stopped first. */
  engineAdmission?: (start: "process" | "session", joining?: number) => Promise<void>;
  /** The turn with the conversation replayed inline, sent once on a fresh session when the provider refuses resumeCursor before reading the prompt. */
  recoveryText?: string;
  /** Prior turns for transcript-replay providers (API-backed drivers). */
  transcript?: Array<{ id?: string; role: "user" | "assistant"; text: string }>;
  /** Canonical stored user message before clock and recall notes. */
  sourceMessage?: { id: string; role: "user"; text: string };
  /** Branch rewinds and newly applied compaction invalidate retained replay. */
  replayReset?: boolean;
  /** Bot persona (name/title/description) as a system prompt. */
  system?: string;
  systemStable?: string;
  systemVolatile?: string;
  /** The team roster as it appears in systemStable. It changes whenever a bot is added, renamed or removed, so a per-thread
   * process keys on systemStable without it and a warm one gets a changed roster as a note (prompt-split.ts). */
  systemRoster?: string;
  /** The message tags teammates, so digest-based delivery must not suppress the mentions note even when it is unchanged. */
  mentionTurn?: boolean;
  preloadBrowserTools?: boolean;
  /** Per-bot integrations the driver may hand to the agent as tools. */
  integrations?: {
    composio?: { command: string; args: string[]; env: Record<string, string> };
    /** The same bridge to a Team Cloud member's own apps, only in that member's own turns. */
    composioOwn?: { command: string; args: string[]; env: Record<string, string> };
    /** Stdio connection to a computer MCP server. `scope` is set only for the host desktop, so host-only approval rules never apply elsewhere. */
    localComputer?: {
      command: string;
      args: string[];
      env: Record<string, string>;
      platform?: "darwin" | "linux" | "win32";
      generation?: string;
      scope?: "local-computer";
    };
    hooks?: { url: string; token: string };
    agents?: { command: string; args: string[]; env: Record<string, string> };
    /** Physical Android phone tools over authorized USB debugging. */
    phone?: { command: string; args: string[]; env: Record<string, string> };
    browser?: { command: string; args: string[]; env: Record<string, string> };
    data?: { command: string; args: string[]; env: Record<string, string> };
    /** The Email tools' MCP proxy: the harness holds the passwords and the per-bot verdict. */
    email?: { command: string; args: string[]; env: Record<string, string> };
    /** The paired phone's app tools' MCP proxy: the harness holds the jobs and the per-bot verdict. */
    device?: { command: string; args: string[]; env: Record<string, string> };
    /** dweb daemon tools; `url` is the dweb HTTP base. */
    dweb?: { url: string };
    custom?: Record<string, McpServerSpec>;
    /** The `custom` servers this turn mounts through an MCP Apps observer; `extension`: advertise the
     * UI extension (false once the server refused it). A server not named here is mounted unchanged. */
    mcpApps?: Record<string, { extension: boolean }>;
    /** Characters of one tool result per `custom` server; 0 = never trim, a missing name = the app default. */
    customResultBudgets?: Record<string, number>;
  };
  cwd?: string;
  /** Engines with no working folder (the chat drivers): where an MCP result too big for the model is saved whole; a folder attach_file can deliver from. */
  toolResultFolder?: string;
  /** Also load the person's own CLI MCP setup (Claude Code user scope, claude.ai connectors). */
  mcpFromUserConfig?: boolean;
  /** Claude Code loads the person's own `~/.claude/skills` from this folder's `.claude/skills` (`--add-dir`). */
  userSkillsDir?: string;
  /** Harness-selected SKILL.md files available to this turn; a driver may stage their folders for native file access. */
  skillFiles?: readonly string[];
  /** The bot's own Claude Code settings: `.claude/settings.json` in its working folder, else in its own folder. A Claude
   * turn in any other folder takes their hooks, plugins, permission rules and env. */
  botSettingsFile?: string;
  /** Per-call ceiling (ms) for this turn's MCP tools; absent is the driver's default (10 min). */
  mcpCallTimeoutMs?: number;
  /** Times an API-model turn that answers after a failed tool call is sent back to re-run it (`loopGuard.correctiveRounds`); never after a denial. */
  toolErrorCorrectiveRounds?: number;
}

/** An MCP server this machine starts and talks to over stdio. */
export interface StdioMcpSpec {
  command: string;
  args: string[];
  env: Record<string, string>;
}

 export interface RemoteMcpSpec {
  type: "http" | "sse";
  url: string;
  headers: Record<string, string>;
}

export type McpServerSpec = StdioMcpSpec | RemoteMcpSpec;

export interface TurnStartResult {
  turnId: TurnId;
}

export interface ProviderAdapter {
  /** Driver-owned standing instructions included in prompt previews and
   * dispatches. Legacy direct callers may omit them; the driver adds them. */
  readonly systemPromptSuffix?: string;
  readonly provider: DriverKind;
  readonly capabilities: {
    sessionModelSwitch: "in-session" | "unsupported";
    agentsMcp?: boolean;
    computerMcp?: boolean;
    composioMcp?: boolean;
    /** The engine's tool search finds an MCP tool by the name its server gives it, dots and all (Claude Code's
     * `select:`), so the connected-app tools are offered as gmail.search_emails rather than gmail_search_emails. */
    mcpToolsFoundByName?: boolean;
    /** True when the driver can mount the first-party physical-phone MCP. */
    phoneMcp?: boolean;
    browserMcp?: boolean;
    dataMcp?: boolean;
    /** The driver can mount the Email tools MCP. */
    emailMcp?: boolean;
    /** The driver can mount the phone apps MCP. */
    deviceMcp?: boolean;
    /** The engine accepts images in the prompt (gates composer paste). */
    images?: boolean;
    nativeImageInput?: boolean;
    /** With `nativeImageInput`, sendTurn also takes `videos` as the clips themselves, up to this many bytes per turn; any other clip arrives, best effort, as frames only when the turn has image slots left and ffprobe and ffmpeg can sample it. */
    nativeVideoBytes?: number;
    /** Effort levels the driver can pass to its CLI, ascending; absent hides the control. */
    effortLevels?: readonly EffortLevel[];
    /** Isolated review may support effort even when the working session does not. */
    approvalReviewEffortLevels?: readonly EffortLevel[];
    /** The driver validates and applies model-specific variant IDs per session. */
    modelVariants?: boolean;
    queueing?: boolean;
    steerImages?: boolean;
    /** True only when local MCP calls can reach the human approval channel; full-auto/bypass instances must leave this false.
     * "full-access": the engine raises no approval requests, so only a bot at Full access may control this computer. */
    localComputerMcp?: boolean | "full-access";
    /** The driver mounts integrations.custom. */
    customMcp?: boolean;
    strictResume?: boolean;
    /** The engine compacts its own session as it nears its window and reports it (`context.compacted`), so OpenMausBot
     * leaves that session alone and folds only one its engine left uncompacted. */
    nativeCompaction?: boolean;
    /** sendTurn can register the harness's hook helper with the engine (integrations.hooks). */
    hooks?: boolean;
    guestTurns?: "confined";
    /** "meter": `contextTokens` / `contextWindow` are the engine's own report, shown on the context meter but never used to time compaction. */
    contextReading?: "meter";
    /** sendTurn calls `engineAdmission` itself before it starts an engine process or joins one. */
    engineAdmission?: boolean;
    /** The tool the model asks the person with: its question and choices become a card they answer with a tap. */
    askTool?: ToolIdentity;
  };
  sendTurn(input: SendTurnInput): Promise<TurnStartResult>;
  interruptTurn(threadId: ThreadId, turnId?: TurnId): Promise<void>;
  respondToRequest(
    threadId: ThreadId,
    requestId: string,
    decision: {
      behavior: "allow" | "deny" | "answer";
      message?: string;
      always?: boolean;
    },
  ): Promise<RequestOutcome>;
  steer?(threadId: ThreadId, text: string, images?: readonly TurnImageInput[]): Promise<SteerOutcome>;
  hasSession(threadId: ThreadId): boolean;
  /** The local process running this thread's engine, while there is one: a long tool call's own processes are under it. */
  enginePid?(threadId: ThreadId): number | undefined;
  stopAll(): Promise<void>;
  onEvent(listener: RuntimeEventListener): () => void;
  /** `ping` sends one tool-less forked request without touching the thread's session; `hold` keeps the live session open until
   * `until` (epoch ms; null releases) and says whether one exists. `compact` summarizes the conversation with the engine's own
   * compaction on a fork of its session (`session`: the one it must still be on), so the next turn starts small; on success the
   * thread's process is closed and `session` is the conversation's session from now on. */
  cacheKeepWarm?: {
    ping(threadId: ThreadId, options?: { signal?: AbortSignal }): Promise<CacheWarmPingResult>;
    hold(threadId: ThreadId, until: number | null): boolean;
    compact?(threadId: ThreadId, options: { instructions: string; session?: string; signal?: AbortSignal }): Promise<IdleCompactResult>;
  };
  /** The engine's own compaction of this thread's native session, in place, asked for by the person. `session` is the
   * resume cursor the host holds, `model` the selection the next turn would run on, and `selectionNow` the instance and model read again
   * when the engine is about to be asked. Only a kept engine process that is
   * still on that session takes it: otherwise `ok` is false and nothing was sent to the engine. `usage` is null when the
   * engine reports none for the compaction. */
  compactSession?(threadId: ThreadId, options: { botId?: string; session: string; model?: string | null; selectionNow?: () => { instanceId: string; model: string | null } | undefined; signal?: AbortSignal }): Promise<EngineCompactResult>;
  /** Starting a thread's engine before its next message, so that message finds it running. `start` launches the process
   * exactly as a turn with this input would and sends it nothing; it resolves true once the process is launched, and the
   * process closes by itself after `waitMs` (a driver default when absent) with no turn. The next sendTurn on the thread
   * takes that process when its launch would have been the same, it resumes the same engine session (or none, for a
   * process started without one), it has started up (`ready`) and it is not older than its wait by the wall clock (it
   * waited through a sleep); it is replaced otherwise. `held`: one is launching or waiting. `running`: the thread has a
   * process up of any kind (one waiting, or one a turn used and kept), so there is nothing to start. `drop` stops one that
   * no turn took; a taken one is the turn's own. */
  prestart?: {
    start(input: SendTurnInput, waitMs?: number): Promise<boolean>;
    held(threadId: ThreadId): boolean;
    running(threadId: ThreadId): boolean;
    ready(threadId: ThreadId): boolean;
    drop(threadId: ThreadId): void;
  };
  /** The engine's own count, by category, of what fills this thread's context window. null when the thread has no live
   * engine process to ask or the engine gave no answer; never an estimate. */
  contextBreakdown?(threadId: ThreadId, options?: { signal?: AbortSignal }): Promise<ContextBreakdown | null>;
}

 export type CacheWarmPingResult =
  | { ok: true; input: number; cacheRead: number; cacheWrite: number; output: number; costUsd: number | null; model: string | null }
  | { ok: false; reason: string; busy?: boolean; limit?: boolean };

/** A warm summary: the fork's `session` replaces `sessionBefore`; the tokens are the summary call's own. `busy`: a turn ran
 * meanwhile and nothing changed. */
export type IdleCompactResult =
  | { ok: true; session: string; sessionBefore: string; input: number; cacheRead: number; cacheWrite: number; output: number; costUsd: number | null; model: string | null }
  | { ok: false; reason: string; busy?: boolean; limit?: boolean };

export type EngineCompactResult =
  | { ok: true; usage: { input: number; output: number; cachedInput: number } | null; model: string | null }
  | { ok: false; reason: string };

export type SteerOutcome = "steered" | "refused" | "indeterminate";

 export interface ProviderSnapshot {
  /** Separate, explicitly authorized ChatGPT-plan billing (not Codex login). */
  chatgptPlan?: boolean;
  /** Ready only through OpenCode's free no-login models (no login, subscription or key of the person's own): a backup that
   * ranks last for a new bot's default and never counts as "an AI already works" in the welcome. */
  freeFallback?: boolean;
  authenticationUnavailableReason?: string;
  /** Signed in, by a sign-in or a key set on the server, to an account whose plan cannot run this engine here (Grok
   * Build on a Free account): `authenticationUnavailableReason` says so in English for clients that do not know this. */
  paidPlanRequired?: "login" | "api-key";
  state: "available" | "unavailable";
  reason?: string;
  /** `reason` as a code the desktop app translates; the English `reason` stays for everyone else. */
  reasonCode?: EngineCliReason;
  authenticated?: boolean;
  /** The CLI path runs another program: it answered --version as something other than this engine's own CLI. */
  notEngineCli?: true;
  /** The account runs Google's native Antigravity CLI, not the pinned (Classic) runtime. */
  nativeCli?: true;
  /** The account runs the Antigravity CLI the person installed on this machine themselves, not this app's copy. */
  ownCli?: true;
  /** Not ready because its runtime is being installed on this computer right now. */
  installing?: true;
  /** With `unavailable`: only because its runtime is not installed yet, which the card's install answers. */
  missing?: true;
  /** With `missing`: the person's own CLI found on this machine, too old to run. */
  oldCli?: { path: string; version: string };
  /** With `unavailable`: its status check could not finish (out of time, killed, no room to start it), which says nothing
   * about whether it is installed. Never a reason to show that no AI is connected. */
  busy?: true;
  /** With `available`: its program file is there but its status check could not finish yet; it is checked again. */
  unverified?: true;
  /** Display identity from the provider CLI, never credentials; `method` is a personal login, an API key, or a sign-in
   * token set in the engine's environment (CLAUDE_CODE_OAUTH_TOKEN). `plan`: the subscription's name as the CLI reports
   * it ("max", "pro"). `signInEndsAt`: when the CLI says the stored login ends for good (ISO 8601), if known. */
  account?: { email?: string; organization?: string; method?: "login" | "api-key" | "token"; plan?: string; signInEndsAt?: string };
  version?: string | null;
  update?: {
    title: string;
    message: string;
    /** Absent when there is nothing to run here, e.g. My Cloud's engines update with the Cloud. */
    command?: string;
    /** False when the app installer cannot supply this version; offer the terminal command instead. */
    serverInstall?: false;
  };
  billing?: "metered" | "subscription";
  warning?: {
    title: string;
    message: string;
  };
  /** Set with `unavailable` on a server recognised as Ollama: what stops it, for the app to say in its own words. */
  ollama?: OllamaProblem;
}

           export interface EngineInstall {
  /** Added by the registry: commands run on this server, not its web client. */
  platform?: "darwin" | "win32" | "linux";
  command?: Partial<Record<"darwin" | "win32" | "linux", string>>;
  /** Docs or download page. The only route for GUI-installed engines. */
  docsUrl?: string;
  /** Interactive sign-in run after installing, when install isn't enough. */
  signInCommand?: string;
  /** `command` needs npm on PATH, so the UI can say so when Node is absent. */
  needsNode?: boolean;
  /** The vendor's npm package, for an engine whose `command` is its own installer script: Settings installs it on the
   * server when npm is there, while a terminal keeps the vendor's command. */
  npmPackage?: string;
  /** The app downloads and verifies a provider runtime itself. `downloadBytes` is a number for every client; with
   * `sizeUnknown` it is not the size of what will be downloaded, and a client shows no size. */
  managed?: {
    label: string;
    downloadBytes: number;
    sizeUnknown?: true;
  };
  settings?: "connections";
  /** The vendor's own build, pinned here, that the app can download, verify and install without Node.js. */
  standalone?: StandaloneRelease;
  /** Settings can install this on the server as its own user into an app-owned dir: the vendor's standalone build when one
   * exists for this platform, otherwise this npm package. Set by the registry, never by a client. */
  server?: { package?: string; standalone?: { version: string; downloadBytes: number } };
  /** Set by the registry: the CLI runs the copy the app installed, which the person's terminal does not reach. */
  appCopy?: boolean;
}

/** What a client may see of an install descriptor: the standalone pins (URLs, hashes) stay on the server. */
export function clientInstall(install: EngineInstall | undefined): EngineInstall | undefined {
  if (!install) return undefined;
  const { standalone: _pins, ...shown } = install;
  return shown;
}

/** `${platform}-${arch}`, with `-musl` on a Linux without glibc. */
export type StandalonePlatform =
  | "darwin-arm64" | "darwin-x64"
  | "linux-x64" | "linux-arm64" | "linux-x64-musl" | "linux-arm64-musl"
  | "win32-x64" | "win32-arm64";

export interface StandaloneAsset {
  /** HTTPS, on one of the release's hosts. */
  url: string;
  sha256: string;
  archive: "zip" | "tar.gz" | "raw";
  /** The executable's `/`-separated path inside the archive; a raw download is saved under this name. */
  executable: string;
  /** SHA-256 of the executable itself, checked after unpacking, before reusing a copy and at every start. */
  executableSha256: string;
  /** About how big the download is; a download over twice this is stopped. */
  approxBytes: number;
}

/** One vendor release, written in code and never taken from a request. */
export interface StandaloneRelease {
  /** The AI's display name, for messages. */
  name: string;
  /** Its folder under tools/standalone. */
  engine: string;
  version: string;
  /** Every request, redirects included, must be HTTPS to one of these hosts. */
  hosts: readonly string[];
  /** macOS: the Apple Developer Team ID whose certificate must sign the executable. */
  macTeamId?: string;
  /** Environment for the app's own copy only, such as turning off the vendor's self-updater. */
  runEnv?: Readonly<Record<string, string>>;
  assets: Partial<Record<StandalonePlatform, StandaloneAsset>>;
  /** The program is a launcher that runs the rest of its folder (Cursor's runs a node and scripts beside it), so bin/
   * holds a link to it rather than a copy. POSIX only. */
  launcher?: true;
  /** Program SHA-256s of earlier pinned versions, per platform: a copy of one of those stays usable after the pin moves
   * on, until it is updated. Nothing in the data folder can add to this list. */
  previousPrograms?: Partial<Record<StandalonePlatform, readonly string[]>>;
}

export interface ProviderAuthenticationStart {
  phase: "waiting" | "succeeded";
  flowId: string | null;
  authorizationUrl: string | null;
  expiresAt: string | null;
  /** A short-lived code to enter only at the provider's authorization URL. */
  userCode?: string;
  /** `pasted-code`: the page the link leads to ends on a code (or an address holding it) that the person pastes back, and
   * not on a redirect to this computer. */
  kind?: "pasted-code";
}

export interface ProviderAuthenticationStatus extends Omit<ProviderAuthenticationStart, "phase"> {
  /** `verifying`: the person's part is done and the provider is finishing the sign-in. */
  phase: "waiting" | "verifying" | "succeeded" | "failed" | "expired" | "cancelled";
  /** Safe, actionable copy; never unfiltered CLI output or credentials. */
  message?: string;
  /** The sign-in command's own words so far, for a Details view: control characters removed, never anything the person
   * typed or pasted. */
  output?: string[];
  /** Why it ended, as a fixed code (shared/sign-in-outcome.ts), where the engine's sign-in knows; `interrupted` for a
   * sign-in the server's stop or restart cut short. Absent on `waiting`, `verifying` and `succeeded`. */
  reason?: SignInOutcome;
}

    export interface ModelCatalog {
  default: string;
  options: Array<{
    id: string;
    label: string;
    custom?: boolean;
    loaded?: boolean;
    provider?: string;
    contextWindow?: number;
    /** Discovery hints; the native session revalidates these before each turn. */
    variants?: ModelVariantOption[];
    /** Effort levels this model accepts when narrower/wider than the engine default. */
    effortLevels?: readonly EffortLevel[];
    /** The organization of the signed-in account turned this model off: the engine would answer with another. */
    orgBlocked?: true;
    /** The installed CLI is too old for this model: the version it needs. */
    needsCliUpdate?: string;
    local?: LocalModelFacts;
  }>;
}

/** Why an engine's model list could not be read: it refused the sign-in, it took too long, or anything else. */
export type ModelListProblem = "signedOut" | "timedOut" | "failed";

/** "gpt-5.4-mini" → "Gpt 5.4 Mini", splitting on the caller's word breaks. */
export function titleCaseModelId(id: string, wordBreaks: RegExp): string {
  return id
    .split(wordBreaks)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

 export function qualifiedModelLabel(
  id: string,
  qualifier: string | null | undefined,
  options: {
    redundantWhen?: (id: string, qualifier: string) => boolean;
    decorate?: (qualifier: string) => string;
  } = {},
): string {
  const { redundantWhen = () => false, decorate = (facet) => ` — ${facet}` } = options;
  if (!qualifier || redundantWhen(id, qualifier)) return id;
  return `${id}${decorate(qualifier)}`;
}

export interface DriverCreateInput<Config> {
  instanceId: InstanceId;
  displayName: string | undefined;
  environment: Record<string, string>;
  enabled: boolean;
  config: Config;
}

export interface TextGenerationUsage {
  model: string;
  input?: number;
  output?: number;
  cachedInput?: number;
  costUsd?: number;
}

export interface TextGenerationOptions {
  signal?: AbortSignal;
  /** Optional conversation thread identifier for one-shot calls tied to a thread (e.g. compaction summaries). */
  threadId?: string;
  onUsage?: (usage: TextGenerationUsage) => void;
  /** One of this instance's models instead of the driver's quick-call choice: the helper model setting, and the setup
   * card's quick model (side-jobs.ts). */
  model?: string;
  /** A one-shot call can reject the resolved model before sending the prompt. */
  checkModel?: (model: string) => void;
  /** How long the caller will wait; drivers with their own process timer use it instead of their default. */
  timeoutMs?: number;
  /** Output token budget, including reasoning where the provider counts it. */
  maxOutputTokens?: number;
  /** Return final answer text only. Empty final content is allowed. */
  finalTextOnly?: boolean;
  /** For a bot's own engine whose driver picks a small model of its own. */
  fallback?: SmallModelFallback;
}

export interface SmallModelFallback {
  /** The bot's own model on this instance: used instead of a small model the sign-in cannot use, and once more when the provider refuses the small one. */
  model?: string;
  /** Small models this instance refused before: never picked. */
  refused: ReadonlySet<string>;
  onRefused: (model: string) => void;
}

export interface NativeCheckpointHistory {
  fingerprint: string;
  entries: Array<{ id: string; role: "assistant"; sourceKind: "assistant" | "receipt"; text: string }>;
}

export interface CheckpointGenerationOptions {
  model?: string;
  effort?: EffortLevel;
  variant?: string;
  signal: AbortSignal;
  maxTokens: number;
  /** A null first-token deadline allows slow local prefill until Stop. */
  prefillTimeoutMs: number | null;
  idleTimeoutMs: number;
  continuation?: { partial: string; instruction: string };
  /** In-memory branch identity for a local compatible endpoint's optional, separately validated prefix optimization. */
  cachedContext?: { threadId: string; botId: string; window: number; transcript: NonNullable<SendTurnInput["transcript"]> };

  /** A complete checkpoint document, not an append-only continuation; opt in only for the compaction helper. */
  structuredJson?: boolean;
  onProgress?: (progress: { textDelta?: string; reasoningDelta?: string }) => void;
  onUsage?: (usage: TextGenerationUsage) => void;
}

export interface CheckpointGenerationResult {
  text: string;
  stopReason: "stop" | "length";
  outputTokens?: number;
}

export interface PermissionReviewOptions {
  model: string;
  maxTokens?: number;
  effort?: EffortLevel;
  variant?: string;
  signal?: AbortSignal;
  onUsage?: (usage: TextGenerationUsage) => void;
}

export const PERMISSION_REVIEW_MAX_TOKENS = 10_000;
export const PERMISSION_REVIEW_MIN_TOKENS = 2_048;

export class PermissionReviewOutputLimitError extends Error {
  readonly maxTokens: number;

  constructor(maxTokens: number) {
    super("Permission review exceeded its output limit.");
    this.maxTokens = maxTokens;
    this.name = "PermissionReviewOutputLimitError";
  }
}
export const PERMISSION_REVIEW_IDLE_TIMEOUT_MS = 5 * 60_000;
export const PERMISSION_REVIEW_SYSTEM_PROMPT = APPROVAL_REVIEW_RUBRIC;

/** Qualified current native occupancy; removable material is a conservative estimate. */
export interface NativeContextEvidence { tokens: number; window?: number; baselineTokens?: number; reducibleTokens: number; revision: string }

export interface ProviderInstance {
  readonly instanceId: InstanceId;
  readonly driverKind: DriverKind;
  readonly displayName: string | undefined;
  readonly enabled: boolean;
  readonly models: ModelCatalog;
  /** An unmanaged OpenRouter connection, where upkeep can name a model from this account's catalog. */
  readonly openRouter?: true;
  /** True while the catalog is the driver's fixed list or a failed read's leftover, not a list the engine gave. */
  readonly modelsUnconfirmed?: boolean;
  /** Set with modelsUnconfirmed when the engine's last read of its list failed: why, for the picker to say. */
  readonly modelsUnreadable?: ModelListProblem;
  /** False while the sign-in can refuse a model its catalog lists (Codex on a ChatGPT account): a short message and background text then stay on the bot's own model. */
  readonly quickModelsUsable?: () => boolean;
  /** Refresh a live catalog without recreating the provider instance. */
  readonly refreshModels?: () => Promise<void>;
  readonly startupModelRefresh?: Promise<void>;
  /** Optional first-party runtime installation and account setup. */
  readonly installRuntime?: () => Promise<void>;
  readonly startAuthentication?: () => Promise<ProviderAuthenticationStart>;
  /** Named when the calls an instance offers do not tell its sign-in apart; `callback-url` is a link plus a redirect URL pasted back. */
  readonly authenticationMethod?: "browser-pkce" | "browser" | "callback-url";
  readonly getAuthentication?: (flowId: string) => Promise<ProviderAuthenticationStatus>;
  readonly completeAuthentication?: (flowId: string, callbackUrl: string) => Promise<void>;
  readonly cancelAuthentication?: () => Promise<void>;
  /** Opens this computer's own terminal running the engine's sign-in command, for a person at this computer; the sign-in
   * happens there and in their browser, and nothing of it reaches this server. */
  readonly openSignInTerminal?: () => Promise<void>;
  /** Whether the engine's CLI is signed in now, by its cheapest read: what a page polls while a terminal sign-in runs. */
  readonly readTerminalSignIn?: () => Promise<boolean>;
  /** Remove the provider CLI's stored sign-in on this server; never touches another instance's home. */
  readonly signOut?: () => Promise<void>;
  /** Drops what was last learned about this instance's sign-in, so the next read asks the engine again. */
  readonly forgetAuthentication?: () => void;
  readonly adapter: ProviderAdapter;
  snapshot(): Promise<ProviderSnapshot>;
  generateCheckpoint?(prompt: string, options: CheckpointGenerationOptions): Promise<CheckpointGenerationResult>;
  /** Some drivers can only isolate specific model routes; an unsupported model keeps bounded replay. */
  checkpointModelSupported?(model: string): boolean;
  readNativeContextEvidence?(session: string, sourceModel: string): NativeContextEvidence | null;
  readNativeCheckpointHistory?(session: string, sourceModel: string, botId: string, signal: AbortSignal): NativeCheckpointHistory;
  generateText?(prompt: string, options?: TextGenerationOptions): Promise<string>;
  generateMemoryText?(prompt: string, options?: TextGenerationOptions): Promise<string>;
  /** Reasoning variants known to this driver, advertised by the endpoint, or configured for this model. */
  approvalReviewReasoningVariants?(model: string): readonly ModelVariantOption[];
  reviewPermission?(prompt: string, options: PermissionReviewOptions): Promise<string>;
  dispose(): Promise<void>;
}

/** How an engine is presented in the picker rail.
 *  `subscription` — first-party cloud catalog; Custom is extra.
 *  `custom` — no subscription catalog; Custom is the product.
 *  `api` — a cloud model catalog billed through an API key. */
export type EngineAccess = "subscription" | "custom" | "api";

export interface ProviderDriver<Config = unknown> {
  readonly driverKind: DriverKind;
  readonly metadata: {
    displayName: string;
    supportsMultipleInstances?: boolean;
    access?: EngineAccess;
    /** Set when the app's sign-in uses a subscription on this account (Google, ChatGPT, Claude): bots may say no API key is needed. */
    signInAccount?: string;
    /** What the engine's own CLI answers to `--version`; another answer means the CLI path runs another program. */
    cliVersion?: RegExp;
  };
  readonly install?: EngineInstall;
  /** Decode the opaque config envelope; throw on invalid (→ shadow). */
  decodeConfig(raw: unknown): Config;
  defaultConfig(): Config;
  readonly models: ModelCatalog;
  create(input: DriverCreateInput<Config>): Promise<ProviderInstance>;
}

export type AnyProviderDriver = ProviderDriver<any>;

let eventCounter = 0;
export const newEventId = () => `ev-${Date.now().toString(36)}-${(eventCounter++).toString(36)}`;
export const newId = () => crypto.randomUUID();
