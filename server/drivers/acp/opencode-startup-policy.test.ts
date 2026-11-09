import { expect, it, vi } from "vitest";
import type { AcpSupport } from "./core.ts";

const captured = vi.hoisted(() => ({ support: null as AcpSupport | null }));
vi.mock("./core.ts", () => ({ createAcpDriver: (support: AcpSupport) => { captured.support = support; return {}; } }));
await import("./opencode-go.ts");
const { openCodePromptUnreachedModel } = await import("./opencode-unreached.ts");

it("keeps OpenCode post-dispatch automatic replay held without trusted no-start evidence", () => {
  expect(captured.support?.driverKind).toBe("opencodeGo");
  expect(captured.support?.promptUnreachedModel).toBeUndefined();
});

it("does not mistake the refusal classifier for proof that an agent loop never began", () => {
  const refusal = Object.assign(new Error("Internal error: ConnectionRefused: Unable to connect"), {
    code: -32603, data: { service: "session", errorName: "APIError" },
  });
  expect(openCodePromptUnreachedModel(refusal)).toBe(true);
  expect(captured.support?.promptUnreachedModel?.(refusal)).not.toBe(true);
});
