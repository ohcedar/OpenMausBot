import { mkdirSync, mkdtempSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";
import { ensureDirs } from "../../config.ts";
import { removeTempDir } from "../../testing/cleanup.ts";
import { recordEvents } from "../../testing/events.ts";
import { createOpenCodeDriver } from "./opencode-go.ts";

const SID = "ses_meter_fixture";
const MODEL = "opencode/big-pickle";
const FAKE_CLI = join(dirname(fileURLToPath(import.meta.url)), "../../testing/fake-acp-cli.ts");
it("a real ACP adapter resumes the exact native cursor and emits growing context before the prompt settles", async () => {
  ensureDirs();
  const scratch = mkdtempSync(join(tmpdir(), "omb-acp-meter-"));
  const data = join(scratch, "data"), opencode = join(data, "opencode");
  mkdirSync(opencode, { recursive: true });
  const hold = join(scratch, "hold"), updates = join(scratch, "updates.json");
  const db = new DatabaseSync(join(opencode, "opencode.db"));
  const model = { providerID: "opencode", id: "big-pickle" };
  db.exec("CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_compacting INTEGER,revert TEXT); CREATE TABLE session_message(session_id TEXT,seq INTEGER,type TEXT,data TEXT, PRIMARY KEY(session_id,seq));");
  db.prepare("INSERT INTO session_v2 VALUES(?,?,?,NULL,NULL)").run(SID, "2.0.32", JSON.stringify(model));
  const step = (seq: number, input: number) => db.prepare("INSERT INTO session_message VALUES(?,?,?,?)").run(SID, seq, "assistant", JSON.stringify({ model, finish:"tool-calls", tokens:{input,output:100,reasoning:20,cache:{read:8000,write:80}} }));
  const instance = await createOpenCodeDriver(async () => ({ default:MODEL, options:[{id:MODEL,label:"Fixture",contextWindow:200000}] })).create({
    instanceId:"meter-fixture",displayName:"Context fixture",enabled:true,
    environment:{ HOME:scratch, USERPROFILE:scratch, XDG_DATA_HOME:data, OPENCODE_API_KEY:"", FAKE_ACP_MODELS:MODEL, FAKE_ACP_SESSION_ID:SID, FAKE_ACP_TEXT_REPLY:"done", FAKE_ACP_UPDATES_FILE:updates, FAKE_ACP_HOLD_FILE:hold },
    config:{ cli:FAKE_CLI,fullAuto:true },
  });
  const recorder = recordEvents(instance.adapter);
  try {
    const threadId="meter-thread";
    const first = await instance.adapter.sendTurn({ threadId,text:"first",model:MODEL,cwd:scratch });
    expect(await recorder.until(e=>e.turnId===first.turnId&&e.type==="turn.completed")).toMatchObject({ok:true});
    step(1, 22_800); // exact prior context: 31,000
    writeFileSync(hold,"hold");
    const second = await instance.adapter.sendTurn({threadId,text:"follow up",model:MODEL,cwd:scratch,resumeCursor:SID});
    const reading = await recorder.until(e=>e.turnId===second.turnId&&e.type==="context.projected");
    expect(reading).toMatchObject({type:"context.projected",estimated:true,model:MODEL,tokens:31003});
    expect(recorder.events.some(e=>e.turnId===second.turnId&&e.type==="turn.completed")).toBe(false);
    step(2, 53_933);
    writeFileSync(updates, JSON.stringify([{ sessionId:SID,update:{sessionUpdate:"agent_message_chunk",messageId:"step2",content:{type:"text",text:"x".repeat(1000)}} }]));
    await new Promise(r=>setTimeout(r,800)); // deliberate rate-limit boundary at handover to the next completed model step
    unlinkSync(hold);
    expect(await recorder.until(e=>e.turnId===second.turnId&&e.type==="context.projected"&&e.tokens===62133)).toMatchObject({estimated:false});
    expect(await recorder.until(e=>e.turnId===second.turnId&&e.type==="context.projected"&&e.tokens===62383)).toMatchObject({estimated:true});
    expect(await recorder.until(e=>e.turnId===second.turnId&&e.type==="turn.completed")).toMatchObject({ok:true});
    const events=recorder.events.filter(e=>e.turnId===second.turnId).map(e=>e.type);
    expect(events.lastIndexOf("context.projected")).toBeLessThan(events.lastIndexOf("turn.completed"));
  } finally { recorder.stop(); await instance.dispose(); db.close(); await removeTempDir(scratch); }
}, 30_000);
