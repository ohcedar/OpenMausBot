import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const script = fileURLToPath(new URL('./daily-maintenance.mjs', import.meta.url));
const owner = 'test-owner-123456789';
const other = 'other-owner-123456789';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'omb-maintenance-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const repo = join(root, 'repo');
  mkdirSync(repo);
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '--quiet', '--initial-branch=main');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  writeFileSync(join(repo, 'local.txt'), 'local baseline\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'baseline');
  const baseline = git('rev-parse', 'HEAD');
  git('checkout', '--quiet', '-b', 'upstream-fixture');
  writeFileSync(join(repo, 'upstream.txt'), 'upstream change\n');
  git('add', '.');
  git('commit', '--quiet', '-m', 'upstream');
  const upstream = git('rev-parse', 'HEAD');
  git('checkout', '--quiet', 'main');
  git('branch', 'unrelated', baseline);
  const unrelated = join(root, 'unrelated');
  git('worktree', 'add', '--quiet', unrelated, 'unrelated');
  writeFileSync(join(unrelated, 'local.txt'), 'unrelated dirty worktree\n');
  writeFileSync(join(repo, 'personal.txt'), 'untracked user file\n');
  const candidate = join(root, 'candidate');
  const invoke = (operation, args = [], cwd = repo, token = owner) => spawnSync(process.execPath, [script, operation, '--owner', token, ...args], { cwd, encoding: 'utf8', timeout: 15000 });
  const ok = (operation, args = [], cwd, token) => {
    const result = invoke(operation, args, cwd, token);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  const fail = (operation, args = [], pattern = /Daily maintenance stopped/, cwd, token) => {
    const result = invoke(operation, args, cwd, token);
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, pattern);
    return result;
  };
  const begin = () => JSON.parse(ok('begin', ['--run', '20261117-fixture', '--candidate', candidate]));
  return { root, repo, git, baseline, upstream, candidate, unrelated, invoke, ok, fail, begin };
}

function unchanged(f) {
  assert.equal(f.git('rev-parse', 'main'), f.baseline);
  assert.equal(f.git('rev-parse', 'unrelated'), f.baseline);
  assert.equal(readFileSync(join(f.unrelated, 'local.txt'), 'utf8'), 'unrelated dirty worktree\n');
  assert.equal(readFileSync(join(f.repo, 'personal.txt'), 'utf8'), 'untracked user file\n');
}

test('successful recovery, integration and atomic promotion preserve unrelated state', t => {
  const f = fixture(t);
  const state = f.begin();
  assert.equal(f.git('rev-parse', state.recoveryRef), f.baseline);
  assert.equal(state.baseline, f.baseline);
  assert.ok(state.prerequisites.bundleSha256);
  f.ok('check', [], f.unrelated);
  unchanged(f);
  f.ok('integrate', ['--upstream', f.upstream], f.candidate);
  unchanged(f);
  f.ok('promote', ['--head', f.upstream]);
  assert.equal(f.git('rev-parse', 'main'), f.upstream);
  assert.equal(f.git('status', '--porcelain', '--untracked-files=no'), '');
  assert.equal(readFileSync(join(f.repo, 'upstream.txt'), 'utf8'), 'upstream change\n');
  assert.equal(f.git('rev-parse', 'unrelated'), f.baseline);
  assert.equal(readFileSync(join(f.unrelated, 'local.txt'), 'utf8'), 'unrelated dirty worktree\n');
  assert.equal(readFileSync(join(f.repo, 'personal.txt'), 'utf8'), 'untracked user file\n');
  assert.equal(JSON.parse(readFileSync(state.statePath)).phase, 'promoted');
  f.fail('promote', ['--head', f.upstream], /Run is not ready/);
  f.ok('release');
  assert.equal(f.git('rev-parse', state.recoveryRef), f.baseline);
  assert.ok(readFileSync(state.bundle).length);
});

