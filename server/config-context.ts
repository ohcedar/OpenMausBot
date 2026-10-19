import type { AppConfig } from "./config-types.ts";
import type { InstanceConfigMap } from "./contracts.ts";
import { z } from "zod";

export const contextSettingsSchema = z.object({
    /** Accepted for older configs; ordinary replay now preserves the full tail. */
    rebuildBytes: z.number().int().min(1_024).max(1_000_000).optional(),
    compactAt: z.number().positive().max(10_000_000).optional(),
    autoCompact: z.boolean().optional(),
    roomCompactAt: z.number().positive().max(10_000_000).optional(),
    checkpointOutputTokens: z.number().int().min(256).max(32_768).optional(),
    checkpointTailTokens: z.number().int().min(1).max(128_000).optional(),
    checkpointPrefillTimeoutMs: z.number().int().min(1_000).nullable().optional(),
    checkpointIdleTimeoutMs: z.number().int().min(1_000).optional(),
  });

export function applyCompatibleContextWindows(map: InstanceConfigMap, cfg: AppConfig): void {
  // Workspace overrides belong to this connection and endpoint, never to
  // a separate compatible account that happens to use the same model ID.
  const shared = map.openaiCompat;
  if (shared?.driver === "openai-compat" && cfg.openaiCompat?.contextWindows) {
    const current = typeof shared.config === "object" && shared.config !== null && !Array.isArray(shared.config) ? shared.config as Record<string, unknown> : {};
    const url = typeof current.url === "string" && current.url ? current.url : cfg.openaiCompat.url || "https://openrouter.ai/api/v1";
    const windows = cfg.openaiCompat.contextWindows[url.replace(/\/+$/, "")];
    if (windows && !Object.hasOwn(current, "contextWindows")) shared.config = { ...current, contextWindows: windows };
  }
}
