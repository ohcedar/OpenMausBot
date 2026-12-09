import { ColdCheckpointRequired, localCacheEndpoint } from "./cached-checkpoint.ts";
import { type WireHistory, transcriptContinuation, selectedTranscript, WIRE_HISTORY_MAX_BYTES, WIRE_HISTORY_MAX_MESSAGES, WIRE_HISTORY_MAX_THREADS } from "./openai-chat-support.ts";
import { createChatCompletion } from "./openai-chat-completion.ts";
import { ChatContextLimitError, type RuntimeOptions, type OpenAIChatMessage, type Completion, type Usage } from "./openai-chat-support.ts";
export type { OpenAIChatMessage, Completion } from "./openai-chat-support.ts";
import { RuntimeNoticeError, runtimeErrorText } from "./runtime-notice-error.ts";
import { createChatReplay, keepRecent, type DeliveredUserMessage } from "./openai-chat-replay.ts";
import type { CheckpointGenerationOptions, CheckpointGenerationResult, ProviderInstance, RuntimeEvent, RuntimeEventListener, SendTurnInput, TextGenerationOptions } from "../contracts.ts";
import { newEventId, newId, PermissionReviewOutputLimitError, PERMISSION_REVIEW_MAX_TOKENS, PERMISSION_REVIEW_IDLE_TIMEOUT_MS, PERMISSION_REVIEW_SYSTEM_PROMPT } from "../contracts.ts";
import { CustomHeaderError, customHeaderSecrets, maskCustomSecrets, scrubErrorSecrets, type RuntimeHeaderContext } from "./openai-compat-headers.ts";
import { ASK_USER_TOOL, ASK_USER_TOOL_DEFINITION, askQuestionSummary, parseAskQuestions, questionChoices } from "../../shared/ask-question.ts";
import { allowsTool, parseToolScope } from "../../shared/tool-scope.ts";
import { redactSecretsInText } from "../redact.ts";
import { toolDetailPreview } from "../tool-summary.ts";
import { ChatToolSessionError, FIRST_TURN_START_GRACE_MS, UnlistedToolError, chatToolNotices, joinLateChatTools, mountChatTools, refitChatTools, toolLimitNotices, withHostFileTools, type ChatToolDefinition, type ChatToolSession, type ChatToolResult } from "./chat-mcp-tools.ts";
import { conversationServerRank } from "../tool-usage.ts";
import { modelContextWindow } from "../model-context-window.ts";
import { noteToolBudget } from "../tool-budgets.ts";
import { chatToolLimitFor, chatToolLimitKey } from "../tool-count-limit.ts";
import { assertImageTransport, chatImageBudget, chatToolImages, chatUserContent, type ChatContentPart } from "./chat-images.ts";
import { promptHalves, volatileContextNote, withContextNote } from "./prompt-split.ts";
import { createChatToolApproval, refusal } from "./chat-tool-approval.ts";
import { ChatProtocolError, CUT_REPLY_NOTE, cutReplyContinues, cutReplyWillContinue, object, redactAskQuestions, replayableToolCalls, toolArguments, type ChatToolCall } from "./openai-chat-protocol.ts";
import { ContinuedReply, MaskedDeltas, maskSecretHalves } from "./cut-reply-text.ts";
import { CORRECTIVE_ROUND, NUDGE_ANNOUNCED_ACTION, TEXT_ONLY_ATTACHMENT_NOTE, TEXT_ONLY_SCREENSHOT_NOTE, UNREADABLE_CALL } from "./openai-chat-prompts.ts";
import { refusedToolCallFailure, RejectedToolCallError, StreamTruncatedError, UnsupportedChatToolsError, UnsupportedReasoningReplayError } from "./openai-chat-refusals.ts";
import { ChatRepeatGuard } from "./chat-repeat-guard.ts";
import { TextCallHoldback, textToolCalls } from "./chat-text-tool-calls.ts";
import { createModelRoutes, isOpenAIAddress, ModelRouteRefused, noRouteLeft, type ModelRoute, type ResponseItem } from "./openai-responses.ts";
import { appendNative } from "./native.ts";
import { classifyError, computeBackoff, interruptibleDelay, RETRY_MAX_ATTEMPTS } from "./retry.ts";
import { plainFailure } from "./engine-errors.ts";
import { noticeFailure } from "../chat-notices.ts";
import { toolFailureMessage } from "./tool-failure.ts";
import { RequestTooLargeError, resendsAllowed, sizeChange, smallerResend } from "./chat-size-limit.ts";
import { requestTooLargeMessage } from "../../shared/request-too-large.ts";
import { toolSchemaProfileFor } from "../tool-schema-profile.ts";
import { classifyContinuable, writeTurnHandoff } from "../turn-continuation.ts";
import { KEY_REJECTED_REASON, keyRejected } from "../key-rejections.ts";
import { createContextRoom } from "./chat-context-room.ts"; import { localServerTurn } from "./local-server-queue.ts";
import { announcesAction } from "./chat-announcement.ts"; import { shellOff } from "./shell-off.ts"; import { liveMaxTurnToolCalls } from "../config-switches-live.ts";
function finalResponseText(output: ResponseItem[]): string {
  return output.filter(({ type, role, phase }) => type === "message" && role === "assistant" && (phase == null || phase === "final_answer"))
    .map(({ content }) => Array.isArray(content) ? content.map((part) => part?.type === "output_text" && typeof part.text === "string" ? part.text : "").join("") : "")
    .filter(Boolean).join("\n\n");
}

const MAX_ANNOUNCEMENT_NUDGES = 3;
const asError = (value: unknown): Error => value instanceof Error ? value : new Error(String(value));
const LOCAL_CORRECTIVE_ROUNDS = 2;

