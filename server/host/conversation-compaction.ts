import { foldDue, foldThrashing, type ConversationCompactionDeps } from "./native-conversation-compaction.ts";
import { conversationLanguage, serverLine } from "../server-lines.ts";
import { sinceFreshStart } from "../fresh-start.ts";
import { randomUUID } from "node:crypto";
import { replayToolCalls, selectReplay } from "../context-rebuild.ts";
import type { ContextMessage } from "../delta-context.ts";
import { COMPAT_CHECKPOINT_OUTPUT_TOKENS, COMPAT_CHECKPOINT_SOURCE_BATCH_BYTES, draftProseSummary, foldPoint, type CheckpointSource } from "../compaction-summary.ts";
import { compactionReading, compactionContextWindow, knownContextWindowFor, modelContextReading } from "../context-budget.ts";
import { autoCompactWindow } from "../drivers/claude-checkpoint.ts";
import type { AppConfig } from "../config.ts";
import type { BotRecord, Message, Store } from "../store.ts";
import type { ProviderInstance } from "../contracts.ts";
import type { UsageRow } from "../usage-ledger.ts";

export function createConversationCompaction(deps: {
  store(): Store;
  config(): AppConfig;
  watchdog(): { setCheckpointOwnsDeadline(threadId: string, value: boolean): void };
  directContext(bot: BotRecord, threadId: string, messages: Message[]): ContextMessage[];
  latestCompaction(messages: readonly Message[]): (NonNullable<Message["compaction"]> & { id: string }) | undefined;
  bookUsage(row: Omit<UsageRow, "at">, countsKnown: boolean, threadId: string): void;
  assertBudget(): void;
  isCurrent(botId: string, generation: string, threadId: string): boolean;
  stoppedError(): Error;
  native?: () => Omit<ConversationCompactionDeps, "controllers">;
  summarizing?(threadId: string, active: boolean): void;
}) {
  const compactionControllers = new Map<string, { generation: string; controller: AbortController }>();
  // A failed or low-yield automatic native attempt should not repeat on the very
  // same input at idle and again before the next send. Explicit manual retries are allowed.
  const attemptedNative = new Map<string, string>();
  const noteAttempt = (threadId: string, key: string) => {
    attemptedNative.delete(threadId); attemptedNative.set(threadId, key);
    if (attemptedNative.size > 512) attemptedNative.delete(attemptedNative.keys().next().value!);
  };
 async function compactConversation(input: {
  bot: BotRecord; threadId: string; generation: string;
  instance: ProviderInstance; model: string;
  excludedIds: ReadonlySet<string>; manual: boolean; idle?: AbortSignal; budgetFraction?: number;
}): Promise<void> {
  const { bot, threadId, generation, instance, model, excludedIds, manual, idle } = input;
  const expectedSelection = { ...bot.modelSelection };
  const store = deps.store();
  const cfg = deps.config();
  const task = store.taskByThread(bot.id, threadId);
  if (!task || compactionControllers.has(threadId) || (!manual && cfg.context?.autoCompact === false)) return;
  const messages = sinceFreshStart(store.activePath(threadId));
  const context = deps.directContext(bot, threadId, messages);
  const record = deps.latestCompaction(messages);
  const native = deps.native?.();
  const portablePreferred = cfg.context?.checkpointStrategy === "portable"
    || (cfg.context?.checkpointStrategy !== "native-first" && (instance.driverKind === "codex" || instance.driverKind === "opencodeGo"));
  const nativeEnabled = !portablePreferred && instance.adapter.capabilities.nativeCompaction === true && (native?.engineCompactionOn(instance) ?? false);
  const explicitFold = typeof cfg.context?.compactAt === "number" && cfg.context.compactAt > 0;
  // Native summaries affect the engine session only, never the portable record.
  // An engine must still be able to resume that exact session (checked by host).
  if (manual && native && nativeEnabled && !explicitFold && !messages.at(-1)?.engineCompaction) {
    const controller = new AbortController();
    compactionControllers.set(threadId, { generation, controller });
    try {
      const outcome = await native.engineCompact({ botId: bot.id, threadId, instanceId: instance.instanceId }, controller.signal, {
        model, compactAtSet: false, resumes: session => native.resumesSession(input, session),
        selectionNow: () => native.currentSelection(bot.id, threadId), current: () => deps.isCurrent(bot.id, generation, threadId),
      });
      controller.signal.throwIfAborted();
      if (outcome !== "skipped") return;
    } finally {
      if (compactionControllers.get(threadId)?.generation === generation) compactionControllers.delete(threadId);
    }
  }
  // A retry must apply the existing record before considering another fold.
  if (!manual && record && record.id !== task.appliedCompactionId) return;
  if (manual && ((!portablePreferred && messages.at(-1)?.engineCompaction) || record?.id === messages.at(-1)?.id)) return;
  const selected = selectReplay(context, { excludedIds, compaction: record });
  const history = selected.transcript.filter(entry => entry.id);
  const noOlderExchanges = () => {
    if (manual) store.appendMessage(threadId, { role: "bot", kind: "activity", tool: {
      name: `notice: ${serverLine(conversationLanguage(threadId), "server.compaction.noOlderExchanges")}`, ok: true,
    } });
  };
  const cursor = task.resumeCursors?.[instance.instanceId];
  const sourceModel = task.lastContextModel;
  const sameNativeSource = !task.rewound && task.lastInstanceId === instance.instanceId && typeof cursor === "string"
    && (!record || record.id === task.appliedCompactionId) && (!sourceModel || sourceModel === `${instance.instanceId}:${model}`);
  const nativeEvidence = !manual && !nativeEnabled && sameNativeSource ? instance.readNativeContextEvidence?.(cursor as string, model) ?? undefined : undefined;
  if (!history.length && !(instance.readNativeCheckpointHistory && (nativeEvidence || manual && sourceModel))) { noOlderExchanges(); return; }
  const reported = modelContextReading(task, instance.instanceId, model);
  const measurement = nativeEvidence ? { tokens: nativeEvidence.tokens, window: knownContextWindowFor(model, instance.models, nativeEvidence.window ?? reported?.window) }
    : compactionReading(instance.adapter.capabilities, reported);
  // A live/settled count without a known capacity cannot justify a percentage-based fold.
  if (nativeEvidence && !measurement?.window) return;
  const window = compactionContextWindow(model, instance, measurement?.window);
  const bytes = history.reduce((n, entry) => n + Buffer.byteLength(entry.text), 0);
  let floor = reported || nativeEvidence ? task.contextFloor : undefined;
  if (record && record.id === task.appliedCompactionId && floor === undefined && measurement?.tokens) {
    floor = nativeEvidence?.baselineTokens ?? measurement.tokens;
    store.patchTask(bot.id, threadId, { contextFloor: floor });
  }
  const nativeCompactAt = instance.driverKind === "claudeAgent"
    ? Number(autoCompactWindow({ ...process.env, ...cfg.instances?.[instance.instanceId]?.environment }, model)) : undefined;
  // A resumed native session uses its own thresholds. A new/moved session
  // or stateless provider needs Maus's checkpoint before replay grows too large.
  const nativeResuming = nativeEnabled && task.lastInstanceId === instance.instanceId && typeof cursor === "string"
    && native!.resumesSession(input, cursor);
  if (!manual && !foldDue({ engineCompacts: nativeResuming, configuredCompactAt: cfg.context?.compactAt,
    contextTokens: measurement?.tokens, estimatedBytes: bytes, idleFraction: input.budgetFraction,
    floor, window, nativeCompactAt })) return;
  if (!manual && record?.by === "harness" && foldThrashing(record.tokensBefore, floor) && foldThrashing(record.tokensBefore, measurement?.tokens)) {
    const note = serverLine(conversationLanguage(threadId), "server.compaction.thrashing");
    if (!messages.some(m => m.kind === "activity" && m.tool?.name === note)) {
      store.appendMessage(threadId, { role: "bot", kind: "activity", tool: { name: note, ok: false } });
    }
    return;
  }
  // Native engines without this helper retain their own compaction policy.
  // A manual request reports the unsupported operation rather than losing data.
  if (!instance.generateCheckpoint || instance.checkpointModelSupported?.(model) === false) {
    if (manual) throw new Error("This engine does not support tool-free streaming checkpoints; original history retained");
    return;
  }
  // Even an explicit fold retains a literal tail; for a two-exchange
  // session leave one complete exchange rather than folding everything.
  const fold = foldPoint(history, 2, cfg.context?.checkpointTailTokens) ?? (manual && !record ? foldPoint(history, 1, cfg.context?.checkpointTailTokens) : null);
  const originalContextModel = sourceModel;
  const nativeSourceModel = nativeEvidence ? model : originalContextModel?.startsWith(`${instance.instanceId}:`) ? originalContextModel.slice(instance.instanceId.length + 1) : undefined;
  const minSavings = Math.max(1024, Math.min(10_000, Math.ceil(window * 0.01)));
  const durableSavings = Math.ceil((fold?.folded ?? []).filter(entry => entry.id !== record?.id).reduce((n, entry) => n + Buffer.byteLength(entry.text), 0) / 4);
  if (nativeEvidence && Math.max(nativeEvidence.reducibleTokens, durableSavings) < minSavings) return;
  const supplementsNative = !fold && Boolean((manual && !record || nativeEvidence && nativeEvidence.reducibleTokens >= minSavings)
    && !task.rewound && task.lastInstanceId === instance.instanceId && typeof cursor === "string" && nativeSourceModel && instance.readNativeCheckpointHistory);
  if (!fold && !supplementsNative) { noOlderExchanges(); return; }
  // Updating a checkpoint solely with newly accumulated native receipts must
  // retain its previous cut, never resurrect the older folded transcript.
  const nativeSupplement = supplementsNative && (!record || record.nativeSupplement);
  const firstKeptId = fold?.firstKeptId ?? record?.firstKeptId ?? history[0]?.id ?? "";
  const foldedThroughId = fold?.folded.at(-1)?.id ?? record?.foldedThroughId ?? "";
  if (!nativeSupplement && !foldedThroughId) return;
  const attemptKey = nativeEvidence ? JSON.stringify([instance.instanceId, model, cursor, nativeEvidence.revision, record?.id, window, cfg.context?.checkpointTailTokens, expectedSelection.variant, expectedSelection.effort]) : undefined;
  if (attemptKey && attemptedNative.get(threadId) === attemptKey) return;
  if (attemptKey) noteAttempt(threadId, attemptKey);
  const prefix = JSON.stringify(messages);
  const controller = new AbortController();
  const stopIdle = () => controller.abort(idle?.reason);
  idle?.addEventListener("abort", stopIdle, { once: true });
  if (idle?.aborted) stopIdle();
  compactionControllers.set(threadId, { generation, controller });
  try {
    const sourceById = new Map(messages.map(message => [message.id, message]));
    // Older records did not preserve instruction provenance. Re-read the
    // durable raw prefix once instead of inventing authority from their prose.
    const legacy = selected.compacted > 0 && record?.format !== "prose" && record?.requirements === undefined;
    let nativeHistory: ReturnType<NonNullable<ProviderInstance["readNativeCheckpointHistory"]>> | undefined;
    let nativeCoverage: "with-native-receipts" | "saved-transcript" | undefined;
    if (supplementsNative) {
      try { nativeHistory = instance.readNativeCheckpointHistory!(cursor as string, nativeSourceModel!, bot.id, controller.signal); }
      catch (error) { controller.signal.throwIfAborted(); if (manual) throw error; return; }
      if (!nativeHistory || nativeEvidence && !nativeHistory.entries.some(entry => entry.sourceKind === "receipt")) return;
      nativeCoverage = "with-native-receipts";
    }
    else if (fold && instance.readNativeCheckpointHistory) {
      // In OpenCode the authoritative result of a tool may never appear in Maus's visible transcript.
      // A cursor left over from a checkpoint not yet applied cannot be used: it
      // includes the old branch and could reintroduce discarded history.
      if (!task.rewound && (!record || record.id === task.appliedCompactionId)
        && typeof cursor === "string" && task.lastInstanceId === instance.instanceId && nativeSourceModel === model) {
        try { nativeHistory = instance.readNativeCheckpointHistory(cursor, nativeSourceModel, bot.id, controller.signal); }
        catch { controller.signal.throwIfAborted(); }
      }
      nativeCoverage = nativeHistory ? "with-native-receipts" : "saved-transcript";
    }
    const sourceHistory = legacy ? context.slice(0, context.findIndex(entry => entry.id === foldedThroughId) + 1) : fold?.folded ?? [];
    if (nativeEvidence && !nativeHistory && durableSavings < minSavings) return;
    const sources: CheckpointSource[] = supplementsNative && !record && nativeHistory ? [...nativeHistory.entries] : sourceHistory.filter(entry => entry.text && sourceById.get(entry.id)?.kind !== "compaction" && !(selected.compacted && entry.id === record?.id) && !excludedIds.has(entry.id)).map(entry => {
      const source = sourceById.get(entry.id);
      // The digest includes an assistant reply; only its observed fields are
      // receipt evidence for the checkpoint helper.
      if (source?.digest) return { ...entry, sourceKind: "receipt", text: JSON.stringify({ tools: source.digest.tools, files: source.digest.files, memory: source.digest.memory, hookCoverage: source.digest.hookCoverage }) };
      return { ...entry, sourceKind: context.find(item => item.id === entry.id)?.sourceKind ?? "assistant" };
    });
    if (!(supplementsNative && !record) && nativeHistory) sources.push(...nativeHistory.entries.filter(entry => entry.sourceKind === "receipt"));
    if (!idle) { deps.watchdog().setCheckpointOwnsDeadline(threadId, true); deps.summarizing?.(threadId, true); }
    const compatible = instance.driverKind === "openai-compat";
    const outputTokens = cfg.context?.checkpointOutputTokens ?? (compatible ? COMPAT_CHECKPOINT_OUTPUT_TOKENS : undefined);
    let firstBatch = true;
    const checkpoint = await draftProseSummary(sources, {
      signal: controller.signal, generateCheckpoint: instance.generateCheckpoint ? (prompt, options) => {
        deps.assertBudget();
        const cacheContext = firstBatch && !options.continuation && compatible ? { threadId, botId: bot.id, window, transcript: selected.transcript } : undefined;
        firstBatch = false;
        return instance.generateCheckpoint!(prompt, { ...options, ...(expectedSelection.variant ? { variant: expectedSelection.variant } : {}), ...(cacheContext ? { cachedContext: cacheContext } : {}) });
      } : undefined, model, window,
      ...(compatible ? { sourceBatchBytes: Math.min(COMPAT_CHECKPOINT_SOURCE_BATCH_BYTES, Math.max(24_000, 4 * (outputTokens ?? 8192))), effort: "low" as const } : {}),
      previous: selected.compacted && record && !legacy ? record.summary : undefined,
      outputTokens, prefillTimeoutMs: cfg.context?.checkpointPrefillTimeoutMs,
      idleTimeoutMs: cfg.context?.checkpointIdleTimeoutMs,
      onUsage: usage => deps.bookUsage({ botId: bot.id, botName: bot.name, threadId: `checkpoint-${threadId}-${randomUUID()}`,
        instanceId: instance.instanceId, driverKind: instance.driverKind, model: usage.model,
        input: usage.input ?? 0, output: usage.output ?? 0,
        ...(usage.cachedInput !== undefined ? { cachedInput: usage.cachedInput } : {}), costUsd: usage.costUsd ?? null,
        trigger: { kind: "bot", botId: bot.id } }, usage.input !== undefined && usage.output !== undefined, threadId),
    });
    if (nativeEvidence) {
      const previousBytes = record?.summary ? Buffer.byteLength(record.summary) : 0;
      const newCost = Math.ceil(Math.max(0, Buffer.byteLength(checkpoint.summary) - previousBytes) / 4);
      if (Math.max(nativeHistory ? nativeEvidence.reducibleTokens : 0, durableSavings) - newCost < minSavings) return;
    }
    if (!idle && !deps.isCurrent(bot.id, generation, threadId)) throw deps.stoppedError();
    controller.signal.throwIfAborted();
    const selection = native?.currentSelection(bot.id, threadId);
    if (native && (!selection || selection.instanceId !== instance.instanceId || (selection.model !== expectedSelection.model || selection.variant !== expectedSelection.variant || selection.effort !== expectedSelection.effort))) {
      if (manual) throw new Error("the selected model changed during summarization — please retry");
      return;
    }
    if (prefix !== JSON.stringify(sinceFreshStart(store.activePath(threadId)).slice(0, messages.length))) {
      if (manual) throw new Error("the conversation changed during summarization — please retry");
      return;
    }
    if (nativeEvidence && instance.readNativeContextEvidence?.(cursor as string, model)?.revision !== nativeEvidence.revision) {
      if (manual) throw new Error("the native exchange changed during summarization — please retry");
      return;
    }
    if (nativeHistory) {
      const nowTask = store.taskByThread(bot.id, threadId);
      if (!nowTask || nowTask.resumeCursors?.[instance.instanceId] !== cursor || nowTask.lastContextModel !== originalContextModel
        || instance.readNativeCheckpointHistory!(cursor as string, nativeSourceModel!, bot.id, controller.signal).fingerprint !== nativeHistory.fingerprint) {
        throw new Error("the native exchange changed during summarization — please retry");
      }
    }
    const compaction = { ...checkpoint, firstKeptId, foldedThroughId,
      ...(nativeSupplement ? { nativeSupplement: true as const } : {}),
      ...(nativeCoverage ? { sourceCoverage: nativeCoverage } : {}),
      tokensBefore: (nativeEvidence ? measurement?.tokens : nativeSupplement ? task.usage?.context?.tokens : measurement?.tokens) ?? Math.ceil(bytes / 4),
      by: manual ? "person" as const : "harness" as const };
    // Preview the same replay selection used on a cold restart. This is the portable
    // portion only; runner instruction/tool overhead and actual tokenization are unknown.
    const previewId = randomUUID();
    const preview = selectReplay([...context, { id: previewId, role: "assistant", text: "" }], {
      excludedIds, compaction: { ...compaction, id: previewId }, tools: replayToolCalls(messages, cfg.context),
    });
    const projection = preview.compacted ? {
      replayTokens: preview.inline.reduce((n, entry) => n + Math.ceil(Buffer.byteLength(entry.text) / 4), 0),
      keptEntries: preview.transcript.filter(entry => entry.id && entry.id !== previewId).length,
      foldedEntries: nativeSupplement ? 0 : fold?.folded.filter(entry => entry.id !== record?.id).length ?? 0,
      selection: expectedSelection,
    } : undefined;
    store.appendMessage(threadId, {
      role: "bot", kind: "compaction",
      compaction: { ...compaction, projection },
    }, { kind: "compaction.append", key: `${threadId}:${messages.at(-1)?.id}:${firstKeptId}` });
    // The checkpoint is portable and has not been sent to the next model yet; the old engine meter is no longer current.
    store.patchTask(bot.id, threadId, { lastContextModel: undefined, ...(task.usage ? { usage: { ...task.usage, context: undefined } } : {}) });
  } finally {
    if (attemptKey && controller.signal.aborted && attemptedNative.get(threadId) === attemptKey) attemptedNative.delete(threadId);
    idle?.removeEventListener("abort", stopIdle);
    if (compactionControllers.get(threadId)?.generation === generation) {
      compactionControllers.delete(threadId);
      if (!idle) { deps.watchdog().setCheckpointOwnsDeadline(threadId, false); deps.summarizing?.(threadId, false); }
    }
  }
}

  return {
    compactConversation,
    abort(threadId: string, generation: string, error: Error) {
      const compacting = compactionControllers.get(threadId);
      if (compacting?.generation === generation) compacting.controller.abort(error);
    },
  };
}

export type { CompactConversationInput } from "./native-conversation-compaction.ts";

export { foldBackstop } from "./native-conversation-compaction.ts";
