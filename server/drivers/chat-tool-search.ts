import { CALL_TOOL, DESCRIBE_TOOL, SEARCH_LIMIT_DEFAULT, SEARCH_TOOL, bm25Ranker, isDirectoryTool, oneLine, toolSearchMatch, type CatalogTool } from "../mcp-directory.ts";
import { FIND_TOOL, USE_TOOL } from "./agents-bridge.ts";
import { interruptibleDelay } from "./retry.ts";
import type { ChatMcpClient, ChatToolDefinition, ChatToolResult, RegisteredTool, SkippedChatMcpServer } from "./chat-mcp-tools.ts";

type DiscoveryRoute = { call: string; arguments?: Record<string, unknown> };
export type DiscoverySource = { index: number; catalog: CatalogTool[]; originals: Map<string, string>; routes: Map<string, string>; deferred: boolean };

export const CHAT_TOOL_SEARCH = "search_available_tools";
export const CHAT_TOOL_DISCOVERY_PROMPT =
  `\nUse ${CHAT_TOOL_SEARCH} to find tools across integrations. If only server searches are offered, each covers that server. Discovery grants no extra permissions.`;
export const CHAT_TOOL_SEARCH_DEFINITION: ChatToolDefinition = {
  type: "function",
  function: {
    name: CHAT_TOOL_SEARCH,
    description: "Find tools across this turn's integrations, including connected apps such as Gmail. Search by task or tool name before choosing a browser workaround or asking for access. Results show how to call a match and whether any catalogs are still starting or failed.",
    parameters: { type: "object", properties: { query: { type: "string", description: "The app and action, e.g. search Gmail messages." } }, required: ["query"], additionalProperties: false },
  },
};
const SEARCH_STARTUP_WAIT_MS = 2_000;

