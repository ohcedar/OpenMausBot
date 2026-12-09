import { useSyncExternalStore } from "react";
import type { RuntimeEvent } from "../../shared/runtime-events";
type Reading = { tokens: number; window?: number; estimated: boolean; instance: string; model: string };
type Entry = { turn: string; startedAt: string; model?: string; instance?: string; ended?: boolean; reading?: Reading };
const entries = new Map<string, Entry>(), listeners = new Map<string, Set<() => void>>();
const positive = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n > 0;
export function noteContextFrame(e: RuntimeEvent) {
  const id = e.threadId, turn = e.turnId;
  if (!turn) return;
  let s = entries.get(id);
  if (e.type === "turn.started" || (!s && (e.type === "session.started" || e.type === "context.projected" || e.type === "thread.token-usage.updated"))) {
    // A reconnect can replay the start of an already settled/older turn. Do
    // not resurrect that number or discard an early session/model announcement.
    if (s && (s.turn === turn || e.createdAt < s.startedAt)) return;
    entries.delete(id); entries.set(id, s = { turn, startedAt: e.createdAt });
    if (entries.size > 512) entries.delete(entries.keys().next().value!);
  }
  if (!s || s.turn !== turn || s.ended) return;
  const old = s.reading;
  if (e.type === "session.started") { s.model = e.model ?? undefined; s.instance = e.providerInstanceId; s.reading = undefined; }
  else if (e.type === "context.compacted" || e.type === "turn.completed" || e.type === "session.exited") {
    s.reading = undefined; s.ended = e.type !== "context.compacted";
  } else if (e.type === "thread.token-usage.updated" || e.type === "context.projected") {
    const explicit = e.type === "context.projected", tokens = explicit ? e.tokens : e.contextTokens;
    const model = (explicit ? e.model : e.contextModel) ?? s.model;
    const instance = e.providerInstanceId ?? s.instance;
    if (!positive(tokens) || !instance || !model) return;
    const window = (explicit ? e.window : e.contextWindow) ?? (old?.model === model && old.instance === instance ? old.window : undefined);
    s.reading = { tokens, window: positive(window) ? window : undefined, estimated: explicit && e.estimated, model, instance };
  }
  if (e.type === "turn.started" || old !== s.reading) for (const f of listeners.get(id) ?? []) f();
}
export function useLiveContext(thread?: string) {
  const key = thread ?? "";
  return useSyncExternalStore(f => {
    let set = listeners.get(key); if (!set) listeners.set(key, set = new Set());
    set.add(f); return () => { set.delete(f); if (!set.size) listeners.delete(key); };
  }, () => entries.get(key)?.reading, () => undefined);
}
