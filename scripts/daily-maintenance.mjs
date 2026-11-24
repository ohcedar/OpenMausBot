import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function git(cwd, ...args) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }).trimEnd();
}

function save(path, value) {
  writeFileSync(`${path}.tmp`, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  renameSync(`${path}.tmp`, path);
}

function digest(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function heads(repo) {
  return Object.fromEntries(git(repo, 'for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads').split('\n').filter(Boolean).map(line => line.split(' ')));
}

function worktrees(repo) {
  return git(repo, 'worktree', 'list', '--porcelain', '-z').split('\0\0').filter(Boolean);
}

function clean(repo) {
  requireThat(!git(repo, 'status', '--porcelain', '--untracked-files=no'), `Tracked changes in ${repo}`);
}

function commit(repo, value) {
  requireThat(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value ?? ''), 'An exact commit ID is required');
  return git(repo, 'rev-parse', '--verify', `${value}^{commit}`);
}

function verifyBundle(repo, state) {
  requireThat(state.prerequisites?.bundleSha256 && state.prerequisites?.verifiedAt, 'Missing verified recovery prerequisites');
  requireThat(git(repo, 'rev-parse', '--verify', state.recoveryRef) === state.baseline, 'Recovery ref differs from baseline main');
  requireThat(digest(state.bundle) === state.prerequisites.bundleSha256, 'Recovery bundle hash differs');
  git(repo, 'bundle', 'verify', state.bundle);
  requireThat(git(repo, 'bundle', 'list-heads', state.bundle) === `${state.baseline} ${state.recoveryRef}`, 'Recovery bundle has wrong head');
}

function validate(repo, state) {
  const held = JSON.parse(readFileSync(join(state.common, 'omb-daily-maintenance', 'owner.lock', 'owner.json'), 'utf8'));
  requireThat(held.owner === state.owner && held.run === state.run, 'Run lost its owner lock');
  requireThat(state.phase === 'ready' || state.phase === 'integrating', `Run is not ready: ${state.phase}`);
  requireThat(git(repo, 'rev-parse', 'refs/heads/main') === state.baseline, 'Main moved from captured baseline');
  verifyBundle(repo, state);
  const currentHeads = heads(repo);
  for (const [ref, sha] of Object.entries(state.heads)) requireThat(currentHeads[ref] === sha, `Original branch changed: ${ref}`);
  const currentTrees = worktrees(repo);
  for (const tree of state.worktrees) requireThat(currentTrees.includes(tree), 'Original worktree registration changed');
  requireThat(git(state.candidate, 'rev-parse', '--path-format=absolute', '--git-common-dir') === state.common, 'Candidate belongs to another repository');
  requireThat(git(state.candidate, 'symbolic-ref', 'HEAD') === state.candidateRef, 'Candidate branch changed');
}

async function promote(repo, state, statePath, target) {
  requireThat(state.upstream, 'No guarded integration was attempted');
  requireThat(git(state.candidate, 'rev-parse', 'HEAD') === target, 'Candidate differs from qualified head');
  clean(state.candidate);
  clean(state.mainWorktree);
  for (const ancestor of [state.baseline, state.upstream]) git(repo, 'merge-base', '--is-ancestor', ancestor, target);
  const child = spawn('git', ['-C', repo, 'update-ref', '--stdin'], { stdio: ['pipe', 'pipe', 'pipe'] });
  const exited = new Promise((resolveExit, reject) => {
    child.on('error', reject);
    child.on('close', code => resolveExit(code));
  });
  let errors = '';
  child.stderr.on('data', data => { errors += data; });
  let output = '';
  const prepared = new Promise(resolvePrepared => {
    child.stdout.on('data', data => {
      output += data;
      if (output.includes('prepare: ok\n')) resolvePrepared();
    });
  });
  const verifications = Object.entries(state.heads).filter(([ref]) => ref !== 'refs/heads/main').map(([ref, sha]) => `verify ${ref} ${sha}`);
  child.stdin.write(['start', `update refs/heads/main ${target} ${state.baseline}`, `verify ${state.recoveryRef} ${state.baseline}`, `verify ${state.candidateRef} ${target}`, ...verifications, 'prepare', ''].join('\n'));
  try {
    await Promise.race([prepared, exited.then(() => { throw new Error(`Cannot lock promotion refs: ${errors}`); })]);
    validate(repo, state);
    state.phase = 'promoting';
    state.qualifiedHead = target;
    save(statePath, state);
    git(state.mainWorktree, 'read-tree', '-m', '-u', state.baseline, target);
    child.stdin.end('commit\n');
    requireThat(await exited === 0, `Promotion ref commit failed; inspect run before recovery: ${errors}`);
    state.phase = 'promoted';
    state.promotedAt = new Date().toISOString();
    save(statePath, state);
  } finally {
    if (!child.stdin.writableEnded) child.stdin.end('abort\n');
    await exited;
  }
}

async function run() {
  const [operation, ...args] = process.argv.slice(2);
  requireThat(['begin', 'check', 'integrate', 'promote', 'release'].includes(operation), 'Usage: daily-maintenance.mjs begin|check|integrate|promote|release --owner TOKEN [--run YYYYMMDD-label --candidate PATH | --upstream SHA | --head SHA]');
  requireThat(args.length % 2 === 0, 'Options require values');
  const options = Object.fromEntries(Array.from({ length: args.length / 2 }, (_, i) => [args[i * 2], args[i * 2 + 1]]));
  const allowed = ['--owner', ...(operation === 'begin' ? ['--run', '--candidate'] : operation === 'integrate' ? ['--upstream'] : operation === 'promote' ? ['--head'] : [])];
  requireThat(Object.keys(options).every(key => allowed.includes(key)), 'Unknown option');
  requireThat(/^[a-zA-Z0-9-]{16,100}$/.test(options['--owner'] ?? ''), 'Use a unique owner token of 16–100 letters, digits or hyphens');
  const repo = process.cwd();
  const common = git(repo, 'rev-parse', '--path-format=absolute', '--git-common-dir');
  const storage = join(common, 'omb-daily-maintenance');
  const lock = join(storage, 'owner.lock');
  const ownerPath = join(lock, 'owner.json');
  const owner = options['--owner'];
  if (operation === 'begin') {
    const id = options['--run'];
    requireThat(/^\d{8}-[a-zA-Z0-9-]+$/.test(id ?? ''), 'Run ID must be YYYYMMDD-label');
    requireThat(options['--candidate'], 'Candidate path is required');
    mkdirSync(join(storage, 'runs'), { recursive: true });
    mkdirSync(lock);
    save(ownerPath, { owner, run: id });
    const directory = join(storage, 'runs', id);
    mkdirSync(directory, { recursive: false });
    const baseline = git(repo, 'rev-parse', '--verify', 'refs/heads/main');
    const trees = worktrees(repo);
    const mainTree = trees.find(tree => tree.split('\0').includes('branch refs/heads/main'));
    requireThat(mainTree, 'Main must have a registered worktree');
    const mainWorktree = mainTree.split('\0')[0].slice('worktree '.length);
    clean(mainWorktree);
    const state = { owner, run: id, common, baseline, mainWorktree, heads: heads(repo), worktrees: trees, candidate: resolve(options['--candidate']), candidateRef: `refs/heads/codex/daily-${id}`, recoveryRef: `refs/heads/recovery/daily-${id}`, bundle: join(directory, 'recovery.bundle'), phase: 'preparing' };
    const statePath = join(directory, 'state.json');
    save(statePath, state);
    git(repo, 'update-ref', state.recoveryRef, baseline, '0'.repeat(baseline.length));
    git(repo, 'bundle', 'create', state.bundle, state.recoveryRef);
    git(repo, 'bundle', 'verify', state.bundle);
    const proof = mkdtempSync(join(tmpdir(), 'omb-recovery-proof-'));
    try {
      git(proof, 'init', '--bare', '--quiet');
      git(proof, 'fetch', '--quiet', state.bundle, `${state.recoveryRef}:${state.recoveryRef}`);
      git(proof, 'fsck', '--full');
      requireThat(git(proof, 'rev-parse', state.recoveryRef) === baseline, 'Bundle cannot restore baseline');
    } finally { rmSync(proof, { recursive: true, force: true }); }
    state.prerequisites = { verifiedAt: new Date().toISOString(), bundleSha256: digest(state.bundle) };
    state.phase = 'ready';
    save(statePath, state);
    verifyBundle(repo, state);
    requireThat(git(repo, 'rev-parse', 'refs/heads/main') === baseline, 'Main moved during recovery preparation');
    git(repo, 'worktree', 'add', '-b', state.candidateRef.slice('refs/heads/'.length), state.candidate, baseline);
    validate(repo, state);
    process.stdout.write(`${JSON.stringify({ lock, statePath, ...state }, null, 2)}\n`);
    return;
  }
  const held = JSON.parse(readFileSync(ownerPath, 'utf8'));
  requireThat(held.owner === owner, 'Incorrect owner; lock is held by another run');
  requireThat(/^\d{8}-[a-zA-Z0-9-]+$/.test(held.run), 'Invalid lock run');
  if (operation === 'release') {
    rmSync(lock, { recursive: true });
    process.stdout.write('Owner lock released; recovery artifacts retained\n');
    return;
  }
  const statePath = join(storage, 'runs', held.run, 'state.json');
  const state = JSON.parse(readFileSync(statePath, 'utf8'));
  requireThat(state.owner === owner && state.run === held.run && state.common === common, 'Run does not match owner lock');
  validate(repo, state);
  if (operation === 'integrate') {
    requireThat(!state.upstream, 'Integration already attempted; resolve and commit only in the recorded candidate');
    clean(state.candidate);
    requireThat(git(state.candidate, 'rev-parse', 'HEAD') === state.baseline, 'Candidate moved before integration');
    const upstream = commit(repo, options['--upstream']);
    try { git(repo, 'rev-list', '--objects', '--quiet', '--missing=error', upstream); }
    catch { throw new Error('Pinned upstream objects are unavailable; materialize its reviewed missing objects under this owner before integration'); }
    state.upstream = upstream;
    state.phase = 'integrating';
    save(statePath, state);
    git(state.candidate, 'merge', '--no-edit', state.upstream);
  } else if (operation === 'promote') {
    await promote(repo, state, statePath, commit(repo, options['--head']));
  }
  process.stdout.write(`${JSON.stringify(state, null, 2)}\n`);
}

run().catch(error => {
  process.stderr.write(`Daily maintenance stopped: ${error.message}\n`);
  process.exitCode = 1;
});
