import { readFileSync, existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { resolve, relative, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";

export function validatePlan(plan, root) {
  const ids = new Set();
  if (!plan.groups?.length) throw new Error("No maintenance groups selected");
  for (const group of plan.groups) {
    if (!group.id || ids.has(group.id)) throw new Error("Duplicate or missing group ID");
    ids.add(group.id);
    if (!group.files?.length || !(group.minimumTests > 0)) throw new Error("An explicit test selection is required");
    for (const file of group.files) {
      if (relative(root, resolve(root, file)).startsWith("..") || !file.endsWith(".test.ts") || !existsSync(resolve(root, file))) {
        throw new Error(`Invalid test path: ${file}`);
      }
    }
    if (group.testNamePattern) {
      new RegExp(group.testNamePattern);
      if (!group.requiredNamePatterns?.length) throw new Error("Filtered groups require named coverage checks");
      for (const pattern of group.requiredNamePatterns) new RegExp(pattern);
    }
  }
  return plan.groups;
}

export function reportPassed(report, minimumTests, requiredNamePatterns = []) {
  const passedNames = (report.testResults ?? []).flatMap(file => file.assertionResults ?? [])
    .filter(test => test.status === "passed").map(test => test.fullName ?? test.title);
  return report.success === true && report.numFailedTests === 0 && report.numFailedTestSuites === 0
    && report.numPassedTests >= minimumTests
    && requiredNamePatterns.every(pattern => passedNames.some(name => new RegExp(pattern).test(name)));
}

export function summarizeTests(report, testNamePattern) {
  const excluded = testNamePattern ? (report.testResults ?? []).flatMap(file => file.assertionResults ?? [])
    .filter(test => !new RegExp(testNamePattern).test(test.fullName ?? test.title)).length : 0;
  return { passed: report.numPassedTests, failed: report.numFailedTests,
    skipped: (report.numPendingTests ?? 0) - excluded, excludedByNameFilter: excluded, todo: report.numTodoTests };
}

async function run() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const manifestPath = resolve(root, "scripts/testing/local-maintenance.json");
  const plan = JSON.parse(readFileSync(manifestPath, "utf8"));
  const groups = validatePlan(plan, root);
  if (process.argv.includes("--list")) { console.log(JSON.stringify(plan, null, 2)); return; }
  const receiptFlag = process.argv.indexOf("--receipt");
  if (receiptFlag >= 0 && !process.argv[receiptFlag + 1]) throw new Error("--receipt requires a path");
  const receiptPath = resolve(process.cwd(), receiptFlag >= 0 ? process.argv[receiptFlag + 1] : "local-maintenance-result.json");
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).trim();
  const sha = bytes => createHash("sha256").update(bytes).digest("hex");
  const temp = mkdtempSync(resolve(tmpdir(), "openmausbot-maintenance-"));
  const started = Date.now();
  const receipt = { startedAtUtc: new Date(started).toISOString(), sourceCommit: git("rev-parse", "HEAD"),
    workingTreeStatus: git("status", "--porcelain"), trackedOverlaySha256: sha(git("diff", "--binary", "HEAD")),
    manifestSha256: sha(readFileSync(manifestPath)), runnerSha256: sha(readFileSync(fileURLToPath(import.meta.url))),
    packageManager: JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")).packageManager,
    reportsDirectory: temp, groups: [] };
  const save = () => writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + "\n");
  save();
  const warning = setTimeout(() => console.warn("Maintenance validation exceeded 30 minutes: report the active check and revise the plan; do not silently skip it."), plan.warningMinutes * 60_000);
  warning.unref();
  for (const group of groups) {
    const output = resolve(temp, `${group.id}.json`);
    const args = ["pnpm", "exec", "vitest", "run", "--configLoader", "runner", "--reporter=default", "--reporter=json", `--outputFile.json=${output}`, ...group.files];
    if (group.testNamePattern) args.push("--testNamePattern", group.testNamePattern);
    const at = Date.now();
    console.log(`Maintenance ${group.id}: ${group.files.length} explicit files${group.testNamePattern ? ", named regression selection" : ""}`);
    const exitCode = await new Promise((accept, reject) => {
      const child = spawn("corepack", args, { cwd: root, stdio: "inherit" });
      child.on("error", reject); child.on("exit", (code, signal) => accept(code ?? `signal:${signal}`));
    });
    const report = existsSync(output) ? JSON.parse(readFileSync(output, "utf8")) : {};
    receipt.groups.push({ id: group.id, command: ["corepack", ...args], exitCode,
      durationSeconds: (Date.now() - at) / 1000, passed: exitCode === 0 && reportPassed(report, group.minimumTests, group.requiredNamePatterns),
      tests: summarizeTests(report, group.testNamePattern), reportPath: output });
    save();
  }
  clearTimeout(warning);
  receipt.completedAtUtc = new Date().toISOString();
  receipt.durationSeconds = (Date.now() - started) / 1000;
  receipt.passed = receipt.groups.every(group => group.passed);
  save(); console.log(JSON.stringify(receipt, null, 2));
  process.exitCode = receipt.passed ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  run().catch(error => { console.error(error); process.exitCode = 1; });
}