export function createOpenAIChatRuntime<Config>(options: RuntimeOptions<Config>): ProviderInstance {
  const { input } = options;
  const listeners = new Set<RuntimeEventListener>();
  const active = new Map<string, {
    abort: AbortController;
    turnId: string;
    done: Promise<void>;
    approval: ReturnType<typeof createChatToolApproval>;
    /** Mid-turn input parked by adapter.steer, spliced in at the next round, never mid-tool-batch. */
    asides: string[];
    /** Set once the turn stops taking rounds: a later steer goes to the next turn instead. */
    ending: boolean;
  }>();
  const reasoningReplayRejected = new Set<string>();
  const routes = createModelRoutes(options.apiUrl);
  /** Beside the messages, not on them, so encrypted reasoning never reaches a Chat Completions body, a log or a handoff. */
  const responseOutputs = new WeakMap<OpenAIChatMessage, ResponseItem[]>();
  const assistantReply = (model: string, completion: Completion, content: string | null, toolCalls?: ChatToolCall[]): OpenAIChatMessage => {
    const reply: OpenAIChatMessage = { role: "assistant", content,
      ...(completion.protocolReasoning && !reasoningReplayRejected.has(model) ? { [options.reasoningReplayField ?? "reasoning_content"]: completion.protocolReasoning } : {}),
      ...(completion.protocolReasoningDetails.length ? { reasoning_details: completion.protocolReasoningDetails } : {}),
      ...(toolCalls ? { tool_calls: toolCalls } : {}) };
    if (completion.responseOutput?.length) responseOutputs.set(reply, completion.responseOutput);
    return reply;
  };
  const conversations = createChatReplay();
  const wireHistory = new Map<string, WireHistory>();
  /** Per bot (or conversation): the MCP servers its last turn listed tools from, in pinned order for prefix-cache stability. */
  const listedServers = new Map<string, string[]>();
  /** The window a local server refused an oversized request with (llama.cpp's n_ctx), for compaction to time folds by. */
  const refusedWindows = new Map<string, number>();
  const windowOf = (model: string) => refusedWindows.get(model) ?? options.models().options.find((entry) => entry.id === model)?.contextWindow;
  /** Not cleared on `sessionReset`: with no cursor the harness sends it on nearly every turn. */
  const sessionGrants = new Map<string, Set<string>>();

  const emit = (event: RuntimeEvent) => {
    for (const listener of Array.from(listeners)) listener(event);
  };
  const base = (threadId: string, turnId: string) => ({
    eventId: newEventId(),
    provider: options.driverKind,
    threadId,
    turnId,
    createdAt: new Date().toISOString(),
  });

  const completeRaw = createChatCompletion(options, { replay: (message) => responseOutputs.get(message), summaries: model => routes.summaries(model) });
  const completeOn = (route: ModelRoute, messages: OpenAIChatMessage[], model: string, stream: boolean,
    signal?: AbortSignal, onDelta?: (delta: string, kind: "assistant_text" | "reasoning_text") => void,
    tools: ChatToolDefinition[] = [], variant?: string, threadId?: string,
    extras: Pick<TextGenerationOptions, "onUsage" | "maxOutputTokens"> & { headerContext?: RuntimeHeaderContext; checkpoint?: CheckpointGenerationOptions; onProtocolOutput?: () => void; observeChatBody?: (body: Record<string, unknown> | undefined) => void; cachedBody?: Record<string, unknown>; cacheWindow?: number } = {}) =>
    (async () => {
      const release = options.localModel ? await localServerTurn(options.apiUrl, signal, options.localConcurrency) : undefined;
      try { return await completeRaw(route, messages, model, stream, signal, onDelta, tools, extras.onUsage, extras.checkpoint, extras.onProtocolOutput, variant, threadId, extras); }
      finally { release?.(); }
    })();

  const complete = async (
    messages: OpenAIChatMessage[],
    model: string,
    stream: boolean,
    signal?: AbortSignal,
    onDelta?: (delta: string, kind: "assistant_text" | "reasoning_text") => void,
    tools: ChatToolDefinition[] = [],
    variant?: string, threadId?: string, extras: { headerContext?: RuntimeHeaderContext; checkpoint?: CheckpointGenerationOptions; onUsage?: TextGenerationOptions["onUsage"]; onProtocolOutput?: () => void; observeChatBody?: (body: Record<string, unknown> | undefined) => void } = {},
  ): Promise<Completion> => {
    for (;;) {
      const attemptedRoute = routes.routeFor(model, tools.length > 0); let replied = false;
      try {
        return await completeOn(attemptedRoute, messages, model, stream, signal, onDelta && ((text, kind) => {
          replied = true;
          onDelta(text, kind);
        }), tools, variant, threadId, { ...extras, onProtocolOutput: () => { replied = true; extras.onProtocolOutput?.(); } });
      } catch (error) {
        if (!(error instanceof ModelRouteRefused) || replied || signal?.aborted) throw error;
        if (routes.routeFor(model, tools.length > 0) === attemptedRoute && !routes.advance(model, error.refusal)) throw new ChatProtocolError(noRouteLeft(error.message));
        console.warn(`${options.driverKind}: ${model} answered ${error.refusal}; now on ${routes.routeFor(model, true)}`);
      }
    }
  };

  const seesImages = (turn: SendTurnInput) =>
    options.imageInput?.(turn.model || options.models().default) ?? true;
  const systemFor = (turn: SendTurnInput) => {
    const halves = promptHalves(turn);
    const system = halves.stable ?? turn.system ?? "";
    return system;
  };
  const policyFor = (turn: SendTurnInput) => JSON.stringify([
    turn.toolScope, turn.guestConfined, turn.confinedWhy,
    turn.cwd, turn.effort, turn.variant,
  ]);
  /** Thread ids may coincide across bots, so what one bot sent is never replayed to another. */
  const conversationKey = (turn: SendTurnInput) => JSON.stringify([turn.threadId, turn.botId ?? null]);
  const messagesFor = (turn: SendTurnInput, model: string, catalogFingerprint: string, fallback = false): { messages: OpenAIChatMessage[]; record: DeliveredUserMessage; reused: boolean } => {
    const halves = promptHalves(turn);
    const transcript = turn.transcript ?? [];
    const key = conversationKey(turn), previous = wireHistory.get(key);
    const appended = previous ? transcriptContinuation(turn.transcript, previous) : null;
    const reuse = !fallback && !turn.replayReset && halves.stable !== null && previous && appended !== null
      && previous.model === model && previous.system === systemFor(turn) && previous.policy === policyFor(turn) && previous.catalogFingerprint === catalogFingerprint;
    if (!reuse) wireHistory.delete(key);
    const replay = conversations.replay(conversationKey(turn), transcript, model, JSON.stringify([systemFor(turn), policyFor(turn), catalogFingerprint]), turn.replayReset, fallback);
    const volatile = halves.volatile.trim();
    const note = halves.stable === null || (!turn.mentionTurn && (reuse ? previous.volatile.trim() : replay.volatile) === volatile) ? ""
      : volatileContextNote(volatile, Boolean(reuse ? previous.volatile.trim() : replay.volatile));
    const textOnly = (text: string) => !options.computerUse || seesImages(turn) || !(turn.images?.length || turn.videos?.length) ? text
      : `${text}\n\n${TEXT_ONLY_ATTACHMENT_NOTE}`;
    const userTurn = note ? { ...turn, text: withContextNote(note, turn.text) } : turn;
    const content = options.computerUse && seesImages(turn) ? chatUserContent(userTurn) : textOnly(userTurn.text);
    const kept = turn.recalled ? turn.text.replace(`${turn.recalled}\n\n`, "") : turn.text;
    const record = replay.record({ ...(turn.sourceMessage?.id ? { id: turn.sourceMessage.id } : {}), text: kept, sent: textOnly(userTurn.text), fallbackSent: textOnly(withContextNote(volatileContextNote(halves.volatile, Boolean(replay.volatile)), kept)), ...(note ? { volatile } : {}) });
    const system = systemFor(turn);
    if (reuse) return { messages: [...previous.messages, ...appended.map(entry => ({ role: entry.role, content: entry.text })), { role: "user", content }], record, reused: true };
    return { messages: [...(system ? [{ role: "system" as const, content: system }] : []), ...replay.history, { role: "user", content }], record, reused: replay.reused };
  };

  const sendTurn = async (turn: SendTurnInput) => {
    if (!options.apiKey) throw new Error(options.missingKeyError);
    if (active.has(turn.threadId)) throw new Error("a turn is already running on this thread");
    if (options.computerUse && (turn.integrations?.localComputer || turn.integrations?.browser)) assertImageTransport(options.apiUrl);
    const turnId = newId();
    const abort = new AbortController();
    let messages: OpenAIChatMessage[] = [];
    let lastChatBody: Record<string, unknown> | undefined;
    let request: OpenAIChatMessage | undefined;
    let record: DeliveredUserMessage | undefined;
    const replies: string[] = [];
    const serversKey = turn.botId ?? turn.threadId;
    let retainImages = chatImageBudget();
    let responseOutput = false, replayInvalidated = false, reused = false, contextRebuilt = false;
    let model = turn.model || options.models().default;
    const maskable = (value: unknown): value is string => typeof value === "string" && value.length >= 8; // a short placeholder key ("1") would redact every match
    const headerContext: RuntimeHeaderContext = { threadId: turn.threadId, botId: turn.botId, turnId, providerInstanceId: input.instanceId };
    const secrets = [...[options.apiKey].filter(maskable), ...customHeaderSecrets(options.customHeaders, headerContext)];
    for (const integration of Object.values(turn.integrations ?? {})) {
      const entries = object(integration);
      const specs = entries && "command" in entries ? [entries] : Object.values(entries ?? {}).map(object);
      for (const spec of specs) {
        for (const [key, value] of Object.entries(object(spec?.env) ?? {})) {
          if (/key|token|password|secret|authorization/i.test(key) && maskable(value)) secrets.push(value);
        }
      }
    }
    const safeText = (text: string) => redactSecretsInText(maskCustomSecrets(text, secrets));
    const maskSecrets = (text: string, flush: boolean) => maskSecretHalves(text, secrets, safeText, flush);
    const preview = (value: unknown) => toolDetailPreview(JSON.parse(JSON.stringify(value, (_key, part) =>
      typeof part === "string" ? safeText(part) : part)));
    const native = (dir: "out" | "in", msg: unknown) => appendNative(turn.threadId, {
      dir, source: options.nativeLog.source,
      msg: JSON.parse(JSON.stringify(msg, (_key, part) => typeof part === "string" ? safeText(part) : part)),
    });
    const grantsKey = conversationKey(turn);
    const granted = sessionGrants.get(grantsKey) ?? new Set<string>();
    keepRecent(sessionGrants, grantsKey, granted);
    const approval = createChatToolApproval({
      signal: abort.signal,
      granted: shellOff(turn) ? undefined : granted,
      open: (ask) => emit({
        ...base(turn.threadId, turnId), type: "request.opened", requestType: "permission",
        requestId: ask.id, tool: ask.tool, summary: ask.summary, allowSession: ask.grant !== undefined,
      }),
      resolved: (ask, allowed, source) => emit({
        ...base(turn.threadId, turnId), type: "request.resolved", requestId: ask.id,
        behavior: allowed ? "allow" : "deny", source,
      }),
      openQuestion: (ask, questions) => {
        const choices = questionChoices(questions);
        emit({
          ...base(turn.threadId, turnId), type: "request.opened", requestType: "question",
          requestId: ask.id, tool: ask.tool, summary: ask.summary,
          questions, ...(choices ? { choices } : {}),
        });
      },
      resolvedQuestion: (ask, answered, source) => emit({
        ...base(turn.threadId, turnId), type: "request.resolved", requestId: ask.id,
        behavior: answered ? "answer" : "deny", source,
      }),
    });
    let resolveDone!: () => void;
    const done = new Promise<void>((resolve) => { resolveDone = resolve; });
    const turnEntry = { abort, turnId, done, approval, asides: [] as string[], ending: false };
    active.set(turn.threadId, turnEntry);
    emit({ ...base(turn.threadId, turnId), type: "turn.started" });

    void (async () => {
      let tools: ChatToolSession | undefined;
      const usage: Usage = { input: 0, output: 0 };
      let hasUsage = false;
      let ok = false;
      let stopReason: string | null = null;
      let failure: string | undefined;
      let failureText: ReturnType<typeof runtimeErrorText>;
      let toolFailed = false, repliedBeforeFailure = false, refusedAfterReply = false, unrefused = 0, completedToolError = false;
      let correctiveRounds = 0;
      const cutReplies = { count: 0 };
      const answer = new ContinuedReply((text) => { replies.push(text); emit({ ...base(turn.threadId, turnId), type: "item.completed", itemType: "assistant_text", text }); });
      let carried = "", carriedReasoning = "";
      const denials: string[] = [], failedCalls: string[] = [];
      const seenCalls = new Set<string>(), maxToolCalls = liveMaxTurnToolCalls(); // config.json maxTurnToolCalls, read once a turn
      let nudges = 0;
      let unread: string[] = [];
      const deliveredAsides: string[] = [];
      let callsAtNudge = -1;
      const repeats = options.localModel ? new ChatRepeatGuard() : undefined;
      let unreadable = false, askedAgain = false;
      try {
        const preparation = options.prepareTurn?.(turn, abort.signal);
        if (preparation) { await preparation; model = turn.model || options.models().default; }
        abort.signal.throwIfAborted();
        if (options.computerUse && turn.images?.length && seesImages(turn)) assertImageTransport(options.apiUrl);
        emit({ ...base(turn.threadId, turnId), type: "session.started", sessionId: null, model });
        const parsed = parseToolScope(turn.toolScope);
        if (!parsed.ok) throw new Error(parsed.error);
        const scope = parsed.scope;
        const toolsOff = options.tools === false || options.toolUse?.(model) === false;
        // The tool list leads the prompt: a server joining mid-turn makes a local hybrid model (Qwen3.6) read all of it again,
        // minutes per step, so a local model waits for every server and others wait for the ones this bot used last turn
        // (on its first turn, for whatever starts within a short grace).
        const pinnedServers = listedServers.get(serversKey);
        tools = await mountChatTools(toolsOff ? undefined : withHostFileTools(turn.integrations), abort.signal, options.computerUse, scope, turn.mcpCallTimeoutMs,
          toolSchemaProfileFor({ url: options.apiUrl, model }), turn.cwd ?? turn.toolResultFolder, safeText, chatToolLimitFor(options.apiUrl, model), { background: !options.localModel, waitFor: pinnedServers ? new Set(pinnedServers) : undefined, graceMs: pinnedServers ? undefined : FIRST_TURN_START_GRACE_MS, pinned: pinnedServers, conversation: turn.threadId, contextWindow: windowOf(model) ?? modelContextWindow(model), rank: conversationServerRank(turn.botId, turn.threadId), notice: ({ message, text }) => emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message: safeText(message), text }) });
        noteToolBudget(turn.botId, tools.budget);
        for (const message of chatToolNotices(tools)) emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message: safeText(message) });
        let reportedSkipped = tools.skipped.length;
        let limitNoticeShown = false;
        const questionAllowed = !toolsOff && allowsTool(scope, { kind: "native", name: ASK_USER_TOOL });
          // An MCP server squatting ask_user cannot shadow it (dispatch intercepts the name); skip its definition.
        if (questionAllowed && !tools.definitions.some((definition) => definition.function.name === ASK_USER_TOOL)) {
          tools.definitions.push(ASK_USER_TOOL_DEFINITION);
        }
        ({ messages, record, reused } = messagesFor(turn, model, JSON.stringify(tools.definitions)));
        request = messages.at(-1)!;
        let meter = createContextRoom(() => windowOf(model), request);
        let room = options.localModel ? meter : undefined;
        for (const message of messages) retainImages(message.content);
        for (let round = 0; ; round++) {
          abort.signal.throwIfAborted();
            // Between rounds, never inside a tool batch.
          unread = turnEntry.asides.splice(0);
          if (unread.length) {
            replayInvalidated = true;
            messages.push({ role: "user", content: unread.join("\n\n") });
            deliveredAsides.push(...unread);
          }
          // Servers still starting join between rounds, never once the tools were dropped (none left while ask_user is allowed).
          const beforeJoin = tools.definitions.map((tool) => tool.function.name);
          const joined = !questionAllowed || tools.definitions.length ? await joinLateChatTools(tools, [ASK_USER_TOOL_DEFINITION]) : undefined;
          if (joined) {
            replayInvalidated = true;
            if (round === 0 && reused) {
              conversations.forget(conversationKey(turn)); wireHistory.delete(conversationKey(turn));
              ({ messages, record, reused } = messagesFor(turn, model, JSON.stringify(tools.definitions)));
              if (unread.length) messages.push({ role: "user", content: unread.join("\n\n") });
              request = messages.at(-1)!;
              meter = createContextRoom(() => windowOf(model), request); room = options.localModel ? meter : undefined;
              retainImages = chatImageBudget();
              for (const message of messages) retainImages(message.content);
            }
          }
          for (const message of joined ?? []) emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message: safeText(message) });
          const failedCatalogs = tools.skipped.slice(reportedSkipped).map(({ server }) => server);
          reportedSkipped = tools.skipped.length;
          let availability: OpenAIChatMessage | undefined;
          const updateAvailability = () => {
            if (!joined || round === 0 || !tools) return;
            const prior = availability ? messages.indexOf(availability) : -1;
            if (prior !== -1) messages.splice(prior, 1);
            const added = tools.definitions.map((tool) => tool.function.name).filter((name) => !beforeJoin.includes(name));

            const shown = added.slice(0, 12).join(", ") + (added.length > 12 ? ` and ${added.length - 12} more` : "");
            const update = [
              ...(added.length ? [`New tools available: ${shown}.`] : []),
              ...(failedCatalogs.length ? [`Tool catalogs failed to start: ${failedCatalogs.join(", ")}.`] : []),
            ];
            if (!update.length) return;
            availability = { role: "user", content: safeText(`[OpenMausBot tool availability update]\n${update.join("\n")}`) };
            messages.push(availability);
          };
          updateAvailability();
          native("out", { ...object(options.nativeLog.outgoing(turn, messages, model, tools.definitions)), ...conversations.repeated(conversationKey(turn), messages, tools.definitions),
            ...(process.env.OPENMAUS_LOG_CHAT_REQUESTS === "1" ? { messages, tools: tools.definitions } : {}) });
          let attempt = 0;
          let resends = 0;
          let completion: Completion, prefix = "", willContinue = false;
          for (;;) {
            const trimmed = resends ? null : room?.fit(messages, tools.definitions);
            if (trimmed) {
              replayInvalidated = true;
              native("out", { trimmed: "reply_room", tokensBefore: trimmed.before, tokensAfter: trimmed.after });
            }
            const inputEstimate = meter.estimate(messages, tools.definitions);
            const reportSize = (tokens: number) => emit({ ...base(turn.threadId, turnId), type: "context.projected", model, tokens, window: windowOf(model) ?? modelContextWindow(model), estimated: true });
            let streamedBytes = 0, lastBytes = 0; reportSize(inputEstimate);
            let streamed = false;
            let answerStreamed = false;
            const holdback = options.localModel && tools.definitions.length ? new TextCallHoldback() : undefined;
            prefix = carried;
            const deltas = new MaskedDeltas(secrets, safeText, (delta, streamKind) => emit({ ...base(turn.threadId, turnId), type: "content.delta", streamKind, delta }));
            deltas.seed("assistant_text", prefix); deltas.seed("reasoning_text", carriedReasoning);
            const delta = deltas.feed.bind(deltas);
            try {
              completion = await complete(messages, model, true, abort.signal, (text, streamKind) => {
                streamedBytes += Buffer.byteLength(text);
                if (streamedBytes - lastBytes >= Math.max(2_048, inputEstimate / 125)) { reportSize(inputEstimate + Math.ceil(streamedBytes / 4)); lastBytes = streamedBytes; }
                streamed = true; responseOutput = true;
                if (streamKind === "assistant_text") answerStreamed = true;
                const shown = holdback && streamKind === "assistant_text" ? holdback.feed(text) : text;
                if (shown) delta(shown, streamKind);
              }, tools.definitions, turn.variant, turn.threadId, { headerContext, onProtocolOutput: () => { responseOutput = true; },
                ...(options.driverKind === "openai-compat" && localCacheEndpoint(options.apiUrl) && !options.customHeaders ? { observeChatBody: body => { lastChatBody = body; } } : {}) });
              // A reply cut off at the token limit may be a call cut short; running half of one is worse than saying so.
              const written = holdback && !completion.toolCalls.length && completion.finishReason !== "length" ? textToolCalls(completion.text, tools.definitions) : null;
              unreadable = written?.kind === "unreadable" && !askedAgain;
              if (written?.kind === "calls") {
                completion = { ...completion, text: written.text, toolCalls: written.calls, finishReason: "tool_calls" };
                native("in", { recovered: "text_tool_calls", calls: written.calls.map((call) => call.function.name) });
              } else if (unreadable) {
                completion = { ...completion, text: written!.text };
                native("in", { recovered: "unreadable_tool_call" });
              } else {
                const rest = holdback?.rest();
                if (rest) delta(rest, "assistant_text");
              }
              willContinue = !completion.toolCalls.length && cutReplyWillContinue(cutReplies, completion, Boolean(options.localModel && tools.definitions.length));
              // Only a cut reply's continuation joins this one in a single message, so only there does a held credential prefix carry over.
              delta("", "assistant_text", !willContinue); delta("", "reasoning_text", !willContinue);
              carried = willContinue ? maskSecrets(prefix + completion.text, false).held : ""; carriedReasoning = willContinue ? maskSecrets(carriedReasoning + completion.reasoning, false).held : "";
              break;
            } catch (value) {
              const error = asError(value);
              const verdict = classifyError(error, { openAi: isOpenAIAddress(options.apiUrl) });
              // Refused for too many tools, nothing ran: learn the limit and list fewer (after a call only when servers just joined).
              const listedBefore = tools.definitions.length, refit = streamed || (seenCalls.size && !joined) || abort.signal.aborted ? undefined : await refitChatTools(tools, error, chatToolLimitKey(options.apiUrl, model), [ASK_USER_TOOL_DEFINITION]);
              if (refit && tools.definitions.length < listedBefore) {
                for (const message of refit) emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message: safeText(message) });
                noteToolBudget(turn.botId, tools.budget);
                updateAvailability();
                emit({ ...base(turn.threadId, turnId), type: "turn.retrying", attempt: 1, delayMs: 0, reason: "tool_limit" });
                continue;
              }
              // A rejected reasoning echo executed nothing upstream, so the stripped resend repeats nothing.
              if (error instanceof UnsupportedReasoningReplayError && !streamed && !abort.signal.aborted) {
                reasoningReplayRejected.add(model);
                for (const message of messages) delete message.reasoning_content;
                continue;
              }
              if ((error instanceof ChatContextLimitError || (error instanceof RequestTooLargeError && error.contextLimit)) && reused && !contextRebuilt && round === 0
                && !responseOutput && !seenCalls.size && !deliveredAsides.length && !turnEntry.asides.length && !abort.signal.aborted) {
                contextRebuilt = true; replayInvalidated = true;
                wireHistory.delete(conversationKey(turn));
                ({ messages, record, reused } = messagesFor(turn, model, JSON.stringify(tools.definitions), true));
                request = messages.at(-1)!;
                meter = createContextRoom(() => windowOf(model), request); room = options.localModel ? meter : undefined;
                retainImages = chatImageBudget();
                for (const message of messages) retainImages(message.content);
                continue;
              }
              // A provider refuses an oversized request before running anything, so a smaller copy may go again.
              if (error instanceof RequestTooLargeError && !abort.signal.aborted) {
                if (error.contextLimit && (contextRebuilt || reused || responseOutput || seenCalls.size || deliveredAsides.length || turnEntry.asides.length)) throw error;
                replayInvalidated = true;
                if (error.window) refusedWindows.set(model, error.window);
                const resend = resends < resendsAllowed(error) ? smallerResend(messages, request, error.bytes, error.fits) : null;
                native("out", { refused: "request_too_large", bytes: error.bytes, ...(resend ? { before: resend.before, after: resend.after } : {}) });
                console.warn(`${options.driverKind}: ${model} refused a ${error.bytes}-byte request as too large; ${resend ? `resending smaller (${sizeChange(resend.before, resend.after)})` : "not resending"}`);
                if (!resend) throw new ChatProtocolError(requestTooLargeMessage(options.models().options.find((option) => option.id === model)?.label ?? model));
                messages.splice(0, messages.length, ...resend.messages);
                resends += 1;
                emit({ ...base(turn.threadId, turnId), type: "turn.retrying", attempt: resends, delayMs: 0, reason: "request_too_large" });
                continue;
              }
              // A refused tool call ran nothing, so the request goes again, but not once answer text streamed.
              if (error instanceof RejectedToolCallError) {
                native("in", { refused: "tool_use_failed", attempt: attempt + 1, error: error.refusal });
                if (!answerStreamed && !abort.signal.aborted && attempt < RETRY_MAX_ATTEMPTS - 1) {
                  emit({ ...base(turn.threadId, turnId), type: "turn.retrying", attempt: ++attempt, delayMs: 0, reason: "tool_use_failed" });
                  continue;
                }
                if (!abort.signal.aborted) throw new ChatProtocolError(refusedToolCallFailure(error, seenCalls.size > 0));
              }
              // A structured parameter rejection executed nothing; never downgrade mounted tools or a handled call.
              if (questionAllowed && round === 0 && tools.definitions.length && tools.definitions.every((definition) => definition === ASK_USER_TOOL_DEFINITION) && !streamed && !seenCalls.size && !abort.signal.aborted &&
                  error instanceof UnsupportedChatToolsError && verdict.reason === "invalid_request") {
                tools.definitions.length = 0;
                continue;
              }
              // Never resend once this call streamed (the person already saw or heard it). A stream cut ran nothing upstream, so it resends after earlier tool rounds too (their results are in the request); without a caller opt-in only the cut itself retries.
              const truncation = error instanceof StreamTruncatedError, retryScale = truncation ? options.retryScale ?? 1 : options.retryScale;
              if (retryScale === undefined || abort.signal.aborted || streamed || error instanceof RuntimeNoticeError || error instanceof CustomHeaderError || (!truncation && ((error instanceof ChatProtocolError && verdict.reason !== "stream_cut") || !verdict.transient)) || (verdict.reason !== "stream_cut" && seenCalls.size) || attempt >= RETRY_MAX_ATTEMPTS - 1) throw error;
              const delayMs = computeBackoff(attempt++);
              emit({ ...base(turn.threadId, turnId), type: "turn.retrying", attempt, delayMs, reason: truncation ? "stream_truncated" : verdict.reason });
              await interruptibleDelay(delayMs * retryScale, abort.signal).promise;
              abort.signal.throwIfAborted();
            }
          }
          native("in", options.nativeLog.incoming(completion));
          unread = [];
          if (completion.usage) {
            usage.input += completion.usage.input;
            usage.output += completion.usage.output;
            if (completion.usage.cachedInput !== undefined) usage.cachedInput = (usage.cachedInput ?? 0) + completion.usage.cachedInput;
            hasUsage = true;
            (room ?? meter).measured(messages, tools.definitions, completion.usage.input);
            // A request bigger than the refused window went through: the server was given more context since.
            if ((refusedWindows.get(model) ?? Infinity) < completion.usage.input + completion.usage.output) refusedWindows.delete(model);
            const contextWindow = windowOf(model);
            // Accounting sums the turn; context occupancy is the latest round only.
            emit({ ...base(turn.threadId, turnId), type: "thread.token-usage.updated", ...usage,
              contextModel: model, contextTokens: completion.usage.input + completion.usage.output, ...(contextWindow ? { contextWindow } : {}) });
          }
          // Reasoning on a tool-call round belongs to the protocol, not a final reply.
          const reply = completion.text.trim() ? completion.text : completion.toolCalls.length || unreadable ? "" : completion.reasoning;
          const shownReply = prefix || willContinue || completion.text.trim() ? maskSecrets(prefix + completion.text, !willContinue).visible : safeText(reply);
          const replied = Boolean(reply.trim() || prefix); if (replied) answer.add(shownReply);
          if (!willContinue) answer.end();
          abort.signal.throwIfAborted();
          if (unreadable) {
            askedAgain = true;
            messages.push(assistantReply(model, completion, completion.text), { role: "user", content: UNREADABLE_CALL });
            continue;
          }
          if (!completion.toolCalls.length) {
            if (!reply.trim()) throw new ChatProtocolError("provider returned an empty response");
            if (cutReplyContinues(cutReplies, completion, Boolean(options.localModel && tools.definitions.length))) {
              messages.push(assistantReply(model, completion, completion.text), { role: "user", content: CUT_REPLY_NOTE });
              continue;
            }
            if (completion.finishReason && completion.finishReason !== "stop") {
              throw new ChatProtocolError(`provider did not finish the response (${completion.finishReason})`);
            }
            if (toolFailed) {
              // A person's "no" is never answered with another attempt; a failure may first get the configured corrective rounds.
              if (!denials.length && correctiveRounds < Math.max(turn.toolErrorCorrectiveRounds ?? 0, options.localModel ? LOCAL_CORRECTIVE_ROUNDS : 0)) {
                correctiveRounds += 1;
                messages.push(assistantReply(model, completion, completion.text), { role: "user", content: CORRECTIVE_ROUND });
                continue;
              }
              // A complete failed-tool exchange is historical evidence, not a successful turn or a retry.
              // Only a clean final reply with no permission denials can be retained for an explicitly matching follow-up.
              if (!denials.length && completion.finishReason === "stop") { messages.push(assistantReply(model, completion, reply)); completedToolError = true; }
              stopReason = "tool_error";
              throw new ChatProtocolError(toolFailureMessage(failedCalls, denials.filter((name) => name !== ASK_USER_TOOL), repliedBeforeFailure));
            }
            if (options.nudgeAnnouncedAction && tools.definitions.length && announcesAction(completion.text)) {
              if (nudges >= MAX_ANNOUNCEMENT_NUDGES) {
                stopReason = "incomplete_action";
                throw new ChatProtocolError(`Stopped after ${MAX_ANNOUNCEMENT_NUDGES} announcement nudges without a verified final answer. Earlier operations may have taken effect; inspect their state and continue only the remaining work.`);
              }
              if (callsAtNudge === seenCalls.size) {
                stopReason = "incomplete_action";
                throw new ChatProtocolError("The model announced another action without tool progress after a nudge. The task is incomplete; earlier operations may have taken effect. Inspect their state before continuing.");
              }
              nudges += 1;
              callsAtNudge = seenCalls.size;
              messages.push(assistantReply(model, completion, completion.text), { role: "user", content: NUDGE_ANNOUNCED_ACTION });
              continue;
            }
            if (turnEntry.asides.length) {
              messages.push(assistantReply(model, completion, reply));
              continue;
            }
            messages.push(assistantReply(model, completion, reply));
            ok = true;
            break;
          }
          if (!tools.definitions.length) throw new ChatProtocolError("provider returned tool calls, but no tools are available for this turn");
          // Validate IDs for the entire batch before executing any of its calls.
          for (const call of completion.toolCalls) {
            if (seenCalls.has(call.id)) throw new ChatProtocolError("provider reused a tool-call ID; refusing to repeat an operation");
            seenCalls.add(call.id);
          }
          if (seenCalls.size > maxToolCalls) throw new ChatProtocolError(`Stopped after ${maxToolCalls} tool calls without a final answer. The steps so far already ran, so ask only for what's left.`);
          messages.push(assistantReply(model, completion, completion.text || null, replayableToolCalls(completion.toolCalls)));
          // A failure stays pending only until the bot runs tools again: one that went on to use more tools has read the error
          // and reacted (a wrong guess, a bad query, then the right call), so its turn is not failed for it, on any model. The
          // failed step still shows as failed; a failure in the last calls before the answer, or a person's no, still ends it.
          if (!denials.length) { toolFailed = false; failedCalls.length = 0; repliedBeforeFailure = false; refusedAfterReply = false; unrefused = 0; }
          // A word after a refusal is the bot's later answer, not the one that stood beside the refused step.
          if (replied && toolFailed) refusedAfterReply = false;
          const screenshotParts: ChatContentPart[] = [];
          const normalizeImages = (raw: ChatToolResult): ChatToolResult => {
            if (raw.images?.length && !seesImages(turn)) { const { images: _dropped, ...rest } = raw; return { ...rest, text: `${rest.text}\n${TEXT_ONLY_SCREENSHOT_NOTE}` }; }
            if (raw.images?.length) { try { assertImageTransport(options.apiUrl); retainImages(raw.images); } catch (error) { throw new ChatToolSessionError(asError(error).message); } }
            return raw;
          };
          const recordOutcome = (call: ChatToolCall, title: string, result: ChatToolResult, skipRepeatCount: boolean, gateRefused: boolean, fatal?: Error) => {
            const repeatNote = skipRepeatCount ? undefined : repeats?.noteAfter(call.function.name, call.function.arguments, result);
            const text = safeText(result.text), output = preview({ ok: result.ok, result: text });
            emit({ ...base(turn.threadId, turnId), type: "item.completed", itemType: "tool", itemId: call.id, ok: result.ok, output });
            if (!result.ok) { toolFailed = true; failedCalls.push(title); repliedBeforeFailure ||= replied; if (gateRefused) refusedAfterReply ||= replied; else unrefused += 1; }
            messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify({ ok: result.ok, result: repeatNote ? `${text}\n\n${repeatNote}` : text }) });
            screenshotParts.push(...chatToolImages(call.id, result.images));
            abort.signal.throwIfAborted();
            if (fatal) throw fatal;
            if (repeats?.stopped) { stopReason = "incomplete_action"; throw new ChatProtocolError(repeats.stopped); }
          };
          const activeTools = tools;
          for (const call of completion.toolCalls) {
            abort.signal.throwIfAborted();
            let result: ChatToolResult;
            let started = false;
            let fatal: Error | undefined, title = call.function.name, skipRepeatCount = false, gateRefused = false;
            try {
              const args = toolArguments(call.function.arguments, safeText);
              const inputPreview = preview(args);
              if (call.function.name === ASK_USER_TOOL) {
                if (!questionAllowed || !allowsTool(scope, { kind: "native", name: ASK_USER_TOOL })) throw new Error("Tool selection excludes this tool");
                const questions = parseAskQuestions(args);
                abort.signal.throwIfAborted();
                emit({ ...base(turn.threadId, turnId), type: "item.started", itemType: "tool", itemId: call.id, title: call.function.name, ...(inputPreview ? { input: inputPreview } : {}) });
                started = true;
                if (!questions) {
                  denials.push(ASK_USER_TOOL);
                  result = { ok: false, text: "The ask_user arguments are malformed: pass a JSON object with a questions array of one to six questions, each with a question string and at most twelve options carrying a label. Ask again with valid arguments." };
                } else {
                  const safeQuestions = redactAskQuestions(questions, safeText);
                  const answer = await approval.question(ASK_USER_TOOL, askQuestionSummary(safeQuestions), safeQuestions);
                  abort.signal.throwIfAborted();
                  result = answer === null ? { ok: true, text: "The person did not answer this question. Do not guess an answer; ask again later or proceed without it." } : { ok: true, text: answer };
                }
              } else {
                const refused = repeats?.refuses(call.function.name, call.function.arguments);
                if (refused) { skipRepeatCount = true; throw new Error(refused); }
                activeTools.validate(call.function.name, args);
                const shown = activeTools.view(call.function.name, args); title = shown.title;
                const shownPreview = shown.input === args ? inputPreview : preview(shown.input);
                const covered = approval.covered(shown.grant);
                const currentApprovalMode = turn.currentApprovalMode?.() ?? turn.approvalMode;
                const floored = approval.floored({ full: currentApprovalMode === "full", threadId: turn.threadId, botId: turn.botId, shown, summary: shownPreview });
                let reviewDenial: string | undefined;
                let reviewAskReason: string | undefined;
                let cardAllowed = false;
                let userDenied = false;
                let allowed = !floored && (covered || currentApprovalMode === "full" || !shown.ask);
                if (!allowed && !floored && currentApprovalMode === "auto" && turn.reviewTool) {
                  const review = await turn.reviewTool({ tool: shown.title, arguments: shown.input }, abort.signal);
                  abort.signal.throwIfAborted();
                  if (review.decision === "allow") allowed = true;
                  else if (review.decision === "deny") reviewDenial = review.reason || "The approval reviewer denied this tool.";
                  else if (review.reason) reviewAskReason = safeText(review.reason);
                }
                if (!allowed && !floored && reviewDenial === undefined) {
                  const summary = shownPreview ?? "This tool has no arguments.";
                  const answer = await approval.askWithSource(shown.permissionTool ?? shown.title, reviewAskReason ? `${reviewAskReason}\n\n${summary}` : summary, shown.grant);
                  allowed = answer.allowed;
                  cardAllowed = allowed;
                  userDenied = !allowed && answer.source === "user";
                }
                abort.signal.throwIfAborted();
                if (cardAllowed && turn.toolApproved) {
                  await turn.toolApproved({ tool: shown.title, arguments: shown.input }, abort.signal);
                  abort.signal.throwIfAborted();
                }
                emit({ ...base(turn.threadId, turnId), type: "item.started", itemType: "tool", itemId: call.id,
                  title: shown.title, ...(shownPreview ? { input: shownPreview } : {}),
                });
                started = true;
                if (allowed) {
                  result = normalizeImages(await activeTools.execute(call.function.name, args, abort.signal));
                } else {
                  denials.push(shown.title); gateRefused = Boolean(floored) || userDenied || reviewDenial !== undefined;
                  result = { ok: false, text: floored ? refusal(floored, (message) => emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message })) : reviewDenial === undefined ? "Permission denied or expired; the tool was not executed."
                    : `Approval reviewer denied this tool: ${reviewDenial} The tool was not executed. Do not repeat it unchanged. Choose a safer action that follows the person's instructions, or ask the person if you cannot proceed.` };
                }
              }
            } catch (error) {
              if (error instanceof ChatToolSessionError) fatal = error;
              const unlisted = error instanceof UnlistedToolError || !activeTools.definitions.some((definition) => definition.function.name === call.function.name);
              const limitNotices = unlisted && !limitNoticeShown ? toolLimitNotices(activeTools) : [];
              if (limitNotices.length) limitNoticeShown = true;
              for (const message of limitNotices) emit({ ...base(turn.threadId, turnId), type: "runtime.notice", message: safeText(message) });
              result = { ok: false, text: abort.signal.aborted
                ? "Tool interrupted; an operation already dispatched may have taken effect. Verify its state before retrying."
                : safeText(asError(error).message).slice(0, 2_000) };
            }
            if (!started) emit({ ...base(turn.threadId, turnId), type: "item.started", itemType: "tool", itemId: call.id, title: call.function.name });
            recordOutcome(call, title, result, skipRepeatCount, gateRefused, fatal);
          }
          if (screenshotParts.length) messages.push({ role: "user", content: screenshotParts });
        }
      } catch (value) {
        stopReason = abort.signal.aborted ? "interrupted" : stopReason ?? "error";
        failure = safeText(asError(value).message).slice(0, 2_000);
        failureText = runtimeErrorText(value);
      } finally {
        turnEntry.ending = true;
        approval.close();
        answer.end();
        if (tools) keepRecent(listedServers, serversKey, tools.listedServers());
        let cleanupFailed = false;
        try { await tools?.close(); }
        catch {
          ok = false;
          stopReason = "error";
          cleanupFailed = true;
          failure = "Tool processes could not be stopped; their execution state is uncertain.";
        }
        if (abort.signal.aborted) { ok = false; stopReason = "interrupted"; }
        for (const message of messages) responseOutputs.delete(message);
        const asked = request ? messages.indexOf(request) : -1;
        const key = conversationKey(turn);
        if ((!ok && !(completedToolError && stopReason === "tool_error")) || cleanupFailed || replayInvalidated || !turn.sourceMessage?.id || deliveredAsides.length || turnEntry.asides.length) {
          wireHistory.delete(key);
        } else {
          const previous = wireHistory.get(key), selected = selectedTranscript(turn.transcript);
          const appended = reused && previous ? transcriptContinuation(turn.transcript, previous) : null;
          if ((reused && previous && appended !== null) || selected.entries.every(entry => Boolean(entry.id))) {
            const transcript = [...(reused && previous && appended !== null ? [...previous.transcript, ...appended] : selected.entries), turn.sourceMessage,
              ...replies.map(text => ({ role: "assistant" as const, text }))];
            if (messages.length <= WIRE_HISTORY_MAX_MESSAGES && Buffer.byteLength(JSON.stringify(messages)) <= WIRE_HISTORY_MAX_BYTES) {
              keepRecent(wireHistory, key, { model, system: systemFor(turn), volatile: promptHalves(turn).volatile, policy: policyFor(turn),
                catalogFingerprint: JSON.stringify(tools?.definitions ?? []), transcript,
                transcriptOmitted: reused && previous ? previous.transcriptOmitted : selected.omitted, messages: [...messages],
                ...(ok && lastChatBody && Buffer.byteLength(JSON.stringify(lastChatBody)) <= WIRE_HISTORY_MAX_BYTES ? { lastChatBody, variant: turn.variant } : {}) });
              while (wireHistory.size > WIRE_HISTORY_MAX_THREADS) wireHistory.delete(wireHistory.keys().next().value!);
            } else wireHistory.delete(key);
          } else wireHistory.delete(key);
        }
        if (!ok || cleanupFailed || replayInvalidated) conversations.forget(conversationKey(turn));
        if (ok && !cleanupFailed && !replayInvalidated && record && asked >= 0) conversations.keepTurn(record, model, messages.slice(asked + 1), replies);
        if (!ok && (unread.length || turnEntry.asides.length)) emit({ ...base(turn.threadId, turnId), type: "runtime.notice", ...noticeFailure("chat.notice.unreadMessage") });
        if (failure && (!abort.signal.aborted || cleanupFailed)) {
          // "upstream" (an OpenAI-compatible URL) names no provider, and the Cloud trial credit reads its raw line.
          const words = options.httpErrorLabel === "upstream" ? { message: failure } : plainFailure(options.httpErrorLabel, failure);
          const toolError = stopReason === "tool_error";
          const refusedFirst = toolError && refusedAfterReply && unrefused === 0;
          emit({ ...base(turn.threadId, turnId), type: "runtime.error", ...words, ...(!cleanupFailed && failureText ? { text: failureText } : {}), terminal: !abort.signal.aborted, ...(toolError ? { partial: true } : {}), ...(refusedFirst ? { refusedAfterReply: true } : {}) });
        }
        if (!ok && !abort.signal.aborted) {
          const continuable = classifyContinuable(stopReason, failure);
          if (continuable) {
            const handoffPath = writeTurnHandoff({
              threadId: turn.threadId, turnId, model,
              usage, hasUsage, failure, toolCalls: seenCalls.size,
              task: turn.text, updates: deliveredAsides,
              messages: request ? messages.slice(messages.indexOf(request) + 1).map((msg) => JSON.parse(JSON.stringify(msg, (_key, part) => typeof part === "string" ? safeText(part) : part))) : [],
            });
            if (handoffPath) emit({ ...base(turn.threadId, turnId), type: "cap.exhausted", handoffPath, reason: continuable });
          }
        }
        active.delete(turn.threadId);
        emit({ ...base(turn.threadId, turnId), type: "turn.completed", ok, stopReason, cost: null,
          ...(hasUsage && (options.includeUsageInCompleted || seenCalls.size) ? { usage } : {}),
          ...(denials.length ? { denials } : {}),
        });
        resolveDone();
      }
    })();
    return { turnId };
  };
  const helperAborts = new Set<AbortController>();
  const generateCheckpoint = async (prompt: string, checkpoint: CheckpointGenerationOptions, system?: string): Promise<CheckpointGenerationResult> => {
    checkpoint.signal.throwIfAborted();
    if (checkpoint.variant && !options.modelVariants) throw new Error("This provider does not support model variants for isolated text generation.");
    const model = checkpoint.model || options.generateModel?.() || options.models().default;
    const messages: OpenAIChatMessage[] = [...(system ? [{ role: "system" as const, content: system }] : []), { role: "user", content: prompt }];
    if (checkpoint.continuation) messages.push(
      { role: "assistant", content: checkpoint.continuation.partial },
      { role: "user", content: `${checkpoint.continuation.instruction}\nContinue by appending only new text to the existing checkpoint. Do not restart or repeat it.` },
    );
    const abort = new AbortController();
    helperAborts.add(abort);
    try {
      const signal = AbortSignal.any([checkpoint.signal, abort.signal]);
      const progress = (delta: string, kind: "assistant_text" | "reasoning_text") =>
        checkpoint.onProgress?.(kind === "assistant_text" ? { textDelta: delta } : { reasoningDelta: delta });
      let completion: Completion | undefined;
      const cache = checkpoint.cachedContext;
      const cached = cache && wireHistory.get(JSON.stringify([cache.threadId, cache.botId]));
      if (cache && cached?.lastChatBody && !system && !checkpoint.continuation && !checkpoint.structuredJson
        && options.driverKind === "openai-compat" && localCacheEndpoint(options.apiUrl) && !options.customHeaders
        && cached.model === model && cached.transcriptOmitted === 0 && transcriptContinuation(cache.transcript, cached)?.length === 0
        && cached.messages.every(message => typeof message.content === "string" || message.content === null)) {
        const previousBody = cached.lastChatBody;
        const prior = previousBody.messages;
        const tools = previousBody.tools;
        if (Array.isArray(prior) && JSON.stringify(cached.messages.slice(0, prior.length)) === JSON.stringify(prior) && (tools === undefined || Array.isArray(tools))) {
          try {
            completion = await completeOn("chat", [...cached.messages, { role: "user", content: prompt }], model, true,
              signal, progress, (tools ?? []) as ChatToolDefinition[], cached.variant, cache.threadId,
              { onUsage: checkpoint.onUsage, checkpoint: { ...checkpoint, effort: undefined }, cachedBody: previousBody, cacheWindow: cache.window });
            if (Array.isArray(tools) && tools.length && textToolCalls(completion.text, tools as ChatToolDefinition[])) {
              throw new ChatProtocolError("provider wrote a tool call instead of isolated checkpoint prose");
            }
          } catch (error) {
            if (!(error instanceof ColdCheckpointRequired)) throw error;
          }
        }
      }
      completion ??= await complete(messages, model, true, signal, progress, [], checkpoint.variant, undefined, { onUsage: checkpoint.onUsage, checkpoint });
      if (completion.toolCalls.length) throw new ChatProtocolError("provider returned tool calls to an isolated text helper");
      if (completion.finishReason !== "stop" && completion.finishReason !== "length") {
        throw new ChatProtocolError(`isolated text completion ended with ${completion.finishReason ?? "no stop reason"}`);
      }
      const output = completion.usage?.output;
      return { text: completion.text, stopReason: completion.finishReason,
        outputTokens: typeof output === "number" && Number.isFinite(output) && output >= 0 ? output : undefined };
    } finally { helperAborts.delete(abort); }
  };

  return {
    instanceId: input.instanceId,
    driverKind: options.driverKind,
    displayName: input.displayName,
    enabled: input.enabled,
    get models() {
      return options.models();
    },
    ...(options.refreshModels ? { refreshModels: options.refreshModels } : {}),
    snapshot: async () => {
      const down = await options.serverUnavailable?.();
      if (down) return { state: "unavailable", ...down };
      if (!options.apiKey) return { state: "unavailable", reason: options.unavailableReason };
      if (keyRejected(options.apiUrl, options.apiKey)) return { state: "available", authenticated: false, reason: KEY_REJECTED_REASON, version: null };
      return { state: "available", authenticated: true, version: null, ...(options.billing ? { billing: options.billing } : {}) };
    },
    adapter: {
      provider: options.driverKind,

      capabilities: { ...(options.computerUse ? { computerMcp: options.tools !== false, localComputerMcp: options.tools !== false,
        browserMcp: options.tools !== false, nativeImageInput: true, images: true, ...(options.videoBytes ? { nativeVideoBytes: options.videoBytes } : {}) } : {}),
        ...(options.modelVariants ? { modelVariants: true } : {}), sessionModelSwitch: "in-session", customMcp: options.tools !== false, agentsMcp: options.tools !== false, composioMcp: options.tools !== false,
        dataMcp: options.tools !== false,
        emailMcp: options.tools !== false,
        deviceMcp: options.tools !== false,
        queueing: true,
        ...(options.tools !== false ? { askTool: { kind: "native" as const, name: ASK_USER_TOOL } } : {}),
        guestTurns: "confined" },
      sendTurn,
      interruptTurn: async (threadId, turnId) => {
        const turn = active.get(threadId);
        if (!turn || (turnId && turn.turnId !== turnId)) return;
        turn.abort.abort();
        await turn.done;
      },
      respondToRequest: async (threadId, requestId, decision) =>
        active.get(threadId)?.approval.answer(requestId, decision.behavior, decision.message, decision.always) ?? "unavailable",
      steer: async (threadId, text) => {
        const running = active.get(threadId);
        if (!running || running.ending) return "refused";
        running.asides.push(text);
        return "steered";
      },
      hasSession: (threadId) => active.has(threadId),
      stopAll: async () => {
        const turns = [...active.values()];
        for (const turn of turns) turn.abort.abort();
        await Promise.all(turns.map((turn) => turn.done));
      },
      onEvent: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    },
    generateText: async (prompt, { signal, onUsage, model: named, checkModel, maxOutputTokens, finalTextOnly, threadId, fallback } = {}) => {
      const model = named ?? options.generateModel?.() ?? fallback?.model ?? options.models().default;
      signal?.throwIfAborted();
      checkModel?.(model);
      const headerContext: RuntimeHeaderContext = { ...(threadId ? { threadId } : {}), providerInstanceId: input.instanceId };
      const headerSecrets = customHeaderSecrets(options.customHeaders, headerContext);
      try {
        const route = finalTextOnly && routes.routeFor(model, true) === "responses" ? "responses" : "chat";
        const { text, reasoning, toolCalls, responseOutput } = await completeOn(route,
          [{ role: "user", content: prompt }], model, false, signal, undefined, [], undefined, threadId, { onUsage, maxOutputTokens, headerContext });
        if (toolCalls.length) throw new ChatProtocolError("provider returned tool calls to a text-only helper");
        const answer = finalTextOnly && responseOutput ? finalResponseText(responseOutput) : finalTextOnly || text.trim() ? text : reasoning;
        return maskCustomSecrets(answer, headerSecrets);
      } catch (error) {
        throw scrubErrorSecrets(error, headerSecrets);
      }
    },
    generateCheckpoint,
    ...(options.modelVariants ? {
      approvalReviewReasoningVariants: options.approvalReviewReasoningVariants
        ?? (model => options.models().options.find(option => option.id === model)?.variants ?? []),
    } : {}),
    reviewPermission: async (prompt, review) => {
      if (typeof review?.model !== "string" || !review.model.trim()) throw new Error("Permission review requires an explicit model.");
      const result = await generateCheckpoint(prompt, { ...review, signal: review.signal ?? new AbortController().signal,
        maxTokens: review.maxTokens ?? PERMISSION_REVIEW_MAX_TOKENS, prefillTimeoutMs: PERMISSION_REVIEW_IDLE_TIMEOUT_MS, idleTimeoutMs: PERMISSION_REVIEW_IDLE_TIMEOUT_MS }, PERMISSION_REVIEW_SYSTEM_PROMPT);
      if (result.stopReason === "length") throw new PermissionReviewOutputLimitError(review.maxTokens ?? PERMISSION_REVIEW_MAX_TOKENS);
      return result.text;
    },
    dispose: async () => {
      for (const abort of helperAborts) abort.abort();
      const turns = [...active.values()];
      for (const turn of turns) turn.abort.abort();
      await Promise.all(turns.map((turn) => turn.done));
      wireHistory.clear();
      listeners.clear();
    },
  };
}
