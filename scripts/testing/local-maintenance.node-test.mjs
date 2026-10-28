import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { validatePlan, reportPassed, summarizeTests } from "./local-maintenance.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const plan = JSON.parse(readFileSync(new URL("./local-maintenance.json", import.meta.url), "utf8"));
test("compact manifest uses existing explicit files and covers all retained purposes", () => {
  const groups = validatePlan(plan, root);
  const purposes = new Set(groups.flatMap(group => group.purposes));
  for (const purpose of ["catalog_history", "context_capacity", "cumulative_checkpoints", "delegation_ceiling", "isolated_review", "live_approval", "opencode_reviewer"]) assert.ok(purposes.has(purpose));
  assert.ok(groups.flatMap(group => group.files).includes("server/bootstrap-order.test.ts"));
  assert.ok(groups.flatMap(group => group.files).includes("server/chief-level-delegation.e2e.test.ts"));
  assert.ok(groups.flatMap(group => group.files).includes("src/components/ModelPicker.simple.test.ts"));
  assert.ok(groups.length <= 3);
});
test("selection rejects missing, escaping and duplicate groups", () => {
  for (const groups of [[], [{ id: "bad", files: ["../../outside.test.ts"], minimumTests: 1 }], [plan.groups[0], plan.groups[0]]]) {
    assert.throws(() => validatePlan({ groups }, root));
  }
});
test("failed, empty or undersized reports cannot pass", () => {
  const report = { success: true, numFailedTests: 0, numFailedTestSuites: 0, numPassedTests: 7 };
  assert.equal(reportPassed(report, 7), true);
  for (const changed of [{}, { ...report, success: false }, { ...report, numFailedTests: 1 }, { ...report, numPassedTests: 0 }]) assert.equal(reportPassed(changed, 7), false);
});
test("every named regression must pass even if other cases exceed the minimum", () => {
  const report = { success: true, numFailedTests: 0, numFailedTestSuites: 0, numPassedTests: 20,
    testResults: [{ assertionResults: [{ fullName: "exact safety regression", status: "passed" }] }] };
  assert.equal(reportPassed(report, 1, ["exact safety regression"]), true);
  assert.equal(reportPassed(report, 1, ["misspelled safety regression"]), false);
  assert.equal(reportPassed({ ...report, testResults: [] }, 1, ["exact safety regression"]), false);
});
test("name exclusions are separate from selected tests intentionally skipped", () => {
  const report = { numPassedTests: 1, numFailedTests: 0, numPendingTests: 2, numTodoTests: 0,
    testResults: [{ assertionResults: [{ fullName: "selected passing", status: "passed" },
      { fullName: "selected opt-in", status: "pending" }, { fullName: "unrelated excluded", status: "pending" }] }] };
  assert.deepEqual(summarizeTests(report, "selected"), { passed: 1, failed: 0, skipped: 1, excludedByNameFilter: 1, todo: 0 });
});
