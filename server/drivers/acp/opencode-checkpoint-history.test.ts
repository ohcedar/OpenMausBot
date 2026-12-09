import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { expect, it } from "vitest";
import { readOpenCodeCheckpointHistory } from "./opencode-checkpoint-history.ts";

const SID = "ses_fixture_native";
const MODEL = "fixture/context";
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "omb-native-checkpoint-"));
  const dir = join(root, "opencode"); mkdirSync(dir);
  const file = join(dir, "opencode.db");
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE session_v2(id TEXT PRIMARY KEY,version TEXT,model TEXT,time_updated INTEGER,time_idle INTEGER,time_busy INTEGER,time_compacting INTEGER,revert TEXT);
    CREATE TABLE session_message(id TEXT PRIMARY KEY,session_id TEXT,seq INTEGER,type TEXT,data TEXT);`);
  db.prepare("INSERT INTO session_v2 VALUES(?, ?, ?, 1, 1, NULL, NULL, NULL)").run(SID, "2.0.32", JSON.stringify({ providerID: "fixture", id: "context" }));
  const add = (seq: number, type: string, data: unknown) => db.prepare("INSERT INTO session_message VALUES(?, ?, ?, ?, ?)").run("msg-" + seq, SID, seq, type, JSON.stringify(data));
  add(1, "system", { text: "Do not carry obsolete system instructions." });
  add(2, "user", { text: "Synthetic chart status request.", files: [] });
  add(3, "assistant", { content: [
    { type: "reasoning", text: "Private reasoning not retained." },
    { type: "tool", name: "fixture_read", state: { status: "completed", input: { file: "chart.txt" }, content: [{ type: "text", text: "Chart is blue." }] } },
    { type: "text", text: "The chart was checked." },
  ] });
  add(4, "idle", { outcome: "succeeded" });
  db.close();
  const env = { XDG_DATA_HOME: root };
  const read = (signal = new AbortController().signal, model = MODEL) => readOpenCodeCheckpointHistory(env, SID, model, "fixture-bot", signal);
  return { file, read, edit(sql: string) { const edit = new DatabaseSync(file); edit.exec(sql); edit.close(); }, close: () => rmSync(root, { recursive: true, force: true }) };
}

it("reads exactly a complete settled native exchange without cloning or changing the source database", () => {
  const f = fixture();
  try {
    const before = readFileSync(f.file);
    const snap = f.read();
    expect(snap.entries.map(e => e.sourceKind)).toEqual(["assistant", "receipt", "assistant", "receipt"]);
    expect(snap.entries.every(e => e.role === "assistant")).toBe(true);
    expect(JSON.stringify(snap.entries)).toContain("Synthetic chart status request.");
    expect(JSON.stringify(snap.entries)).toContain("Chart is blue.");
    expect(JSON.stringify(snap.entries)).not.toContain("Private reasoning");
    expect(JSON.stringify(snap.entries)).not.toContain("obsolete system instructions");
    expect(f.read().fingerprint).toBe(snap.fingerprint);
    expect(readFileSync(f.file)).toEqual(before);
    expect(() => f.read(undefined, "fixture/wrong")).toThrow(/original history retained/);
    const stopped = new AbortController(); stopped.abort();
    expect(() => f.read(stopped.signal)).toThrow();
  } finally { f.close(); }
});

it.each([
  "UPDATE session_v2 SET time_busy=2",
  "UPDATE session_v2 SET version='2.0.99'",
  "UPDATE session_message SET type='unfinished' WHERE seq=4",
  `UPDATE session_message SET data='{"text":"fixture","files":[{}]}' WHERE seq=2`,
])("refuses unsupported or incomplete native session state: %s", statement => {
  const f = fixture();
  try { f.edit(statement); expect(() => f.read()).toThrow(/original history retained/); }
  finally { f.close(); }
});
