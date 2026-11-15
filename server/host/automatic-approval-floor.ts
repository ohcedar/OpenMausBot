import { serverLine } from "../server-lines.ts";
import { safetyFloorBlock, safetyFloorClears, shellCommandOfToolCall } from "../safety-floor-gate.ts";
import type { ReviewAction } from "../approval-review.ts";

export function automaticApprovalFloor(action: ReviewAction, language?: string): {
  decision: "deny" | "ask";
  reason: string;
  rule: string;
} | null {
  const command = shellCommandOfToolCall(action.arguments);
  const block = safetyFloorBlock(command);
  if (block) return { decision: "deny", reason: block.reason, rule: block.rule };
  if (!safetyFloorClears(command)) return {
    decision: "ask",
    reason: serverLine(language, "server.localReview.unreadableCommand"),
    rule: "unreadable",
  };
  return null;
}
