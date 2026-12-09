import { spawn, type ChildProcess } from "node:child_process";
import { closeSync, mkdirSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { readRegistry } from "./testing/registry.ts";
import { launchVerificationServer, runControlOmb, verificationServerEnvironment } from "../scripts/control-omb.ts";
import { CONVERSATION_CHECKPOINT_PREFIX, DEFAULT_REBUILD_BYTES } from "./context-rebuild.ts";
import { waitForExit } from "./testing/cleanup.ts";

const MODEL = "fixture/context";
const CURRENT_MODEL = "fixture/new-context";
const REPORTED_WINDOW = 200_000;
const FIXTURE_PROSE = "Keep the quarterly report in the shared folder and name charts after their source tables.";
// Long enough that three exchanges are a few hundred tokens of transcript.
const LINE = "Keep the quarterly report in the shared folder, name each chart after its source table, and say which figures changed since the last draft. ";
const ASKS = ["FIRST", "SECOND", "THIRD", "FOURTH"].map((label) => `${label} ${LINE}${LINE}`.trimEnd());

let url = "";
let usageFile = "";
let updatesFile = "";
let promptFile = "";
let fixtureDataDir = "";
let fixtureLogPath = "";

// Memory capture uses the same fake engine asynchronously; inspect the latest conversation prompt, not a later background job.
function conversationPrompt(): string {
  const prompts = readFileSync(promptFile, "utf8").trim().split("\n").map(line =>
    (JSON.parse(line) as Array<{ text?: string }>).map(block => block.text).join("\n"));
  const prompt = prompts.findLast(text => !/^You are the (?:CAPTURE|ORGANIZE|TIDY|DREAM) step of a memory system/.test(text));
  if (!prompt) throw new Error("No conversation prompt recorded");
  return prompt;
}

const control = (...args: string[]) => runControlOmb([...args, "--url", url]) as Promise<any>;
const api = async (method: string, path: string, body?: unknown) => {
  const response = await fetch(url + path, {
    method, headers: { "content-type": "application/json", origin: url },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(30_000),
  });
  return { status: response.status, body: await response.json() as any };
};
/** What the agent reports before each prompt result: nothing, or these sizes. */
const reports = (...used: number[]) => writeFileSync(usageFile, JSON.stringify(used));
const acpBot = async (name: string) => {
  const { bot } = await control("new-bot", "--name", name);
  await control("set-model", "--bot", bot.id, "--instance", "opencodeGo", "--model", MODEL);
  return bot as { id: string; activeTaskId: string };
};
const taskOf = async (bot: { id: string; activeTaskId: string }) => (await api("GET", "/api/bots")).body.bots
  .find((entry: any) => entry.id === bot.id).tasks.find((entry: any) => entry.threadId === bot.activeTaskId);

/** One fresh 1:1 conversation of four asks: how many compaction records it
 * holds after each, and the context the conversation shows at the end. */
async function conversation(name: string, ...used: number[]) {
  reports(...used);
  const bot = await acpBot(name);
  const original = (await api("GET", `/api/threads/${bot.activeTaskId}/messages?limit=100`)).body.messages as any[];
  const originalIds = new Set(original.map((message) => message.id));
  const compactions: number[] = [];
  for (const text of ASKS) {
    await control("send", "--bot", bot.id, "--task", bot.activeTaskId, "--text", text);
    expect((await control("wait", "--bot", bot.id, "--task", bot.activeTaskId, "--timeout", "30")).status).toBe("settled");
    const messages = (await api("GET", `/api/threads/${bot.activeTaskId}/messages?limit=100`)).body.messages as any[];
    compactions.push(messages.filter((message) => message.kind === "compaction").length);
  }
  const messages = (await api("GET", `/api/threads/${bot.activeTaskId}/messages?limit=100`)).body.messages as any[];
  return { compactions, context: (await taskOf(bot)).usage?.context, checkpoint: messages.findLast((message) => message.kind === "compaction"),
    originalHistoryPreserved: original.every((before) => messages.some((after) => after.id === before.id && after.text === before.text)),
    userTexts: messages.filter((message) => message.role === "user" && !originalIds.has(message.id)).map((message) => message.text),
    prompt: conversationPrompt() };
}

async function withAcpServer(run: () => Promise<void>, accelerateIdle = false): Promise<void> {
  const fixture = await launchVerificationServer();
  const { dataDir, logPath } = fixture.info;
  let server: ChildProcess | undefined;
  try {
    url = fixture.info.url;
    fixtureDataDir = dataDir;
    fixtureLogPath = logPath;
    usageFile = join(dataDir, "acp-usage.json");
    updatesFile = join(dataDir, "acp-updates.json");
    const acpDump = join(dataDir, "acp");
    promptFile = `${acpDump}.prompt-history.jsonl`;
    reports();
    writeFileSync(updatesFile, "[]");
    // Never discover the person's own CLI or home.
    await waitForExit(fixture.child, { signal: "SIGTERM" });
    const configPath = join(dataDir, "config.json");
    const config = JSON.parse(readFileSync(configPath, "utf8"));
    config.instances.opencodeGo = {
      driver: "opencodeGo", displayName: "Context fixture",
      config: { cli: fileURLToPath(new URL("./testing/fake-acp-cli.ts", import.meta.url)) },
      environment: { OPENCODE_CONFIG_CONTENT: JSON.stringify({ provider: { fixture: { npm: "@ai-sdk/openai-compatible", options: { baseURL: "http://127.0.0.1:9/v1" }, models: { context: { name: "Context fixture", limit: { context: REPORTED_WINDOW } }, "new-context": { name: "New context fixture", limit: { context: 1_048_576 } } } } } }), FAKE_ACP_SESSION_ID: "ses_fixture_native", FAKE_ACP_DISTINCT_PROCESS_SESSIONS: "1", FAKE_ACP_MODELS: MODEL + "," + CURRENT_MODEL, FAKE_ACP_USAGE_UPDATES_FILE: usageFile, FAKE_ACP_UPDATES_FILE: updatesFile,
        FAKE_ACP_DUMP: acpDump, FAKE_ACP_DUMP_PROMPT: "1", FAKE_ACP_TEXT_REPLY: FIXTURE_PROSE },
    };
    writeFileSync(configPath, JSON.stringify(config));
    const log = openSync(logPath, "a", 0o600);
    server = spawn(process.execPath, ["--experimental-strip-types", fileURLToPath(new URL("./index.ts", import.meta.url))], {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      env: { ...verificationServerEnvironment({}, dataDir, Number(new URL(url).port)), ...(accelerateIdle ? { OMB_WARM_SUMMARY_TIME_SCALE: "0.025" } : {}) }, stdio: ["ignore", log, log],
    });
    closeSync(log);
    await expect.poll(async () => {
      try { return (await fetch(url + "/api/health", { signal: AbortSignal.timeout(1_000) })).ok; } catch { return false; }
    }, { timeout: 20_000 }).toBe(true);
    await run();
  } finally {
    await waitForExit(server, { signal: "SIGTERM" });
    await fixture.close();
  }
}

it("reports ACP context but times a portable checkpoint from actual transcript and settings", () => withAcpServer(async () => {
  // Default 80% threshold; a few hundred tokens of transcript never folds, whatever the agent reports.
  const quiet = await conversation("Quiet agent");
  const full = await conversation("Nearly full agent", 190_000);
  expect(quiet.compactions).toEqual([0, 0, 0, 0]);
  expect(full.compactions).toEqual(quiet.compactions);
  expect(quiet.context).toBeUndefined();
  expect(full.context).toEqual({ tokens: 190_000, window: REPORTED_WINDOW });

  // A low threshold folds the source, regardless of the engine meter.
  expect((await api("PATCH", "/api/config", { context: { compactAt: 100 } })).status).toBe(200);
  const folded = await conversation("Quiet agent, low threshold");
  const empty = await conversation("Nearly empty agent, low threshold", 10);
  expect(folded.compactions).toEqual([0, 0, 0, 1]);
  expect(empty.compactions).toEqual(folded.compactions);
  expect(folded.context).toBeUndefined();
  expect(empty.context).toEqual({ tokens: 10, window: REPORTED_WINDOW });
  for (const result of [folded, empty]) {
    expect(result.originalHistoryPreserved).toBe(true);
    expect(result.userTexts).toEqual(ASKS);
    expect(result.checkpoint).toMatchObject({ compaction: { format: "prose", summary: FIXTURE_PROSE } });
    expect(result.checkpoint.compaction.projection.foldedEntries).toBeGreaterThan(0);
    expect(result.checkpoint.compaction.projection.keptEntries).toBeGreaterThan(0);
    expect(result.prompt).toContain(ASKS.at(-1));
  }
}), 180_000);

it("shows a manual compact no-op notice for a single routine turn without rewriting its history", () => withAcpServer(async () => {
  reports();
  const bot = await acpBot("Routine checkpoint fixture");
  const created = await api("POST", "/api/routines", { name: "Fixture chart check", botId: bot.id, prompt: "Check the synthetic chart.", enabled: false,
    schedule: { type: "interval", everyMinutes: 60, anchorAt: Date.now() + 86_400_000 } });
  expect(created.status).toBe(201);
  const started = await api("POST", `/api/routines/${created.body.routine.id}/run`);
  expect(started.status).toBe(201);
  const run = async () => (await api("GET", "/api/routines")).body.runs.find((row: any) => row.id === started.body.run.id);
  await expect.poll(async () => (await run())?.status, { timeout: 20_000 }).toBe("completed");
  const threadId = (await run()).threadId;
  const messages = async () => (await api("GET", `/api/threads/${threadId}/messages?limit=100`)).body.messages as any[];
  const before = await messages();
  expect(before.some(message => message.role === "bot" && message.kind === "text")).toBe(true);
  const original = before.map(({ id, role, kind, text }) => ({ id, role, kind, text }));
  expect((await api("POST", `/api/bots/${bot.id}/compact`, { threadId })).status).toBe(202);
  await expect.poll(async () => (await messages()).some(message => message.kind === "activity" && message.tool?.name?.includes("Nothing older can be compacted")), { timeout: 15_000 }).toBe(true);
  const after = await messages();
  expect(after.filter(message => message.kind === "compaction")).toEqual([]);
  expect(after.slice(0, before.length).map(({ id, role, kind, text }) => ({ id, role, kind, text }))).toEqual(original);
}), 120_000);

it("compacts an entire settled native routine exchange without dropping its visible history, and rebuilds on the next turn", () => withAcpServer(async () => {
  reports(81_891);
  const bot = await acpBot("Native routine fixture");
  const created = await api("POST", "/api/routines", { name: "Fixture native chart check", botId: bot.id, prompt: "Check the synthetic chart.", enabled: false,
    schedule: { type: "interval", everyMinutes: 60, anchorAt: Date.now() + 86_400_000 } });
  expect(created.status).toBe(201);
  const started = await api("POST", `/api/routines/${created.body.routine.id}/run`);
  expect(started.status).toBe(201);
  const run = async () => (await api("GET", "/api/routines")).body.runs.find((row: any) => row.id === started.body.run.id);
  await expect.poll(async () => (await run())?.status, { timeout: 20_000 }).toBe("completed");
  const threadId = (await run()).threadId;
  const storedTask = () => readRegistry(fixtureDataDir).bots.find((b: any) => b.id === bot.id)?.tasks?.find((t: any) => t.threadId === threadId);
  const messages = async () => (await api("GET", `/api/threads/${threadId}/messages?limit=100`)).body.messages as any[];
  const before = await messages();
  expect(before.some(message => message.role === "bot" && message.kind === "text")).toBe(true);
  expect(before.filter(message => message.role === "user").length).toBeLessThan(2);
  const cursor = storedTask()?.resumeCursors?.opencodeGo;
  expect(cursor).toMatch(/^ses_fixture_native/);
  expect(storedTask()?.lastContextModel).toBe(`opencodeGo:${MODEL}`);
  expect((await api("PATCH", `/api/bots/${bot.id}/tasks/${threadId}`, { modelSelection: { instanceId: "opencodeGo", model: CURRENT_MODEL }, requireAvailableModel: true })).status).toBe(200);
  const wireTask = async () => (await api("GET", "/api/bots")).body.bots.find((b:any) => b.id === bot.id).tasks.find((t:any) => t.threadId === threadId);
  expect((await wireTask())?.modelSelection?.model).toBe(CURRENT_MODEL);
  expect((await wireTask())?.usage?.context).toBeUndefined();
  expect(storedTask()?.resumeCursors?.opencodeGo).toBe(cursor);
  const dir = join(fixtureDataDir, ".local", "share", "opencode"); mkdirSync(dir, { recursive: true });
  const dbPath = join(dir, "opencode.db");
  const db = new DatabaseSync(dbPath);
  db.exec(`CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_updated INTEGER,time_idle INTEGER,time_busy INTEGER,time_compacting INTEGER,revert TEXT);
    CREATE TABLE session_message(id TEXT PRIMARY KEY,session_id TEXT,seq INTEGER,type TEXT,data TEXT);`);
  db.prepare("INSERT INTO session_v2 VALUES(?, ?, ?, 1, 1, NULL, NULL, NULL)").run(String(cursor), "2.0.32", JSON.stringify({ providerID: "fixture", id: "context" }));
  for (const [seq, type, data] of [
    [1, "user", { text: "Native chart canary from routine; preserve the source table.", files: [] }],
    [2, "assistant", { content: [{ type: "tool", name: "fixture_read", state: { status: "completed", input: { file: "chart.txt" }, content: [{ type: "text", text: "Native tool result canary: chart is blue." }] } }, { type: "text", text: FIXTURE_PROSE }] }],
    [3, "idle", { outcome: "succeeded" }],
  ] as const) db.prepare("INSERT INTO session_message VALUES(?, ?, ?, ?, ?)").run("msg-" + seq, String(cursor), seq, type, JSON.stringify(data));
  db.close();
  const nativeBefore = readFileSync(dbPath);
  expect((await api("POST", `/api/bots/${bot.id}/compact`, { threadId })).status).toBe(202);
  await expect.poll(async () => (await messages()).find(message => message.compaction?.nativeSupplement), { timeout: 15_000 }).toBeTruthy();
  const result = (await messages()).find(message => message.compaction?.nativeSupplement);
  expect(result.compaction).toMatchObject({ format: "prose", summary: FIXTURE_PROSE, nativeSupplement: true, foldedThroughId: "", by: "person", tokensBefore: 81_891, sourceCoverage: "with-native-receipts", projection: {foldedEntries:0, selection:{instanceId:"opencodeGo",model:CURRENT_MODEL}} });
  expect(result.compaction.projection.replayTokens).toBeGreaterThan(0);
  const compactPrompt = readFileSync(promptFile, "utf8").split("\n").filter(Boolean).map(line => (JSON.parse(line) as Array<{text?: string}>).map(part => part.text).join("\n")).find(text => text.startsWith("Produce a checkpoint") && text.includes("Native chart canary"));
  expect(compactPrompt).toContain("Native tool result canary");
  expect(readFileSync(dbPath)).toEqual(nativeBefore);
  await expect.poll(() => storedTask()?.usage?.context).toBeUndefined();
  const visible = (rows: any[]) => rows.map(({ id, role, kind, text }) => ({ id, role, kind, text }));
  expect(visible((await messages()).slice(0, before.length))).toEqual(visible(before));
  await expect.poll(async () => (await api("GET", "/api/bots")).body.bots.find((b:any) => b.id === bot.id).tasks.find((t:any) => t.threadId === threadId)?.busy).toBe(false);
  reports(1_234);
  const followUp = "Continue after the native routine checkpoint.";
  expect((await api("POST", `/api/bots/${bot.id}/messages`, { threadId, text: followUp })).status).toBe(202);
  await expect.poll(async () => (await api("GET", "/api/bots")).body.bots.find((b:any) => b.id === bot.id).tasks.find((t:any) => t.threadId === threadId)?.busy, {timeout: 15_000}).toBe(false);
  expect(conversationPrompt()).toContain(CONVERSATION_CHECKPOINT_PREFIX);
  expect(conversationPrompt()).toContain(followUp);
  expect(storedTask()?.appliedCompactionId).toBe(result.id);
  expect(storedTask()?.resumeCursors?.opencodeGo).not.toBe(cursor);
  expect(storedTask()?.lastContextModel).toBe(`opencodeGo:${CURRENT_MODEL}`);
  expect((await wireTask())?.usage?.context).toEqual({ tokens: 1_234, window: REPORTED_WINDOW });
  expect(readFileSync(dbPath)).toEqual(nativeBefore);
}), 120_000);

it("preserves a long OpenCode transcript and continues from a portable manual checkpoint", () => withAcpServer(async () => {
  reports(REPORTED_WINDOW / 2);
  const bot = await acpBot("Checkpoint replay");
  const threadId = bot.activeTaskId;
  const wait = () => expect.poll(async () => (await taskOf(bot)).busy, { timeout: 15_000 }).toBe(false);
  const send = async (text: string) => {
    expect((await api("POST", `/api/bots/${bot.id}/messages`, { threadId, text })).status).toBe(202);
    await wait();
  };
  const messages = async () => (await api("GET", `/api/threads/${threadId}/messages?limit=100`)).body.messages as any[];
  const longText = LINE.repeat(Math.ceil(1_400 / LINE.length));
  for (let index = 0; index < Math.ceil(DEFAULT_REBUILD_BYTES / Buffer.byteLength(longText)) + 1; index++) {
    await send(`Source ${index}: ${longText}`);
  }
  const before = await messages();
  expect((await taskOf(bot)).usage?.context.window).toBe(REPORTED_WINDOW);
  expect((await api("POST", `/api/bots/${bot.id}/compact`, { threadId })).status).toBe(202);
  await wait();
  const attempted = await messages();
  expect(attempted.filter(message => message.kind === "compaction")).toHaveLength(1);
  expect(attempted.at(-1)).toMatchObject({ kind: "compaction", compaction: { format: "prose", summary: FIXTURE_PROSE, by: "person" } });
  const content = (rows: any[]) => rows.map(({ id, parentId, kind, role, text }) => ({ id, parentId, kind, role, text }));
  expect(content(attempted.slice(0, before.length))).toEqual(content(before));
  const followUp = "Continue after the portable checkpoint.";
  await send(followUp);
  const prompt = conversationPrompt();
  expect(prompt).toContain(CONVERSATION_CHECKPOINT_PREFIX);
  expect(prompt).toContain(FIXTURE_PROSE);
  expect(prompt).toContain(followUp);
  const after = await messages();
  expect(after.slice(0, before.length).map(message => message.id)).toEqual(before.map(message => message.id));
  expect(after.findLast(message => message.role === "bot" && message.kind === "text")?.turnSucceeded).toBe(true);
}), 120_000);

it("does not start a room member on a fresh session because its engine reports a nearly full context", () => withAcpServer(async () => {
  // 95%: above the 90% at which a room resets a member whose reading it trusts.
  reports(190_000);
  const bot = await acpBot("Editor");
  const room = (await control("new-channel", "--name", "Edit bay", "--members", bot.id)).channel as { id: string; activeTaskId: string };
  const group = async () => (await api("GET", "/api/bots?messages=0")).body.groups.find((entry: any) => entry.id === room.id);
  const send = async (text: string) => {
    await control("send-channel", "--channel", room.id, "--text", `@Editor ${text}`);
    expect((await control("wait", "--channel", room.id, "--timeout", "30")).status).toBe("settled");
  };
  await send("Cut the intro.");
  await send("Trim the middle.");
  const messages = (await api("GET", `/api/threads/${room.activeTaskId}/messages?limit=100`)).body.messages as any[];
  expect(messages.filter((message) => message.role === "bot" && message.kind === "text")).toHaveLength(2);
  expect(messages.filter((message) => message.kind === "activity" && /compacted/.test(message.tool?.name ?? ""))).toEqual([]);
  expect((await group()).memberContext ?? null).toBeNull();
  expect((await api("POST", `/api/groups/${room.id}/members/${bot.id}/compact`, {})).status).toBe(409);
}), 120_000);

it("shows an agent's plan in the chat as activity only once plan lines are switched on", () => withAcpServer(async () => {
  writeFileSync(updatesFile, JSON.stringify([{ update: { sessionUpdate: "plan", entries: [
    { content: "Read the brief", priority: "high", status: "in_progress" },
    { content: "Write the tests", priority: "medium", status: "pending" },
  ] } }]));
  /** One ask in a fresh conversation: the plan rows its transcript holds. */
  const planRows = async (name: string) => {
    const bot = await acpBot(name);
    await control("send", "--bot", bot.id, "--task", bot.activeTaskId, "--text", "Plan the launch.");
    expect((await control("wait", "--bot", bot.id, "--task", bot.activeTaskId, "--timeout", "30")).status).toBe("settled");
    const messages = (await api("GET", `/api/threads/${bot.activeTaskId}/messages?limit=100`)).body.messages as any[];
    return messages.filter((message) => message.kind === "activity" && String(message.tool?.name ?? "").startsWith("Plan:"))
      .map((message) => ({ name: message.tool.name, ok: message.tool.ok }));
  };
  expect(await planRows("Planner, lines off")).toEqual([]);
  expect((await api("PATCH", "/api/config", { features: { acpPlanLines: true } })).status).toBe(200);
  expect(await planRows("Planner, lines on")).toEqual([{ name: "Plan: 0 of 2 done — Read the brief", ok: true }]);
}), 120_000);

it.each(["send", "idle", "model-switch"] as const)("auto-compacts qualified settled OpenCode context with a tiny durable transcript, or skips a stale model (%s)", mode => withAcpServer(async () => {
  // The ACP end-of-turn usage is a coarse display-only report here; it must not be enough to trigger.
  reports(123);
  const bot = await acpBot("Auto native context fixture");
  const threadId = bot.activeTaskId;
  const storedTask = () => readRegistry(fixtureDataDir).bots.find((b: any) => b.id === bot.id)?.tasks?.find((t: any) => t.threadId === threadId);
  const messages = async () => (await api("GET", `/api/threads/${threadId}/messages?limit=100`)).body.messages as any[];
  const send = async (text: string) => {
    expect((await api("POST", `/api/bots/${bot.id}/messages`, { threadId, text })).status).toBe(202);
    await expect.poll(async () => (await taskOf(bot)).busy, { timeout: 20_000 }).toBe(false);
  };
  await send("Read the fixture report and note its source.");
  const before = await messages();
  const cursor = storedTask()?.resumeCursors?.opencodeGo;
  expect(cursor).toMatch(/^ses_fixture_native/);
  expect(storedTask()?.lastContextModel).toBe(`opencodeGo:${MODEL}`);
  expect((await taskOf(bot)).usage?.context).toEqual({ tokens: 123, window: REPORTED_WINDOW });

  const latestInput = mode === "idle" ? 140_000 : 165_000;
  const firstInput = latestInput - 40_000;
  // Reproduce an actual runner session: its tool-heavy history can be orders of magnitude
  // larger than the exchange stored by Maus. The cursor, model, buckets, and settlement match.
  // Each synthetic receipt fits within the conservative checkpoint input-byte cap.
  const dir = join(fixtureDataDir, ".local", "share", "opencode");
  mkdirSync(dir, { recursive: true });
  const dbPath = join(dir, "opencode.db");
  const db = new DatabaseSync(dbPath);
  const model = { providerID: "fixture", id: "context" };
  const now = Date.now();
  db.exec(`CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_updated INTEGER,time_idle INTEGER,time_busy INTEGER,time_compacting INTEGER,revert TEXT);
    CREATE TABLE session_message(id TEXT PRIMARY KEY,session_id TEXT,seq INTEGER,type TEXT,data TEXT);`);
  db.prepare("INSERT INTO session_v2 VALUES(?, ?, ?, ?, ?, NULL, NULL, NULL)").run(String(cursor), "2.0.32", JSON.stringify(model), now, now);
  const rows = [
    [1, "user", { text: "Read fixture report.", files: [] }],
    [2, "assistant", { model, finish: "tool-calls", tokens: { input: firstInput, output: 50, reasoning: 10, cache: { read: 0, write: 0 } }, content: [
      { type: "tool", name: "fixture_read", state: { status: "completed", input: { file: "fixture.txt" }, content: [{ type: "text", text: "Native tool result canary: observed charts. ".repeat(3_000) }] } },
    ] }],
    [3, "assistant", { model, finish: "stop", tokens: { input: firstInput, output: 50, reasoning: 10, cache: { read: 40_000, write: 0 } }, content: [{ type: "text", text: FIXTURE_PROSE }] }],
    [4, "idle", { outcome: "succeeded" }],
  ] as const;
  for (const [seq, type, data] of rows) db.prepare("INSERT INTO session_message VALUES(?, ?, ?, ?, ?)").run("auto-" + seq, String(cursor), seq, type, JSON.stringify(data));
  db.close();
  const nativeBefore = readFileSync(dbPath);

  if (mode === "model-switch") {
    expect((await api("PATCH", `/api/bots/${bot.id}/tasks/${threadId}`, { modelSelection: { instanceId: "opencodeGo", model: CURRENT_MODEL }, requireAvailableModel: true })).status).toBe(200);
    expect((await taskOf(bot)).modelSelection?.model).toBe(CURRENT_MODEL);
    await expect.poll(() => readFileSync(fixtureLogPath, "utf8").includes(`warm summary ${threadId}: skipped: the conversation does not need a summary yet`), { timeout: 30_000 }).toBe(true);
    expect((await messages()).filter(message => message.kind === "compaction")).toEqual([]);
    expect(readFileSync(promptFile, "utf8")).not.toContain("Produce a checkpoint");
    expect(readFileSync(dbPath)).toEqual(nativeBefore);
    return;
  }
  if (mode === "idle") {
    // 70% (<80%) must fold through the real scheduler's 68% idle decision.
    await expect.poll(async () => (await messages()).some(message => message.kind === "compaction"), { timeout: 30_000 }).toBe(true);
  }
  reports(1_234);
  await send("Continue after reading the report.");
  const after = await messages();
  const checkpoints = after.filter(message => message.kind === "compaction");
  expect(checkpoints).toHaveLength(1);
  const checkpoint = checkpoints[0];
  expect(checkpoint.compaction).toMatchObject({
    nativeSupplement: true, summary: FIXTURE_PROSE, format: "prose", by: "harness",
    tokensBefore: latestInput + 60, sourceCoverage: "with-native-receipts",
  });
  const visible = (rows: any[]) => rows.map(({ id, role, kind, text }) => ({ id, role, kind, text }));
  expect(visible(after.slice(0, before.length))).toEqual(visible(before));
  expect(conversationPrompt()).toContain(CONVERSATION_CHECKPOINT_PREFIX);
  expect(conversationPrompt()).toContain("Continue after reading the report.");
  expect(storedTask()?.appliedCompactionId).toBe(checkpoint.id);
  expect(storedTask()?.resumeCursors?.opencodeGo).not.toBe(cursor);
  expect((await taskOf(bot)).usage?.context).toEqual({ tokens: 1_234, window: REPORTED_WINDOW });
  expect(readFileSync(dbPath)).toEqual(nativeBefore);

  await send("Continue again; the previous checkpoint should not be repeated.");
  expect((await messages()).filter(message => message.kind === "compaction")).toHaveLength(1);
}, mode !== "send"), 120_000);
