import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { NativeContextEvidence } from "../../contracts.ts";

export interface StepMeter { seq: number; tokens: number }
const count = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

/** OpenCode 2.0.32 ACP reports occupancy only at prompt settlement. Its indexed session store also records the provider's
 * disjoint token buckets per model call. Query only numbers from the current cursor: never select transcript text. */
export function openCodeStepMeter(env: Record<string, string | undefined>, session: string, model: string): StepMeter | null {
  if (!/^ses_[A-Za-z0-9_-]{1,128}$/.test(session) || !model) return null;
  let db: DatabaseSync | undefined;
  try {
    db = new DatabaseSync(join(env.XDG_DATA_HOME || join(env.HOME || env.USERPROFILE || homedir(), ".local", "share"), "opencode", "opencode.db"), { readOnly: true });
    db.exec("PRAGMA query_only=ON; PRAGMA busy_timeout=0; BEGIN");
    const meta = db.prepare(`SELECT version, json_extract(model,'$.providerID') || '/' || json_extract(model,'$.id') AS model,
      time_compacting, revert FROM session_v2 WHERE id=?`).get(session);
    if (meta?.version !== "2.0.32" || meta.model !== model || meta.time_compacting !== null || meta.revert !== null) return null;
    const row = db.prepare(`SELECT seq, json_extract(data,'$.model.providerID') || '/' || json_extract(data,'$.model.id') AS model,
      json_extract(data,'$.tokens.input') AS input, json_extract(data,'$.tokens.output') AS output,
      json_extract(data,'$.tokens.reasoning') AS reasoning, json_extract(data,'$.tokens.cache.read') AS read,
      json_extract(data,'$.tokens.cache.write') AS written FROM
      (SELECT seq,type,data FROM session_message WHERE session_id=? ORDER BY seq DESC LIMIT 16)
      WHERE type='assistant' AND length(CAST(data AS blob)) <= 8388608 AND json_type(data,'$.finish')='text' ORDER BY seq DESC LIMIT 1`).get(session);
    if (!row || row.model !== model || !count(row.seq)) return null;
    // A newer compaction, model switch, reset or unknown event invalidates this older observation.
    const later = db.prepare("SELECT type FROM session_message WHERE session_id=? AND seq>? ORDER BY seq LIMIT 16").all(session, row.seq);
    if (later.length >= 16 || later.some(event => !["user", "assistant", "idle"].includes(String(event.type)))) return null;
    const buckets = [row.input,row.output,row.reasoning,row.read,row.written];
    if (!buckets.every(count)) return null;
    const tokens = buckets.reduce((n, v) => n + v, 0);
    return count(tokens) && tokens > 0 ? { seq: row.seq, tokens } : null;
  } catch { return null; } finally { db?.close(); }
}

/**
 * A separate, settled-only source for automatic decisions. The live meter above intentionally
 * accepts work in flight; this one never does. The database supplies measured token buckets and
 * lengths, never raw transcript text. Tool output length / 6 is a conservative heuristic (not a
 * tokenizer), additionally capped by observed input growth since the first call. In particular,
 * a large fixed instruction/tool prefix or existing checkpoint in that first call is not evidence
 * that another fold can reduce context.
 */
