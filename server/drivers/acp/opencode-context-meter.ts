import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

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
