import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";
import { openCodeStepMeter, openCodeSettledContext } from "./opencode-context-meter.ts";

const SID = "ses_fixture";
const MODEL = "fixture/context";
const model = { providerID: "fixture", id: "context" };
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "omb-meter-"));
  const dir = join(root, "opencode"); mkdirSync(dir);
  const file = join(dir, "opencode.db");
  const db = new DatabaseSync(file);
  db.exec("CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_compacting INTEGER,revert TEXT,time_updated INTEGER,time_idle INTEGER,time_busy INTEGER); CREATE TABLE session_message(session_id TEXT,seq INTEGER,type TEXT,data TEXT, PRIMARY KEY(session_id,seq));");
  db.prepare("INSERT INTO session_v2 VALUES(?,?,?,NULL,NULL,1234,1234,NULL)").run(SID, "2.0.32", JSON.stringify(model));
  const add = (seq: number, type: string, data: unknown, session = SID) => db.prepare("INSERT INTO session_message VALUES(?,?,?,?)").run(session, seq, type, JSON.stringify(data));
  const step = (seq: number, tokens: object = {input: 100, output: 20, reasoning: 15, cache: {read: 300, write: 40}}, overrides: object = {}) => add(seq, "assistant", { finish: "tool-calls", model, tokens, ...overrides });
  return { root, file, db, add, step, read: (session = SID, selected = MODEL) => openCodeStepMeter({ XDG_DATA_HOME: root }, session, selected), settled: (session = SID, selected = MODEL) => openCodeSettledContext({ XDG_DATA_HOME: root }, session, selected), close: () => { db.close(); rmSync(root, {recursive: true, force: true}); }};
}
it("reads only the exact session's last completed call, with disjoint cache tokens counted once", () => {
  const f = fixture();
  try {
    f.add(1, "user", { text: "synthetic fixture" });
    f.step(2);
    f.add(3, "assistant", {model, tokens: {input: 0}});
    f.add(100, "assistant", {finish: "done", model, tokens: {input: 999999}}, "ses_other");
    const before = readFileSync(f.file);
    expect(f.read()).toEqual({ seq: 2, tokens: 475 });
    expect(readFileSync(f.file)).toEqual(before);
    expect(f.read("ses_other")).toBeNull();
    expect(f.read(SID, "fixture/wrong")).toBeNull();
    f.step(4, {input: 2, output: 4, reasoning: 5, cache: {read: 8, write: 2}});
    expect(f.read()).toEqual({ seq: 4, tokens: 21 });
    f.add(5, "model-switched", {});
    expect(f.read()).toBeNull();
  } finally { f.close(); }
});
it.each([
  "UPDATE session_v2 SET version='99'",
  "UPDATE session_v2 SET time_compacting=1",
  "UPDATE session_v2 SET revert='{}'",
  "UPDATE session_message SET data='{}'",
  "UPDATE session_message SET data='not JSON'",
  "ALTER TABLE session_message DROP COLUMN data",
])("returns unknown (without throwing or writing) when native data cannot be trusted: %s", sql => {
  const f = fixture();
  try {
    f.step(1);
    f.db.exec(sql);
    const before = readFileSync(f.file);
    expect(f.read()).toBeNull();
    expect(readFileSync(f.file)).toEqual(before);
  } finally { f.close(); }
});
it("fails closed for invalid buckets or a different actual model", () => {
  const f = fixture();
  try {
    f.step(1, {input: 100, output: -20, reasoning: 15, cache: {read: 300, write: 40}});
    expect(f.read()).toBeNull();
    f.step(2, undefined, {model: {providerID: "fixture", id: "wrong"}});
    expect(f.read()).toBeNull();
  } finally { f.close(); }
});