export function openCodeSettledContext(env: Record<string, string | undefined>, session: string, model: string): NativeContextEvidence | null {
  if (!/^ses_[A-Za-z0-9_-]{1,128}$/.test(session) || !model) return null;
  let db: DatabaseSync | undefined;
  try {
    db = new DatabaseSync(join(env.XDG_DATA_HOME || join(env.HOME || env.USERPROFILE || homedir(), ".local", "share"), "opencode", "opencode.db"), { readOnly: true });
    db.exec("PRAGMA query_only=ON; PRAGMA busy_timeout=0; BEGIN");
    const meta = db.prepare(`SELECT version, json_extract(model,'$.providerID') || '/' || json_extract(model,'$.id') AS model,
      time_updated, time_idle, time_busy, time_compacting, revert FROM session_v2 WHERE id=?`).get(session);
    if (meta?.version !== "2.0.32" || meta.model !== model || !count(meta.time_updated) || !count(meta.time_idle)
      || meta.time_busy !== null || meta.time_compacting !== null || meta.revert !== null) return null;
    const totals = db.prepare("SELECT count(*) AS n, coalesce(sum(length(CAST(data AS blob))),0) AS bytes FROM session_message WHERE session_id=?").get(session);
    if (!totals || !count(totals.n) || totals.n < 3 || totals.n > 10000 || !count(totals.bytes) || totals.bytes > 8 * 1024 * 1024) return null;
    const rows = db.prepare(`SELECT seq,type,
      json_extract(data,'$.model.providerID') || '/' || json_extract(data,'$.model.id') AS model,
      json_type(data,'$.finish') AS finish,
      json_extract(data,'$.tokens.input') AS input, json_extract(data,'$.tokens.output') AS output,
      json_extract(data,'$.tokens.reasoning') AS reasoning, json_extract(data,'$.tokens.cache.read') AS read,
      json_extract(data,'$.tokens.cache.write') AS written,
      json_extract(data,'$.outcome') AS outcome,
      CASE WHEN type='system' THEN json_extract(data,'$.metadata.notice') END AS notice,
      CASE WHEN type='system' THEN length(CAST(data AS blob)) END AS systemBytes
      FROM session_message WHERE session_id=? ORDER BY seq`).all(session);
    if (rows.length !== totals.n || rows.at(-1)?.type !== "idle" || rows.at(-1)?.outcome !== "succeeded"
      || rows.at(-2)?.type !== "assistant") return null;
    let firstInput: number | undefined, segmentModel: string | undefined, instructionAllowance = 0, firstSeq = 0, lastInput = 0, lastTotal = 0, lastSeq = 0, previous = -1, sawUser = false;
    for (const row of rows) {
      if (!count(row.seq) || row.seq <= previous) return null;
      previous = row.seq;
      if (row.type === "user") { sawUser = true; continue; }
      if (row.type === "idle") continue;
      // Native system/policy or model changes can change the fixed prefix. Keep actual
      // occupancy, but establish a new baseline from the next complete call and count
      // only receipts in that comparable segment. Never treat an earlier model's
      // occupancy or earlier receipts as removable from a newly selected model.
      // OpenCode 2.0.32's instructions notice is a known instruction update, not a
      // compaction/reset. Subtract its entire serialized byte length plus framing from
      // observed growth (far more than the usual token count) before crediting old receipts.
      if (row.type === "system" && row.notice === "instructions" && count(row.systemBytes)) {
        if (firstInput !== undefined) instructionAllowance += row.systemBytes + 128;
        continue;
      }
      if (row.type === "system" || row.type === "model-switched") { firstInput = undefined; segmentModel = undefined; instructionAllowance = 0; continue; }
      if (row.type !== "assistant" || !sawUser || typeof row.model !== "string" || !row.model || row.finish !== "text") return null;
      if (segmentModel !== row.model) { firstInput = undefined; segmentModel = row.model; instructionAllowance = 0; }
      const parts = [row.input, row.read, row.written, row.output, row.reasoning];
      if (!parts.every(count)) return null;
      const input = parts[0] + parts[1] + parts[2], total = parts.reduce((a, b) => a+b, 0);
      if (!count(total) || !count(input) || input <= 0) return null;
      if (firstInput === undefined) { firstInput = input; firstSeq = row.seq; }
      lastInput = input; lastTotal = total; lastSeq = row.seq;
    }
    if (firstInput === undefined || !lastTotal || segmentModel !== model) return null;
    // Count only completed, earlier text tool receipts that can actually be supplied to the
    // checkpoint reader. A receipt from the last call may not have been consumed by the model.
    const tools = db.prepare(`SELECT coalesce(sum(length(CAST(json_extract(output.value,'$.text') AS blob))),0) AS bytes
      FROM session_message AS message, json_each(message.data,'$.content') AS part,
        json_each(part.value,'$.state.content') AS output
      WHERE message.session_id=? AND message.seq>=? AND message.seq<? AND message.type='assistant'
        AND json_extract(part.value,'$.type')='tool' AND json_extract(part.value,'$.state.status') IN ('completed','error')
        AND json_extract(output.value,'$.type')='text' AND json_type(output.value,'$.text')='text'`).get(session,firstSeq,lastSeq);
    if (!count(tools?.bytes)) return null;
    const reducibleTokens = Math.min(Math.max(0,lastInput-firstInput-instructionAllowance), Math.floor(tools.bytes/6));
    return { tokens:lastTotal, baselineTokens:firstInput, reducibleTokens, revision:`${previous}:${lastSeq}:${lastTotal}:${totals.n}:${totals.bytes}` };
  } catch { return null; } finally { db?.close(); }
}