for (const boundary of ['integrate', 'promote']) {
  for (const problem of ['missing ref', 'wrong ref', 'missing prerequisites', 'missing bundle', 'corrupt bundle', 'moved main', 'incorrect owner', 'missing lock', 'changed lock owner', 'changed branch', 'removed worktree']) {
    test(`${boundary} fails closed: ${problem}`, t => {
      const f = fixture(t);
      const state = f.begin();
      if (boundary === 'promote') f.ok('integrate', ['--upstream', f.upstream]);
      if (problem === 'missing ref') f.git('update-ref', '-d', state.recoveryRef);
      if (problem === 'wrong ref') f.git('update-ref', state.recoveryRef, f.upstream);
      if (problem === 'missing prerequisites') {
        delete state.prerequisites;
        writeFileSync(state.statePath, JSON.stringify(state));
      }
      if (problem === 'missing bundle') rmSync(state.bundle);
      if (problem === 'corrupt bundle') writeFileSync(state.bundle, 'tampered bundle');
      if (problem === 'moved main') f.git('update-ref', 'refs/heads/main', f.upstream, f.baseline);
      if (problem === 'missing lock') rmSync(state.lock, { recursive: true });
      if (problem === 'changed lock owner') writeFileSync(join(state.lock, 'owner.json'), JSON.stringify({ owner: other, run: state.run }));
      if (problem === 'changed branch') f.git('update-ref', 'refs/heads/unrelated', f.upstream);
      if (problem === 'removed worktree') f.git('worktree', 'remove', '--force', f.unrelated);
      const mainBefore = f.git('rev-parse', 'main');
      const headBefore = execFileSync('git', ['-C', f.candidate, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
      f.fail(boundary, [boundary === 'integrate' ? '--upstream' : '--head', f.upstream], /Daily maintenance stopped/, f.candidate, problem === 'incorrect owner' ? other : owner);
      assert.equal(f.git('rev-parse', 'main'), mainBefore);
      assert.equal(execFileSync('git', ['-C', f.candidate, 'rev-parse', 'HEAD'], { encoding: 'utf8' }), headBefore);
    });
  }
}

test('a second owner in another worktree cannot acquire or release even an old lock', t => {
  const f = fixture(t);
  const state = f.begin();
  writeFileSync(join(state.lock, 'ancient-marker'), '1999-01-01');
  f.fail('begin', ['--run', '20261118-second', '--candidate', join(f.root, 'second')], /EEXIST/, f.unrelated, other);
  f.fail('release', [], /Incorrect owner/, f.unrelated, other);
  unchanged(f);
  f.ok('check');
});

test('a recovery branch is never overwritten and a failed begin retains its owner lock', t => {
  const f = fixture(t);
  const ref = 'refs/heads/recovery/daily-20261117-fixture';
  f.git('update-ref', ref, f.upstream);
  f.fail('begin', ['--run', '20261117-fixture', '--candidate', f.candidate], /cannot lock ref/);
  assert.equal(f.git('rev-parse', ref), f.upstream);
  f.fail('begin', ['--run', '20261118-second', '--candidate', f.candidate], /EEXIST/, f.unrelated, other);
  unchanged(f);
  f.ok('release');
});

test('promotion requires guarded integration and an exact qualified candidate head', t => {
  const f = fixture(t);
  f.begin();
  f.fail('promote', ['--head', f.baseline], /No guarded integration/);
  f.ok('integrate', ['--upstream', f.upstream]);
  f.fail('promote', ['--head', f.baseline], /Candidate differs/);
  unchanged(f);
});

test('tracked main edits and untracked collisions stop promotion without changing main', t => {
  const f = fixture(t);
  const state = f.begin();
  f.ok('integrate', ['--upstream', f.upstream]);
  writeFileSync(join(f.repo, 'local.txt'), 'user tracked edits\n');
  f.fail('promote', ['--head', f.upstream], /Tracked changes/);
  assert.equal(readFileSync(join(f.repo, 'local.txt'), 'utf8'), 'user tracked edits\n');
  writeFileSync(join(f.repo, 'local.txt'), 'local baseline\n');
  writeFileSync(join(f.repo, 'upstream.txt'), 'user collision\n');
  f.fail('promote', ['--head', f.upstream], /would be overwritten/);
  assert.equal(f.git('rev-parse', 'main'), f.baseline);
  assert.equal(readFileSync(join(f.repo, 'upstream.txt'), 'utf8'), 'user collision\n');
  assert.equal(f.git('status', '--porcelain', '--untracked-files=no'), '');
  assert.equal(JSON.parse(readFileSync(state.statePath)).phase, 'promoting');
  f.fail('promote', ['--head', f.upstream], /Run is not ready/);
});


test('a divergent upstream merge can be qualified and promoted', t => {
  const f = fixture(t);
  writeFileSync(join(f.repo, 'second-local.txt'), 'retained local change\n');
  f.git('add', 'second-local.txt');
  f.git('commit', '--quiet', '-m', 'local divergence');
  const baseline = f.git('rev-parse', 'main');
  f.begin();
  f.ok('integrate', ['--upstream', f.upstream]);
  const target = execFileSync('git', ['-C', f.candidate, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  assert.notEqual(target, f.upstream);
  assert.equal(f.git('show', '-s', '--format=%P', target), `${baseline} ${f.upstream}`);
  f.ok('promote', ['--head', target]);
  assert.equal(f.git('rev-parse', 'main'), target);
  assert.equal(readFileSync(join(f.repo, 'second-local.txt'), 'utf8'), 'retained local change\n');
  assert.equal(readFileSync(join(f.repo, 'upstream.txt'), 'utf8'), 'upstream change\n');
});

test('a conflicting main ref lock blocks promotion before any worktree update', t => {
  const f = fixture(t);
  const state = f.begin();
  f.ok('integrate', ['--upstream', f.upstream]);
  writeFileSync(join(f.repo, '.git', 'refs', 'heads', 'main.lock'), 'another Git transaction\n');
  f.fail('promote', ['--head', f.upstream], /Cannot lock promotion refs/);
  unchanged(f);
  assert.equal(f.git('status', '--porcelain', '--untracked-files=no'), '');
  assert.equal(JSON.parse(readFileSync(state.statePath)).phase, 'integrating');
});


for (const promised of [false, true]) {
  test(`missing upstream ${promised ? "promised" : "unclassified"} blob leaves integration safely retryable`, t => {
    const f = fixture(t);
    const state = f.begin();
    const blob = f.git("rev-parse", `${f.upstream}:upstream.txt`);
    const blobPath = join(f.repo, ".git", "objects", blob.slice(0, 2), blob.slice(2));
    const original = readFileSync(blobPath);
    if (promised) {
      const tree = f.git("rev-parse", `${f.upstream}^{tree}`);
      const prefix = join(f.repo, ".git", "objects", "pack", "promised-fixture");
      const pack = execFileSync("git", ["-C", f.repo, "pack-objects", prefix], {
        encoding: "utf8", input: `${f.upstream}\n${tree}\n`, timeout: 15000,
      }).trim();
      writeFileSync(`${prefix}-${pack}.promisor`, "");
      f.git("config", "remote.upstream.promisor", "true");
      f.git("config", "remote.upstream.partialclonefilter", "blob:none");
      f.git("config", "remote.upstream.url", "file:///this-fixture-must-not-be-contacted");
    }
    const config = readFileSync(join(f.repo, ".git", "config"));
    rmSync(blobPath);
    f.fail("integrate", ["--upstream", f.upstream], /Pinned upstream objects are unavailable/);
    const failed = JSON.parse(readFileSync(state.statePath));
    assert.equal(failed.phase, "ready");
    assert.equal(failed.upstream, undefined);
    unchanged(f);
    assert.equal(execFileSync("git", ["-C", f.candidate, "status", "--porcelain"], { encoding: "utf8" }), "");
    assert.deepEqual(readFileSync(join(f.repo, ".git", "config")), config);
    f.ok("check");
    writeFileSync(blobPath, original);
    f.ok("integrate", ["--upstream", f.upstream]);
    assert.equal(execFileSync("git", ["-C", f.candidate, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(), f.upstream);
    f.ok("release");
  });
}
