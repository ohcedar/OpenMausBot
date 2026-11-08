import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { launchVerificationServer, runControlOmb } from "../scripts/control-omb.ts";

it("uses each routine's selected model through the API, tools and real dispatch, preserving defaults and permissions", async () => {
  const fixture = await launchVerificationServer(process.env, undefined, undefined, undefined, undefined, { scripted: true }, ["codex"]);
  const evidence: unknown[] = [{ fixture: fixture.info }];
  const api = async (method: string, path: string, body?: unknown, status = 200) => {
    const response = await fetch(fixture.info.url + path, { method,
      headers: { "content-type": "application/json", origin: fixture.info.url },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const value = await response.json() as any;
    expect(response.status, `${method} ${path}: ${JSON.stringify(value)}`).toBe(status);
    if (method !== "GET") evidence.push({ method, path, body, status, value });
    return value;
  };
  const control = (...args: string[]) => runControlOmb([...args, "--url", fixture.info.url]) as Promise<any>;
  try {
    expect((await control("doctor")).ok).toBe(true);
    const instances = (await api("GET", "/api/instances")).instances;
    const claude = instances.find((instance: any) => instance.instanceId === "claude");
    const codex = instances.find((instance: any) => instance.instanceId === "codex");
    const base = { instanceId: claude.instanceId, model: claude.models.default };
    const alternative = { instanceId: claude.instanceId, model: claude.models.options.find((option: any) => option.id !== base.model).id, effort: claude.capabilities.effortLevels[0] };
    const otherEngine = { instanceId: codex.instanceId, model: codex.models.default };
    const bot = (await api("POST", "/api/bots", { name: "Routine fixture", modelSelection: base }, 201)).bot;
    writeFileSync(join(fixture.info.dataDir, "room-plan.json"), JSON.stringify({ [bot.id]: { steps: [], reply: "Routine fixture finished." } }));
    const profile = async () => (await api("GET", "/api/bots")).bots.find((candidate: any) => candidate.id === bot.id);
    const routines = async () => (await api("GET", "/api/routines")).routines as any[];
    const schedule = { type: "interval", everyMinutes: 60, anchorAt: Date.now() + 3_600_000 };
    const input = { botId: bot.id, name: "Selected model", prompt: "Check this fixture only.", schedule, enabled: false };
    const selected = (await api("POST", "/api/routines", { ...input, modelSelection: alternative }, 201)).routine;
    const following = (await api("POST", "/api/routines", { ...input, name: "Follow default" }, 201)).routine;
    expect(selected.modelSelection).toEqual(alternative);
    expect(following.modelSelection).toBeUndefined();
    expect((await profile()).modelSelection).toEqual(base);
    for (const invalid of [{}, { ...base, effort: "invalid" }, { ...base, variant: "unsupported" }]) {
      await api("POST", "/api/routines", { ...input, modelSelection: invalid }, 400);
      await api("PATCH", `/api/routines/${selected.id}`, { modelSelection: invalid }, 400);
    }
    expect((await routines()).find(r => r.id === selected.id).modelSelection).toEqual(alternative);
    const run = async (id: string, model: typeof base) => {
      const queued = (await api("POST", `/api/routines/${id}/run`, undefined, 201)).run;
      const current = async () => (await api("GET", "/api/routines")).runs.find((item: any) => item.id === queued.id);
      await expect.poll(current, { timeout: 25_000 }).toMatchObject({ status: "completed" });
      const finished = await current();
      const dump = JSON.parse(readFileSync(fixture.fixtureDumpPath, "utf8"));
      expect(dump.argv[dump.argv.indexOf("--model") + 1]).toBe(model.model);
      const task = (await profile()).tasks.find((task: any) => task.threadId === finished.threadId);
      expect(task.modelSelection).toMatchObject(model);
      evidence.push({ finished, actualModel: model, transcript: await control("messages", "--bot", bot.id, "--task", finished.threadId, "--limit", "10") });
      return finished;
    };
    await run(selected.id, alternative);
    await run(following.id, base);
    await api("PATCH", `/api/routines/${selected.id}`, { name: "Renamed model routine" });
    expect((await routines()).find(r => r.id === selected.id).modelSelection).toEqual(alternative);
    await api("PATCH", `/api/routines/${selected.id}`, { modelSelection: base });
    await run(selected.id, base);
    await api("PATCH", `/api/bots/${bot.id}`, { modelSelection: alternative });
    await run(selected.id, base);
    await api("PATCH", `/api/routines/${selected.id}`, { modelSelection: null });
    await run(selected.id, alternative);
    await run(following.id, alternative);
    expect((await routines()).every(r => r.modelSelection === undefined)).toBe(true);
    const persisted = JSON.parse(readFileSync(join(fixture.info.dataDir, "routines.json"), "utf8"));
    expect(persisted.routines.every((r: any) => r.modelSelection === undefined)).toBe(true);

    // Scripted provider calls the actual MCP handlers using turn-scoped authority.
    const planPath = join(fixture.info.dataDir, "room-plan.json");
    const turns = () => existsSync(`${planPath}.evidence.jsonl`)
      ? readFileSync(`${planPath}.evidence.jsonl`, "utf8").trim().split("\n").filter(Boolean).map(line => JSON.parse(line)).filter(turn => turn.botId === bot.id && turn.threadId === bot.threadId) : [];
    const tool = async (name: string, args: unknown, expectError = false) => {
      const count = turns().length;
      writeFileSync(planPath, JSON.stringify({ [bot.id]: { steps: [
        { tool: "trigger_info", arguments: { action: "list" } }, { tool: name, arguments: args, expectError },
      ], reply: "Fixture tool call finished." } }));
      await control("send", "--bot", bot.id, "--task", bot.threadId, "--text", "Configure this fixture routine.");
      await expect.poll(() => turns().length, { timeout: 20_000 }).toBe(count + 1);
      await control("wait", "--bot", bot.id, "--task", bot.threadId, "--timeout", "20");
      const turn = turns().at(-1);
      evidence.push({ turn });
      const response = turn.evidence.find((entry: any) => entry.step?.tool === name).response;
      expect(response.error).toBeUndefined();
      expect(Boolean(response.result.isError)).toBe(expectError);
      return response.result.content[0].text as string;
    };
    await tool("trigger", { action: "create", when: "schedule", name: "Tool-selected model", instructions: "Review this fixture only.", schedule: { type: "interval", every_minutes: 60 }, model_selection: base });
    const created = (await routines()).find(r => r.name === "Tool-selected model");
    expect(created.modelSelection).toEqual(base);
    await tool("trigger", { action: "update", trigger_id: created.id, model_selection: alternative });
    expect((await routines()).find(r => r.id === created.id).modelSelection).toEqual(alternative);
    await tool("trigger", { action: "update", trigger_id: created.id, clear_model: true });
    expect((await routines()).find(r => r.id === created.id).modelSelection).toBeUndefined();
    expect(turns().at(-1).evidence.find((entry: any) => entry.step?.tool === "trigger_info").response.result.content[0].text).toContain('"modelSelection"');
    expect((await profile()).modelSelection).toEqual(alternative);
    await tool("trigger", { action: "create", when: "schedule", name: "Unavailable model", instructions: "Never run.", schedule: { type: "interval", every_minutes: 60 }, model_selection: { ...base, model: "not-offered" } }, true);
    await tool("trigger", { action: "create", when: "limit_reset", name: "Continue", instructions: "Continue.", model_selection: base }, true);

    // Saved choices retain the existing dispatch-time permission fallback.
    await api("PATCH", `/api/routines/${selected.id}`, { modelSelection: otherEngine });
    await api("PATCH", `/api/bots/${bot.id}`, { approvalMode: "edits" });
    const before = (await routines()).find(r => r.id === selected.id);
    expect((await api("POST", "/api/routines", { ...input, modelSelection: otherEngine }, 400)).error).toContain("permissions");
    await api("PATCH", `/api/routines/${following.id}`, { modelSelection: otherEngine }, 400);
    await tool("trigger", { action: "update", trigger_id: following.id, model_selection: otherEngine }, true);
    await run(selected.id, alternative);
    expect((await routines()).find(r => r.id === selected.id)).toMatchObject({ modelSelection: otherEngine, updatedAt: before.updatedAt, name: before.name });
    expect(await profile()).toMatchObject({ modelSelection: alternative, approvalMode: "edits" });
    await tool("trigger", { action: "update", trigger_id: selected.id, clear_model: true });
    expect((await routines()).find(r => r.id === selected.id).modelSelection).toBeUndefined();
    evidence.push({ final: await api("GET", "/api/routines") });
  } finally {
    const evidencePath = `${fixture.info.logPath}.routine-model.json`;
    writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    console.info(JSON.stringify({ logPath: fixture.info.logPath, evidencePath }));
    await fixture.close();
  }
}, 180_000);