type SearchContext = {
  signal: AbortSignal;
  settled: readonly Promise<unknown>[];
  pendingLayout(): Promise<{ catalogSources: readonly DiscoverySource[]; registered: ReadonlyMap<string, RegisteredTool>; snapshot: readonly unknown[] }>;
  skipped: readonly SkippedChatMcpServer[];
  startedAt: ReadonlyArray<ChatMcpClient | undefined>;
  run(tool: RegisteredTool, input: Record<string, unknown>, signal: AbortSignal): Promise<ChatToolResult>;
  servers: readonly string[];
  isConnector(index: number): boolean;
  settledMount(index: number): boolean;
  cancelled(): Error;
};

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function createChatToolSearch(context: SearchContext) {
  const { signal, settled, pendingLayout, skipped, startedAt, run, servers, isConnector, settledMount, cancelled } = context;
  return async (args: Record<string, unknown>, callSignal: AbortSignal): Promise<ChatToolResult> => {
    const query = typeof args.query === "string" ? args.query.trim() : "";
    if (!query || query.length > 1_000) return { ok: false, text: `${CHAT_TOOL_SEARCH} needs a short "query" describing the app and action.` };
    const searching = AbortSignal.any([signal, callSignal]);
    const pending = settled.filter((_, index) => !settledMount(index));
    if (pending.length) {
      const wait = interruptibleDelay(SEARCH_STARTUP_WAIT_MS, searching);
      try { await Promise.race([Promise.all(pending), wait.promise]); }
      finally { wait.cancel(); }
    }
    if (searching.aborted) throw cancelled();

    // Calls in the current model batch still use the catalog sent with that request.
    const state = await pendingLayout();
    const discovered = new Map<CatalogTool, { server: string; run: DiscoveryRoute; describe?: DiscoveryRoute }>();
    const followUp: Array<{ server: string; run: DiscoveryRoute; describe?: DiscoveryRoute; execute?: DiscoveryRoute }> = [];
    const catalogIssues: Array<{ server: string; reason: string }> = [];
    const delegated: Array<Promise<{ server: string; matches: unknown[]; failed?: boolean }>> = [];
    const route = (routes: Map<string, string>, deferred: boolean, name: string, input?: Record<string, unknown>): DiscoveryRoute => deferred
      ? { call: routes.get(CALL_TOOL)!, arguments: { name, arguments: input ?? {} } }
      : { call: routes.get(name)!, ...(input ? { arguments: input } : {}) };
    for (const { index, catalog, originals, routes, deferred } of state.catalogSources) {
      const server = servers[index]!;
      const client = startedAt[index]!;
      if (!client.available) {
        catalogIssues.push({ server, reason: "This integration's tool session closed. Retry in a new turn." });
        continue;
      }
      const connector = isConnector(index);
      const connectorStatus = connector ? client.connectorCatalogStatus : undefined;
      if (connectorStatus) catalogIssues.push({
        server,
        reason: connectorStatus === "refused"
          ? "The Connected Apps service refused this bot's catalog request. Check the bot's Connected Apps access and the workspace's Connected Apps settings."
          : "The Connected Apps service did not answer its catalog request. Retry shortly. This does not indicate a disconnected account.",
      });
      const remoteSearch = state.registered.get(originals.get(SEARCH_TOOL) ?? "");
      const agentsSearch = state.registered.get(originals.get(FIND_TOOL) ?? "");
      const localSearch = remoteSearch?.searched && remoteSearch.client.catalogFingerprint ? remoteSearch : agentsSearch?.agents ? agentsSearch : undefined;
      if (localSearch) {
        delegated.push((async () => {
          const input = { query };
          if (!localSearch.schema(input)) return { server, matches: [], failed: true };
          const result = await run(localSearch, input, searching);
          if (!result.ok) return { server, matches: [], failed: true };
          const describe = localSearch.agents ? undefined : routes.get(DESCRIBE_TOOL);
          try {
            const payload: unknown = JSON.parse(result.text);
            if (!object(payload) || !Array.isArray(payload.matches)) return { server, matches: [], failed: !localSearch.agents };
            const matches = payload.matches;
            return { server, matches: matches.slice(0, SEARCH_LIMIT_DEFAULT).flatMap((match: unknown) => {
              if (!object(match) || typeof match.name !== "string" || match.name.length > 1_000) return [];
              const name = match.name;
              const args = { name };
              const invoke = { name, arguments: {} };
              const run = localSearch.agents ? route(routes, deferred, USE_TOOL, invoke) : route(routes, false, CALL_TOOL, invoke);
              return [{ server, name, description: oneLine(match.description, 200), input: oneLine(match.input, 300),
                run,
                ...(describe ? { describe: { call: describe, arguments: args } } : {}),
                ...(localSearch.agents ? { inputSchema: match.inputSchema } : {}),
              }];
            }) };
          } catch {
            return { server, matches: [], failed: !localSearch.agents };
          }
        })());
      }
      if (connector && originals.has("COMPOSIO_SEARCH_TOOLS")) {
        const toolNames = { describe: "COMPOSIO_GET_TOOL_SCHEMAS", execute: "COMPOSIO_MULTI_EXECUTE_TOOL" };
        followUp.push({
          server,
          run: route(routes, deferred, "COMPOSIO_SEARCH_TOOLS", { queries: [{ use_case: query }] }),
          ...(originals.has(toolNames.describe) ? { describe: route(routes, deferred, toolNames.describe) } : {}),
          ...(originals.has(toolNames.execute) ? { execute: route(routes, deferred, toolNames.execute) } : {}),
        });
      }
      for (const tool of catalog) {
        if ((remoteSearch?.searched && isDirectoryTool(tool.name)) || (agentsSearch?.agents && (tool.name === FIND_TOOL || tool.name === USE_TOOL))) continue;
        if (connector && tool.name === "COMPOSIO_SEARCH_TOOLS") continue;
        discovered.set(tool, { server, run: route(routes, deferred, tool.name), ...(deferred ? { describe: { call: routes.get(DESCRIBE_TOOL)!, arguments: { name: tool.name } } } : {}) });
      }
    }
    const local = await bm25Ranker(query, [...discovered.keys()], SEARCH_LIMIT_DEFAULT);
    const remote = await Promise.all(delegated);
    if (searching.aborted) throw cancelled();
    const matches = [
      ...local.map((tool) => ({ ...toolSearchMatch(tool), ...discovered.get(tool)! })),
      ...remote.flatMap((row) => row.matches).slice(0, SEARCH_LIMIT_DEFAULT),
    ];
    const initializing = servers.flatMap((server, index) => !state.snapshot[index] ? [server] : []);
    const unavailable = [
      ...skipped.map(({ server, reason }) => ({ server, reason: `${reason}. Check the integration's setup and retry in a new turn.` })),
      ...catalogIssues,
      ...remote.filter((row) => row.failed).map(({ server }) => ({ server, reason: "Catalog search failed. Retry this search or check the integration's setup." })),
    ];
    return { ok: true, ...(initializing.length ? { initializing: true } : {}), text: JSON.stringify({
      status: initializing.length || unavailable.length || followUp.length ? "partial" : matches.length ? "matched" : "no_match",
      matches,
      ...(initializing.length ? { initializing, retry: `Search again with ${CHAT_TOOL_SEARCH} if the desired tool is missing. These catalogs have not finished starting.` } : {}),
      ...(unavailable.length ? { unavailable } : {}),
      ...(followUp.length ? { connectedAppSearch: followUp, connectionStatus: "For a missing app operation or to verify the account connection, try connectedAppSearch before switching to browser or asking for help." } : {}),
      next: "Call the exact function in run.call. Fill the innermost empty arguments object with the tool's inputs, or pass the inputs directly if no wrapper is shown. Use describe for the full schema when provided. Search results do not grant access.",
    }) };
  };
}
