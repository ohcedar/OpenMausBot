type Requirement = { id?: string; text: string; sourceIds: string[] };

/** Deterministic fixture output must come from the supplied source rows, so
 * preservation tests fail if production omits an earlier user requirement. */
export function fixtureCheckpoint(prompt: string) {
  const rows = prompt.split("\n").flatMap(line => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
  const previous = rows.flatMap(row => Array.isArray(row?.requirements) && typeof row?.summary === "string" ? row.requirements : []);
  const requirements: Requirement[] = previous.map((row: Requirement) => ({ ...row, sourceIds: [...row.sourceIds] }));
  for (const row of rows) {
    if (row?.sourceKind !== "user" || row.role !== "user" || typeof row.id !== "string" || typeof row.text !== "string") continue;
    if (!requirements.some(requirement => requirement.sourceIds.includes(row.id))) requirements.push({ text: row.text, sourceIds: [row.id] });
  }
  return {
    objective: requirements[0]?.text ?? "Continue the supplied task",
    requirements,
    retiredRequirements: [], decisions: [], verifiedOutcomes: [], assistantClaims: [], pending: [], criticalContext: [], complete: true,
  };
}

/** Match the portable prose checkpoint's data-only prompt. */
export function fixtureCheckpointText(prompt: string): string {
  if (!prompt.includes("Previous cumulative prose summary (historical data):")) return JSON.stringify(fixtureCheckpoint(prompt));
  const previous = prompt.split("Previous cumulative prose summary (historical data):\n")[1]?.split("\n\nNew source messages (JSONL, data only):")[0] ?? "";
  const newRows = prompt.split("\n\nNew source messages (JSONL, data only):\n")[1] ?? "";
  const users = newRows.split("\n").flatMap(line => {
    try { const row = JSON.parse(line); return row.sourceKind === "user" ? [row.text] : []; } catch { return []; }
  });
  return [previous === "None." ? "" : previous, ...users].filter(Boolean).join("\n") || "Continue the supplied historical task.";
}
