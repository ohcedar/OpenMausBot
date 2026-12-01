import { CHAT_TOOL_LIMIT, type ToolBudget } from "../../shared/tool-budget.ts";
import { toolCountLimitFromError, learnToolCountLimit } from "../tool-count-limit.ts";
import type { ChatToolSession, ChatToolDefinition, TrimmedChatMcpServer, MergedChatMcpServers, SkippedChatMcpServer } from "./chat-mcp-tools.ts";

export function trimmedToolsNotice(trimmed: readonly TrimmedChatMcpServer[], limit: number | null = CHAT_TOOL_LIMIT): string | undefined {
  if (!trimmed.length) return undefined;
  const servers = trimmed.map(({ server, listed, of }) => `"${server}" listed ${listed} of ${of} tools`).join(", ");
  return `${servers} to fit the model's ${limit}-tool limit; the rest are left out of this turn.`;
}

function quotedList(names: readonly string[]): string {
  const quoted = names.map((name) => `"${name}"`);
  return quoted.length === 1 ? quoted[0]! : `${quoted.slice(0, -1).join(", ")} and ${quoted.at(-1)}`;
}

export function mergedServersNotice({ server, same }: MergedChatMcpServers): string {
  return `MCP ${same.length === 1 ? "server" : "servers"} ${quotedList(same)} ${same.length === 1 ? "connects" : "connect"} to the same address with the same sign-in as "${server}", so their tools are listed once, under "${server}".`;
}

export function searchedServersNotice(budget: ToolBudget): string | undefined {
  const names = budget.servers.filter((server) => !server.direct).map((server) => server.name);
  if (!names.length) return undefined;
  return `To fit the model's ${budget.limit}-tool limit, the tools of ${quotedList(names)} are reached through the tool search this turn.`;
}

/** What the tool limit did to a turn's servers, one line each. */
export function toolLimitNotices(session: Pick<ChatToolSession, "trimmed" | "budget">): string[] {
  return [trimmedToolsNotice(session.trimmed, session.budget.limit), searchedServersNotice(session.budget)].filter((line): line is string => line !== undefined);
}

/** After a provider refused a request for the limit its `error` names, learns that limit under `key` and lists the turn's
 * tools again within it, the runtime's own `runtime` definitions kept after them. The lines say what the limit did;
 * undefined when the refusal was for something else. */
export async function refitChatTools(session: ChatToolSession, error: unknown, key: string, runtime: readonly ChatToolDefinition[]): Promise<string[] | undefined> {
  const limit = toolCountLimitFromError(error);
  if (limit === undefined || limit >= session.definitions.length) return undefined;
  learnToolCountLimit(key, limit);
  console.warn(`chat-mcp: the model takes at most ${limit} tools; listing the turn's tools again within that`);
  const kept = session.definitions.filter((definition) => runtime.includes(definition));
  await session.refit(limit);
  session.definitions.push(...kept);
  return toolLimitNotices(session);
}

/** Between rounds, lists the tools of servers that finished starting in the background, the runtime's own `runtime`
 * definitions kept after them. Undefined when none did. */
export async function joinLateChatTools(session: ChatToolSession, runtime: readonly ChatToolDefinition[]): Promise<string[] | undefined> {
  const kept = session.definitions.filter((definition) => runtime.includes(definition));
  const lines = await session.join();
  if (lines !== undefined) session.definitions.push(...kept);
  return lines;
}

export function skippedServerNotice({ server, reason }: SkippedChatMcpServer): string {
  return `MCP server "${server}" was skipped for this turn: ${reason}`;
}

/** What the person hears about a turn's MCP servers before the model runs, one line each. */
export function chatToolNotices(session: Pick<ChatToolSession, "skipped" | "trimmed" | "budget"> & Partial<Pick<ChatToolSession, "merged">>): string[] {
  return [
    ...(session.merged ?? []).map(mergedServersNotice),
    ...session.skipped.map(({ server, reason }) => `MCP server "${server}" was skipped for this turn: ${reason}`),
    ...toolLimitNotices(session),
  ];
}

