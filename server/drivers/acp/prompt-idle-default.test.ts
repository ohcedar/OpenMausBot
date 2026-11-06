import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_ACP_PROMPT_IDLE_MS, formatQuietLimit, promptIdleTimeoutMs } from "./quiet-status.ts";

afterEach(() => vi.unstubAllEnvs());

it("allows 30 minutes of ACP prompt silence by default", () => {
  vi.stubEnv("OPENMAUS_ACP_PROMPT_IDLE_TIMEOUT_MS", undefined);
  expect(DEFAULT_ACP_PROMPT_IDLE_MS).toBe(30 * 60_000);
  expect(promptIdleTimeoutMs()).toBe(30 * 60_000);
  expect(formatQuietLimit(promptIdleTimeoutMs())).toBe("30 min");
});

it.each([["250", 250], ["0", 0], ["invalid", 0]])("retains the explicit ACP silence override %s", (value, expected) => {
  vi.stubEnv("OPENMAUS_ACP_PROMPT_IDLE_TIMEOUT_MS", value);
  expect(promptIdleTimeoutMs()).toBe(expected);
});
