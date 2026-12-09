import type { StepMeter } from "./opencode-context-meter.ts";

type Pulse = { tokens: number; estimated: boolean };
const bytes = (s: unknown) => typeof s === "string" ? Buffer.byteLength(s) : 0;

/** Context observations are not billing or compaction triggers. Rebase on the newest provider call, including cache hits,
 * then count only visible additions until the next observation. A terminal tool's result counts once, never its previews. */
export function contextPulse(input: { read: () => StepMeter | null; prompt: string; resume: boolean;
  now?: () => number; report: (pulse: Pulse) => void }) {
  const now = input.now ?? Date.now;
  const first = input.resume ? input.read() : null;
  let seq = first?.seq ?? -1, tokens = first?.tokens ?? 0;
  let extra = bytes(input.prompt);
  let lastProbe = input.resume ? now() : -Infinity, lastSent = 0, toolIds = new Set<string>(), lastMessage: string | undefined;
  const publish = (force = false) => {
    const projected = tokens + Math.ceil(extra / 4);
    // Native harness instructions and tool schemas are opaque. Do not show a partial prompt as the entire context.
    if (tokens && projected && (force || Math.abs(projected - lastSent) >= Math.max(128, Math.ceil(lastSent / 500)))) {
      input.report({ tokens: projected, estimated: extra > 0 || !tokens }); lastSent = projected;
    }
  };
  publish(true);
  return (u: { sessionUpdate?: string; messageId?: string; content?: unknown; rawOutput?: unknown; toolCallId?: string; status?: string }) => {
    const terminal = (u.sessionUpdate === "tool_call" || u.sessionUpdate === "tool_call_update") && (u.status === "completed" || u.status === "failed");
    const t = now();
    const boundary = (u.sessionUpdate === "agent_message_chunk" || u.sessionUpdate === "agent_thought_chunk") && typeof u.messageId === "string" && u.messageId !== lastMessage;
    if (boundary) lastMessage = u.messageId;
    if ((terminal || u.sessionUpdate === "tool_call" || boundary || (!tokens && (u.sessionUpdate === "agent_message_chunk" || u.sessionUpdate === "agent_thought_chunk"))) && t - lastProbe >= 750) {
      lastProbe = t;
      const measured = input.read();
      if (measured && measured.seq > seq) { seq = measured.seq; tokens = measured.tokens; extra = 0; publish(true); }
    }
    if (u.sessionUpdate === "agent_message_chunk" || u.sessionUpdate === "agent_thought_chunk") {
      const c = u.content as { type?: string; text?: string } | undefined;
      if (c?.type === "text") extra += bytes(c.text);
    }
    if (terminal && u.toolCallId && !toolIds.has(u.toolCallId)) {
      toolIds.add(u.toolCallId);
      if (toolIds.size > 2048) toolIds = new Set([...toolIds].slice(-1024));
      const shown = Array.isArray(u.content) ? u.content.reduce((sum, c) => sum + bytes(c?.content?.text ?? c?.text), 0) : 0;
      extra += shown || bytes(u.rawOutput);
    }
    publish();
  };
}
