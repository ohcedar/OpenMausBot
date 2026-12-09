import { expect, it, vi } from "vitest";
import { contextPulse } from "./context-pulse.ts";

it("rebases on exact provider steps, counts a tool result once and bounds native reads", () => {
  let at = 0;
  const report = vi.fn(), read = vi.fn(() => ({ seq: 5, tokens: 31_000 }));
  const pulse = contextPulse({ read, prompt: "tiny", resume: true, now: () => at, report });
  expect(report).toHaveBeenLastCalledWith({ tokens: 31_001, estimated: true });
  read.mockReturnValue({ seq: 6, tokens: 62_133 });
  at = 800;
  pulse({ sessionUpdate: "tool_call", toolCallId: "t1", status: "in_progress" });
  expect(report).toHaveBeenLastCalledWith({ tokens: 62_133, estimated: false });
  const end = { sessionUpdate: "tool_call_update", toolCallId: "t1", status: "completed", content: [{ type: "content", content: { type: "text", text: "a".repeat(16000) } }] };
  pulse(end);
  expect(report).toHaveBeenLastCalledWith({ tokens: 66_133, estimated: true });
  pulse(end);
  expect(report).toHaveBeenCalledTimes(3);
  for (let i = 0; i < 100; ++i) pulse({ sessionUpdate: "agent_message_chunk", messageId: "next", content: { type: "text", text: "x" } });
  expect(read).toHaveBeenCalledTimes(2);
  read.mockReturnValue({ seq: 7, tokens: 88_123 });
  at = 1600;
  pulse({ sessionUpdate: "tool_call", toolCallId: "t2" });
  expect(report).toHaveBeenLastCalledWith({ tokens: 88_123, estimated: false });
  pulse({ sessionUpdate: "agent_thought_chunk", messageId: "step", content: { type: "text", text: "y".repeat(4000) } });
  expect(report).toHaveBeenLastCalledWith({ tokens: 89_123, estimated: true });
});

it.each([false, true])("does not display a partial count until an actual native observation (resume=%s)", resume => {
  let at = 0;
  const report = vi.fn(), read = vi.fn<() => { seq: number; tokens: number } | null>(() => null);
  const pulse = contextPulse({ read, prompt: "a".repeat(4000), resume, now: () => at, report });
  pulse({ sessionUpdate: "agent_message_chunk", messageId: "m", content: { type: "text", text: "b".repeat(4000) } });
  expect(report).not.toHaveBeenCalled();
  read.mockReturnValue({ seq: 1, tokens: 45_000 });
  at = 800;
  pulse({ sessionUpdate: "tool_call", toolCallId: "tool" });
  expect(report).toHaveBeenLastCalledWith({ tokens: 45_000, estimated: false });
});
