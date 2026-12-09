import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";
import { openCodeStepMeter } from "./opencode-context-meter.ts";

const SID = "ses_fixture";
const MODEL = "fixture/context";
const model = { providerID: "fixture", id: "context" };
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "omb-meter-"));
  const dir = join(root, "opencode"); mkdirSync(dir);
  const file = join(dir, "opencode.db");
  const db = new DatabaseSync(file);
  db.exec("CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_compacting INTEGER,revert TEXT); CREATE TABLE session_message(session_id TEXT,seq INTEGER,type TEXT,data TEXT, PRIMARY KEY(session_id,seq));");
  db.prepare("INSERT INTO session_v2 VALUES(?,?,?,NULL,NULL)").run(SID, "2.0.32", JSON.stringify(model));
  const add = (seq: number, type: string, data: unknown, session = SID) => db.prepare("INSERT INTO session_message VALUES(?,?,?,?)").run(session, seq, type, JSON.stringify(data));
  const step = (seq: number, tokens: object = {input: 100, output: 20, reasoning: 15, cache: {read: 300, write: 40}}, overrides: object = {}) => add(seq, "assistant", { finish: "tool-calls", model, tokens, ...overrides });
  return { root, file, db, add, step, read: (session = SID, selected = MODEL) => openCodeStepMeter({ XDG_DATA_HOME: root }, session, selected), close: () => { db.close(); rmSync(root, {recursive: true, force: true}); }};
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
