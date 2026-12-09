import type { ModelCatalog, ProviderInstance } from "./contracts.ts";
import { typedOpenCodeModel } from "../shared/opencode-model-id.ts";
import { decodeInjectId } from "./drivers/local-inject.ts";
import { modelContextWindow } from "./model-context-window.ts";
import type { TaskRecord } from "./store.ts";

export const DEFAULT_CONTEXT_WINDOW = 128_000;
const positive = (n: number | null | undefined): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

export function catalogContextWindowFor(model: string | undefined, catalog?: ModelCatalog): number | undefined {
  const injected = decodeInjectId(model);
  const nativeId = typedOpenCodeModel(model) ?? (injected ? `${injected.host}/${injected.model}` : undefined);
  const declared = catalog?.options.find((option) => option.id === model)?.contextWindow
    ?? (nativeId ? catalog?.options.find((option) => option.id === nativeId)?.contextWindow : undefined);
  return positive(declared) ? declared : undefined;
}

export function knownContextWindowFor(model: string | undefined, catalog?: ModelCatalog, reported?: number): number | undefined {
  if (positive(reported)) return reported;
  const declared = catalogContextWindowFor(model, catalog);
  if (declared) return declared;
  const inferred = model ? modelContextWindow(model) : undefined;
  return positive(inferred) ? inferred : undefined;
}

export function contextWindowFor(model: string | undefined, catalog?: ModelCatalog, reported?: number): number {
  return knownContextWindowFor(model, catalog, reported) ?? DEFAULT_CONTEXT_WINDOW;
}

export function modelContextReading(task: Pick<TaskRecord, "lastContextModel" | "rewound" | "usage"> | undefined, instanceId: string, model: string | null | undefined) {
  return task?.lastContextModel === `${instanceId}:${model}` && !task.rewound ? task.usage?.context : undefined;
}

/** Compatible usage snapshots can outlive a changed endpoint override;
 * an explicit current serving capacity wins. If none was discovered, keep a
 * matched provider report instead of inventing a model-name/default window. */
export function compactionContextWindow(model: string, instance: Pick<ProviderInstance, "driverKind" | "models">, reported?: number): number {
  return (instance.driverKind === "openai-compat" ? catalogContextWindowFor(model, instance.models) : undefined)
    ?? contextWindowFor(model, instance.models, reported);
}

/** A "meter" reading (an ACP agent's own usage_update) is shown only; it never times OpenMausBot's compaction. */
export function compactionReading<T>(capabilities: { contextReading?: "meter" } | undefined, reading: T | undefined): T | undefined {
  return capabilities?.contextReading === "meter" ? undefined : reading;
}

/** The context a thread's last turn on this engine and model reported, the reading compaction times its folds by. */
export function lastContextReading(instance: { instanceId: string; adapter: { capabilities: { contextReading?: "meter" } } }, model: string | undefined, task: Pick<TaskRecord, "lastContextModel" | "rewound" | "usage">) {
  return compactionReading(instance.adapter.capabilities, task.lastContextModel === `${instance.instanceId}:${model}` && !task.rewound ? task.usage?.context : undefined);
}

/** Leave headroom even for a small local model: an 8k floor would make compaction unreachable on an 8k window. */
export function compactBudget(window: number, compactAt?: number, nativeCompactAt?: number): number {
  if (!positive(window)) throw new Error("invalid model context window");
  const configured = positive(compactAt) ? (compactAt < 1 ? window * compactAt : compactAt) : window * 0.8;
  return Math.max(1, Math.floor(Math.min(configured, window * 0.9, positive(nativeCompactAt) ? nativeCompactAt * 0.9 : Infinity)));
}

export function shouldCompact(input: { contextTokens?: number; estimatedBytes: number; budget: number; floor?: number; window: number; nativeCompactAt?: number }): boolean {
  // Summed input across tool rounds is NOT a context-window measurement.
  const size = positive(input.contextTokens) ? input.contextTokens : Math.ceil(input.estimatedBytes / 4);
  const ceiling = compactBudget(input.window, input.window, input.nativeCompactAt);
  const threshold = Math.min(ceiling, positive(input.floor) ? Math.max(input.budget, input.floor * 1.25) : input.budget);
  return size >= threshold;
}
