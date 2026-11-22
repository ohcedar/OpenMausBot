import { describe, expect, it } from "vitest";
import type { ProviderInstance } from "../contracts.ts";
import { createModelSelectionCheck } from "./model-selection.ts";

const provider = {
  driverKind: "antigravityAgent",
  models: { default: "auto", options: [{ id: "gemini-4-neon", variants: [{ id: "low", label: "Low" }, { id: "high", label: "High" }] }] },
  adapter: { capabilities: { modelVariants: true } },
} as unknown as ProviderInstance;
const check = createModelSelectionCheck({ getProvider: () => provider, changingInstance: () => false, modelRefusal: () => undefined });

describe("model selection across session and review purposes", () => {
  it("normalizes a bot-named thinking suffix before validating the offered session model", () => {
    expect(check({ instanceId: "anti", model: "gemini-4-neon-high" }, undefined, true, "session", true)).toEqual({ ok: true, selection: { instanceId: "anti", model: "gemini-4-neon", variant: "high" } });
  });
  it("retains an explicitly selected variant over the suffix", () => {
    expect(check({ instanceId: "anti", model: "gemini-4-neon-high", variant: "low" }, undefined, true, "session", true)).toEqual({ ok: true, selection: { instanceId: "anti", model: "gemini-4-neon", variant: "low" } });
  });
  it("does not silently substitute an unoffered exact reviewer model even for a bot-named request", () => {
    expect(check({ instanceId: "anti", model: "gemini-4-neon-high" }, undefined, true, "approval-review", true)).toEqual({ ok: false, status: 400, error: 'model "gemini-4-neon-high" is not offered by instance "anti"' });
    expect(check({ instanceId: "anti", model: "gemini-4-neon", variant: "high" }, undefined, true, "approval-review")).toEqual({ ok: true, selection: { instanceId: "anti", model: "gemini-4-neon", variant: "high" } });
  });
});