const buckets = (input: number, cached = 0, output = 20) => ({ input, output, reasoning: 15, cache: {read: cached, write: 0} });
const receipt = (bytes: number) => ({ content: [{type:"tool", name:"fixture_read", state:{status:"completed",input:{},content:[{type:"text",text:"a".repeat(bytes)}]}}] });
function settledFixture(bytes = 480_000, initial = 9_000, final = 90_000) {
  const f = fixture();
  f.add(1, "user", {text:"Tiny saved question", files:[]});
  f.step(2,buckets(initial),receipt(bytes));
  f.step(3,buckets(2_000, final-2_000));
  f.add(4,"idle",{outcome:"succeeded"});
  return f;
}
it("qualifies only the exact settled native cursor; high measured occupancy can contain significant removable receipt material despite tiny visible dialog", () => {
  const f = settledFixture();
  try {
    const before = readFileSync(f.file);
    const now = f.settled();
    expect(readFileSync(f.file)).toEqual(before);
    expect(now).toMatchObject({tokens:90_035,baselineTokens:9_000,reducibleTokens:80_000});
    expect(now?.revision).toBe(f.settled()?.revision);
    f.db.exec("UPDATE session_v2 SET time_updated=time_updated+1");
    expect(now?.revision).toBe(f.settled()?.revision);
    f.db.exec("UPDATE session_v2 SET time_updated=time_updated-1");
    expect(f.settled("ses_other")).toBeNull();
    expect(f.settled(SID,"wrong/model")).toBeNull();
  } finally {f.close();}
});
it.each([
  ["fixed overhead alone",0,90_000,90_001,0],
  ["huge initial checkpoint cannot be counted again",480_000,90_000,91_000,1000],
  ["large unconsumed or stale receipts capped by measured input growth",480_000,89_000,87_000,0],
] as const)("%s", (_name,bytes,initial,final,reducibleTokens)=>{
  const f=settledFixture(bytes,initial,final);
  try {expect(f.settled()).toMatchObject({tokens:final+35,reducibleTokens});}
  finally {f.close();}
});
it.each([
  "UPDATE session_v2 SET time_busy=1234",
  "UPDATE session_v2 SET time_idle=NULL",
  "UPDATE session_v2 SET version='99'",
  "UPDATE session_v2 SET time_compacting=1234",
  "UPDATE session_v2 SET revert='{}'",
  "DELETE FROM session_message WHERE type='idle'",
  "UPDATE session_message SET data='{}' WHERE type='idle'",
  "UPDATE session_message SET type='mystery' WHERE seq=2",
  "UPDATE session_message SET type='model-switched' WHERE seq=3",
  "UPDATE session_message SET type='system' WHERE seq=3",
])("rejects stale or unsupported settled evidence: %s", (sql)=>{
  const f=settledFixture();
  try {f.db.exec(sql); expect(f.settled()).toBeNull();} finally {f.close();}
});
it("rejects new uncompleted work and detects a new settled revision", () => {
  const f=settledFixture();
  try {
    const first=f.settled();
    f.add(5,"user",{text:"another",files:[]});
    f.add(6,"assistant",{model,tokens:buckets(95_000)});
    expect(f.settled()).toBeNull();
    f.db.prepare("DELETE FROM session_message WHERE seq=?").run(6);
    f.step(6,buckets(95_000),receipt(9_000_000));
    f.add(7,"idle",{outcome:"succeeded"});
    expect(f.settled()).toBeNull(); // bounded inspection
    f.db.prepare("DELETE FROM session_message WHERE seq=?").run(6);
    f.step(6,buckets(95_000));
    expect(f.settled()).toMatchObject({tokens:95_035,reducibleTokens:80_000});
    expect(f.settled()?.revision).not.toBe(first?.revision);
  } finally {f.close();}
});

it.each(["system","model-switched"])("re-bases at an earlier %s without hiding the current actual count or counting old receipts", boundary => {
  const f=settledFixture();
  try {
    f.add(5, boundary, {text:"fixture policy change", metadata:{},time:{},description:"fixture"});
    f.add(6, "user", {text:"new exchange", files:[]});
    f.step(7, buckets(95_000), receipt(12_000));
    f.step(8, buckets(100_000));
    f.add(9,"idle",{outcome:"succeeded"});
    expect(f.settled()).toMatchObject({tokens:100_035,baselineTokens:95_000,reducibleTokens:2_000});
  } finally {f.close();}
});
it("reports a genuine latest count after a late system update but credits no evidence from the old fixed prefix", () => {
  const f=settledFixture();
  try {
    f.add(5,"system",{text:"fixture replacement prompt",metadata:{},time:{},description:"fixture"});
    f.step(6,buckets(99_000));
    f.add(7,"idle",{outcome:"succeeded"});
    expect(f.settled()).toMatchObject({tokens:99_035,baselineTokens:99_000,reducibleTokens:0});
    f.add(8,"system",{text:"fixture change without a subsequent call"});
    f.add(9,"idle",{outcome:"succeeded"});
    expect(f.settled()).toBeNull();
  } finally {f.close();}
});
it("qualifies the latest exact model after an older different model but never their combined occupancy", () => {
  const f=settledFixture();
  try {
    f.db.prepare("UPDATE session_message SET data=json_set(data,'$.model.id','previous') WHERE type='assistant'").run();
    f.add(5,"model-switched",{});
    f.step(6,buckets(99_000),receipt(120_000));
    f.step(7,buckets(119_000));
    f.add(8,"idle",{outcome:"succeeded"});
    expect(f.settled()).toMatchObject({tokens:119_035,baselineTokens:99_000,reducibleTokens:20_000});
  } finally {f.close();}
});

it("preserves earlier receipt evidence across known instruction notices only after conservatively subtracting their byte allowance", () => {
  const f=settledFixture(480_000, 90_000, 91_000);
  try {
    const instructions={text:"a".repeat(8_800),metadata:{notice:"instructions",instructionSources:[]},time:{},description:"fixture"};
    f.add(5, "system", instructions);
    f.step(6,buckets(100_000));
    f.add(7,"idle",{outcome:"succeeded"});
    expect(f.settled()).toMatchObject({tokens:100_035,baselineTokens:90_000,
      reducibleTokens:10_000-Buffer.byteLength(JSON.stringify(instructions))-128});
    f.add(8, "system", instructions);
    f.step(9,buckets(100_000));
    f.add(10,"idle",{outcome:"succeeded"});
    expect(f.settled()).toMatchObject({tokens:100_035,baselineTokens:90_000,reducibleTokens:0});
  } finally {f.close();}
});
