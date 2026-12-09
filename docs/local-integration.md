# Local main maintenance

The working branch is local `main`. It owns the latest upstream code, all
supported local features, and their ongoing fixes. The former
`codex/local-integration-20261019` branch is retired and preserved as history. The separate upstream PR branches
are frozen, so routine maintenance does not require seven parallel implementations
or seven independent refreshes.

On October 28 the user retired the local #3291 picker and billing explanation
in favor of upstream's redesigned picker. Keep its frozen PR and historical
evidence, but do not reintroduce its arrangement card, agent/direct grouping,
special billing copy, or opaque provider surface. The compact manifest now
selects upstream picker regressions while retaining the local context, authority
and review purposes. This retirement does not alter the manual context-window
override or any approval safeguard.

## Daily upstream maintenance

The cloud automation **Update OpenMausBot** runs daily at 8:00 a.m.
America/New_York. Coordinate task `01a16968-07ab-709c-a25e-e707abbda023`
first and wait for its result before maintenance. The native Codex automation
**Update OpenMausBot main daily** is deleted; do not recreate it or schedule a
second owner. Scheduler configuration is managed separately from this repository.

Use the shared entry point below for recovery, integration and promotion. Use
the compact validation selection plus affected tests and isolated fixtures.
Preserve unrelated working changes and stop if their ownership is ambiguous.
Record the upstream revision, retained behavior, verification and blockers.
Never push or publish without an explicit user request, and do not update the
retired integration branch or frozen PR branches.

The December 9 compact selection follows the current upstream test-file split; retain the December 8 discovery retirement and exact protocol-history intent. Keep all testing local. Dated guard receipts identify the exact candidate/package and any gaps.

### Portable checkpoint strategy

The December 9 user-directed setting defaults Codex and OpenCode to Maus-owned cumulative prose with the existing literal tail. Their native agent fork APIs cannot establish a tool-excluded, byte/token-identical provider prefix, so use the restricted independent helper and record cold-cache behavior honestly. Direct local compatible chat sessions can attempt a cache-assisted request only with exact retained wire context, matching rendered-token proxy and actual count checks, `tool_choice: none` and no tool execution; reported cached input is evidence, not a promise of residency. The optional `context.checkpointStrategy: "native-first"` retains native-first behavior for compatible configurations; `"portable"` opts other engines with qualified helpers into portable preference. A native engine's own background compaction can still happen, without becoming a portable checkpoint.

For OpenCode 2, source missing model capacity from exact configured provider/model metadata and keep the selected model confirmed. Do not alter the user's configuration files during verification. Verify native and mock runner behavior with temporary homes, local synthetic endpoints, no real tool calls, and durable-history tests before release.

## Updating upstream with the safety entry point

Deployment requires integrating the verified safety-tool commit into maintained
`main` and updating the cloud automation prompt to require these commands. A
copy on an isolated feature branch does not protect daily runs. Preserve the
cloud job's coordination, validation and delivery requirements when updating its
prompt; repository documentation does not change scheduler configuration.

Run these commands from the maintained repository after reading the local intent
inventory and assessment. Choose a unique dated run ID and candidate path. The
owner token identifies this one run; keep it for subsequent commands and never
share it with a concurrent runner.

```sh
OWNER=$(node -e 'console.log(crypto.randomUUID())')
RUN="$(date +%Y%m%d)-$(date +%H%M%S)-cloud"
CANDIDATE="/tmp/omb-$RUN-candidate"
node scripts/daily-maintenance.mjs begin --owner "$OWNER" --run "$RUN" --candidate "$CANDIDATE"
```

`begin` atomically creates `omb-daily-maintenance/owner.lock` in the shared Git
common directory, so linked worktrees contend for the same owner. It captures
`main`, original branch tips and worktree registrations; requires tracked changes
in the main worktree to be clean; and creates
`recovery/daily-<RUN>` at that exact baseline using a non-overwriting ref update.
It creates a bundle containing that recovery branch and its full reachable
history, runs `git bundle verify`, restores it into a disposable bare repository,
and runs `git fsck --full`. The run record stores the bundle SHA-256 and verified
prerequisites before the candidate branch/worktree is created. JSON output gives
the exact lock, record, recovery ref and bundle paths. Existing runs, refs and
candidate paths are never overwritten. The bundle covers baseline main history;
it does not back up uncommitted files or every unrelated ref.

After recovery succeeds, fetch only `upstream/main`, pin the exact fetched commit,
complete the required intent assessment, and use guarded integration:

```sh
git fetch upstream main
UPSTREAM=$(git rev-parse refs/remotes/upstream/main)
node scripts/daily-maintenance.mjs check --owner "$OWNER"
node scripts/daily-maintenance.mjs integrate --owner "$OWNER" --upstream "$UPSTREAM"
```

Before integration, verify the pinned commit's complete reachable object closure with
`GIT_NO_LAZY_FETCH=1 git rev-list --objects --quiet --missing=error "$UPSTREAM"`.
An upstream remote configured with `blob:none` intentionally omits file objects;
that is different from a missing object in baseline main. The guard now runs
this availability check before recording an integration attempt, and its Git
commands disable implicit lazy fetches. An unavailable pin leaves the owner and
candidate ready, so completing the bounded object preparation can precede the
first actual merge attempt.

For a partial-clone omission, enumerate only the fixed pin's missing IDs with
`GIT_NO_LAZY_FETCH=1 git rev-list --objects --missing=print "$UPSTREAM"` and
confirm `--missing=allow-promisor` accepts that closure. Review the list, exclude
any separately preserved non-main omissions, and require complete commits/trees
with `--filter=blob:none --missing=error` before requesting missing blobs.
Git's promisor fetch uses command-local `fetch.negotiationAlgorithm=noop`;
without it, negotiation against commits already held can leave wanted blobs
unfetched. Send only the reviewed IDs through `git -c credential.helper=
-c http.extraHeader= -c fetch.negotiationAlgorithm=noop fetch --no-tags
--no-write-fetch-head --no-auto-maintenance --no-write-commit-graph
--recurse-submodules=no --filter=blob:none --stdin upstream`.
Do not change persistent fetch configuration, contact origin, move refs or
hydrate unrelated omissions. Verify each returned type/object ID, complete pin
closure, unchanged refs/configuration and preserved exclusions before proceeding.
A non-promisor omission, changed main or unverifiable recovery still needs its
own diagnosis rather than automatic repair.

A legacy failed run that already recorded an attempt and has no merge state
must not be edited or retried ad hoc. After checking the exact owner, no active
command, clean unchanged candidate, valid recovery and preservation, use its
matching `release`, retain its evidence, and start a fresh guarded `begin` with
a unique run/candidate and the same reviewed pin. Never clear the lock directly.

`integrate` merges the exact pinned commit only in the recorded candidate. On
conflict, resolve and commit there; do not invoke `integrate` a second time.
Commit compatibility and evidence changes there, preserving local history and
prior conflict resolutions. Run the compact purpose checks and concrete
diff-driven regressions, isolated workflow fixtures, applicable type/lint/locale
checks and builds. Qualification, artifact provenance, installed-app preservation
and running-output checks remain required by the relevant recipes; the entry
point does not run or interpret those checks. Capture the exact qualified head,
then promote it using the same maintained entry point:

```sh
QUALIFIED_HEAD=$(git -C "$CANDIDATE" rev-parse HEAD)
node scripts/daily-maintenance.mjs promote --owner "$OWNER" --head "$QUALIFIED_HEAD"
node scripts/daily-maintenance.mjs release --owner "$OWNER"
```

Every `check`, `integrate` and `promote` rechecks the owner, captured main,
recovery ref, bundle hash/verification/head, original branches and original
worktree registrations. Promotion requires a clean tracked main/candidate,
the exact qualified candidate head and ancestry from both baseline and pinned
upstream. A prepared Git ref transaction locks main, recovery, candidate and
original branch refs, with expected old values, while `read-tree -m -u` updates
the main worktree; untracked collisions are refused. Only then does the
transaction advance main. Unrelated branches, worktrees and noncolliding
untracked files are preserved.

A failure retains the owner lock and recovery artifacts. There is no timeout,
automatic stale-lock removal or force-unlock option. The matching owner can
explicitly `release` an abandoned run after inspecting the record and confirming
no command from that run is active. If the token is lost, inspect the lock and
process state and obtain explicit manual recovery direction; do not infer that
an old timestamp makes a lock disposable. Do not run commands concurrently using
the same token. A crash during promotion can leave the index/worktree advanced
while the main ref stays at baseline; a `promoting` record blocks retries. Inspect
and reconcile that exact state manually before releasing or starting another run.
Recovery branches, bundles and records remain after release.

These gates enforce this entry point's operations. They cannot prevent an
operator from issuing arbitrary direct Git commands, editing safety records or
changing files concurrently outside the workflow. Do not replace these operations
with direct merges/ref updates or a scratch promotion script. New preservation
requirements belong in this shared tool and its temporary-Git tests:

```sh
node --test scripts/daily-maintenance.node-test.mjs
```

Before packaging, check `local-integration-manifest.json` and any newer feature
branches for intended changes that have not reached `main`. Recovery and
historical branches can contain superseded implementations; their existence does
not authorize merging all of them. Keep a record of any deliberate omission.

Use `release/mac-arm64/OpenMausBot.app` and the local signing configuration
specified in the root agent instructions. Deliver completed builds at that path;
the user moves the app into Applications. An empty output directory after that
move is expected, so do not restore an older app there. Building does not replace
the app in Applications. Never overwrite a running app or stop the user's app
yourself.

If signature verification fails only in an isolated executor, record that result
separately from a normal-Terminal verification. The user can run
`/usr/bin/codesign --verify --deep --strict --verbose=2` on both
`/System/Applications/Calculator.app` and the exact build artifact. Do not change
trust settings based only on an executor trust-service error.

The October 27 merge with upstream `3c239b8237049b3ab27aa1c4eba88a94546c6454` preserved the local manual context override, transient Chief authority, native permission ceilings, isolated review and picker explanations. The candidate merge commit is `5c80ba8ba355c77ad492dfc7051a22d4f226a31d`; the assessment and build receipt record later documentation/artifact steps.

The October 28 merge with upstream `f750fdab7d5f2406da64e45ea3a54bbbd62448fd` (0.1.130) explicitly retires #3291 from local integration. The committed build source is `80be7b7db42bf033ec5316b8ada8b1165a8450f4`. It retains the manual context override and fixes native LM Studio loaded-capacity propagation. The compact selection passed 276/276 in 39.586 seconds; focused changed-behavior, type, lint, locale and Electron syntax checks passed. The staged arm64 artifact and dated receipt record source, native asset, package smoke and signature verification.

The October 29 candidate pins upstream `c97fdf86c313bec60b622e4d8e4f0a33a9215606` (0.1.132). It adopts upstream schema/tool-limit changes while retaining bounded discovery with every authorized capability reachable, original argument validation and exact merged-action scopes. New reply-wait settings coexist with manual context overrides; #3291 remains retired. Qualified build source is `66cc115ef2e9054546f583ae9e2cb292f0d8b69a`; the compact runner passed 280 tests in 36.786 seconds. Exact qualification and delivery are recorded in the dated task receipt.

The October 30 candidate pins upstream `10af83e74dd7b5f7895fa498e0009c6ccc12a813` (0.1.134). The new long-wait transport and local-server liveness logic lives in the existing completion helper, preserving checkpoint prefill/idle controls and host Stop. Upstream member settings restrictions also protect local review controls. The shared reply-wait Select and local VM extraction now use upstream equivalents. Preserve source-bound action authority independently from upstream acting-person app ownership. #3291 remains retired; qualified source is `e8d69c52318a4273bbeb8e7b2d7e3800acc0ca89` with 280 compact tests in 42.997 seconds plus focused changed-boundary checks. Exact qualification/delivery is in the dated task receipt.

The October 31 candidate pins `8c663d2b7647dcea04a2278dd0f794f591ae95e0` (0.1.135). Warm-summary scheduling must use validated cumulative checkpoints when an engine supports them or history already contains a protected checkpoint. Do not reintroduce the native unvalidated summary bypass for those conversations. The existing compaction service now supports idle cancellation/ancestry checks and the upstream early threshold. The compact manifest includes five exact idle/routing cases within its existing three-group limit. Native-fork E2E recipes are not evidence for this intentionally different checkpoint path; use the recorded validated-checkpoint fixture. Qualified source is `20bd366bc6a0ae9804f9e4ea00977b3f9ef87bbb` with 285 compact tests in 36.538 seconds plus focused idle, privacy, protocol and desktop checks. #3291 remains retired.

The November 1 candidate pins `ac08cf72a70f4d334ea39e9044ecc514c0c1056c`. Main identifies as 0.1.138 while the latest fetched published release is 0.1.137; build provenance must state this distinction. Shared direct-send types and the upstream relocated background-task safeguard replace only duplicate plumbing. The validated idle checkpoint path, manual capacity overrides, transient authority and exact reviewer remain; #3291 stays retired.

The November 2 candidate pins `a046dc5df29fd29ac48160d67b485b0437d3d4d1` (main 0.1.139; latest fetched published release 0.1.138). Keep route-aware Responses/local-model improvements together with the extracted tool-free checkpoint deadlines/accounting and exact protocol history. Upstream count-based MCP search partially overlaps deferral; retain byte-budget and built-in capability reachability with original validation/fingerprints and report actual budgets. Settled-file/save batching and teammate/MCP extractions replace duplicate plumbing. Mock HTTP fixtures must answer the new Ollama metadata probe explicitly; unexpected fixture exceptions are failures, not passing qualification. Manual capacity overrides, source constraints and #3291 retirement remain.

The November 3 candidate pins `b6d45fa27de8d129d5520ce38ef370c79c7e908d` (newer main, still 0.1.139). Use upstream thread/plan capacity, provenance labels and lazy computer mounts while preserving transient unsaved delegation and native ceilings. Do not retain disabled app defaults ahead of appsFromCreator: that helper already enforces matching owner/audience and explicit off/scope grants. The implicit-grant regression and isolated outside-origin Full workflow qualify this retirement. Keep generic upstream POST-only fake handlers in place of duplicate Ollama-probe handlers. For signature receipts use the exact `/usr/bin/codesign --verify --deep --strict --verbose=2` in permitted host execution and record that context. The restricted executor previously failed trust evaluation even for Apple Calculator; never re-sign or alter security solely from that result.

## November 4 outbound-policy reconciliation

The user explicitly retained the local Full connected-app send behavior after upstream #4326 required Ask/caps even at Full. Full and exact isolated-review allows bypass only the inner send card/counter; app/tool scopes, source revocation, safety floors, stale settings and native dispatched ceilings remain enforced. Do not silently adopt the opposite upstream contract on the next merge. Gmail duplicate-draft reservations and existing-ID updates are independent and retained at all approval levels. Upstream Ask/cap fixtures run on Ask-source bots here; local Full/scope/revocation tests remain unchanged.

App actions may normalize into a multi-execute frame. Approval review and one-use grants must use the same deterministic appToolCall conversion as connector dispatch, with exact normalized arguments and batch membership. A changed recipient/body or extra action cannot reuse that grant. The new regression is part of the compact authority file; run the isolated approval-review workflow and trust-controls cases when this boundary changes.

The Composer helper extraction only moves supportsAgents into group-routing to satisfy the unchanged source-size guard; no UI behavior or guard limit changes. Package against the current candidate builder base, retaining its Downloads usage description, with the existing development identity and publishing/update feed disabled.

## November 5 integration boundaries

The new upstream allowance of 25 sends at Full access does not supersede the user's November4 Full contract. Keep Full and exact-review sends uncapped/unprompted, while applying explicit scope/authority revocation and below-Full daily policies. Validate the new routine-at-cap case below Full with an explicit allowance; keep separate assertions for 26 sends at Full. Native Email uses its normal tool and per-call scope gates, not a new inherited grant.

Adopt Stop cancellation of the request's entire subtree and its same-request memory. Running teammates do not continue as orphans or report a late result after source Stop. Their source grant is also revoked. Combine upstream hold reasons with the existing runtime approvalLevel callback; never lose its dispatch-time ceiling recheck. Persistent outside markers bar inherited grants on intermediate ancestors and target threads even after the originating run ended. Keep recipient policy unsaved.

Oversized MCP results may be saved redacted in the bot's working/result folder; retain upstream symlink, retention and 25 MB bounds. Deferred execution must still use original arguments and observer identity. Use catalog.models in the extracted ACP background helper after catalog refactoring. Native/signing preparation inputs are unchanged from the qualified November4 build; reverify copied assets and run current preparation.

## November 6 integration boundaries

Upstream 0.1.143 adds image-generation credential patches, Claude custom endpoints and localized runtime errors. Carry fields through extracted config/instance modules, retaining nullable review patches and scoped capacity overrides. Use upstream refusal/fetch/email/request-card helpers; preserve local definite-context classification, checkpoint tool denial, prefill/idle accounting and exact wire-history invalidation. Empty legacy relay fields are valid under upstream parsing; actual calls still require normal schema/grant checks.

The completed local user change 3e54c48de extends the upstream #3358 current-prompt silence default from 15 to 30 minutes. Merge its history, apply the constant in the current quiet-status helper, and preserve explicit environment overrides, Stop and stalled-process diagnostics. This does not introduce a second timer. The compact manifest includes four immediate default/override checks.

Keep Full/exact-review sends uncapped and the accurate permission-help explanation, with scope/revocation/native ceilings intact. Keep Stop subtree cancellation and stopped-request memory. #3291 remains retired; ordinary upstream picker/endpoint controls stay. Two stale Portuguese policy strings fall back to English rather than describing a cap/Ask-at-Full contract we do not implement.

The builder now includes locale JSON in ASAR; compare every included locale to current source, exclude source-hashes, and verify current Electron modules as well as external UI/server. Native preparation/pins/lockfile match the qualified Nov5 source, with copied native assets hash-checked and current preparation rerun. Never treat a restricted-executor trust error alone as a signature defect; record exact host verification.

## November 7 integration boundaries

Upstream #4676 removed daily sending caps. Adopt the counter removal and uncapped allow rule at all levels; do not revive outbound-counts storage or persistence failures. Retain the user-selected Full/exact-review bypass even for a saved Ask rule, with source revocation, tool/app scopes and native ceilings. Upstream stored-Ask-at-Full behavior still differs. Consent, policy races and scope tests run below Full; Full bypass and live Chief handoff tests run separately. Historical daily-cap instructions below are superseded.

Keep the per-server 32-tool / 8KB deferral policy and full capability reachability. Adopt provider-specific count limits and refit mounted clients without execution or restart. Rebuild advertised identities and catalog fingerprints on refit and prevent that changed turn from seeding an old prefix. Deduplicate remote entries only without explicit scoped identities; scopes never transfer from one alias to another. Preserve strict original-schema checks: upstream 2020-12 inference and non-assertion stripping are acceptable, but a schema that cannot be checked whole still fails closed. Do not silently adopt the new object-only fallback or count-only built-in trimming.

Keep the isolated OpenCode reviewer alongside upstream thread/folder admission, lock-safe discovery and catalog refresh. Preserve the 30-minute quiet-status default and current-prompt timer, Stop subtree cancellation and stopped-request memory. Carry Email and autoUpdated fields through extracted types after upstream HighLevel removal. Phone/relay configuration is not enabled or changed by maintenance.

## November 8 integration boundaries

Upstream context-length 400s now enter generic size recovery. Tag definite context refusals and rebuild a reused prefix from canonical current notes before shrinking. A context refusal after parked input, model/tool progress or the one canonical rebuild must not trigger an extra resend. Fresh canonical requests still use upstream bounded size recovery, retaining complete protected checkpoints. Preserve existing negative assertions. Five exact positive/negative cases now join the compact named selection, not the full context suite as a routine gate.

Keep per-server discovery and strict schema checking. Optional connected-app mounts may fail with a notice; close and remember the failed indexed client, never a same-named healthy configured mount. Adopt upstream dataHome test isolation, title extraction, Chinese-aware announcement detection and backup live-page settlement. Keep Simple AI reviewer settings alongside upstream connected-workspace controls. Remaining old account-label copy follows the already-authorized #3291 retirement; policy copy still reflects local Full/review behavior.

Use current Cua 0.41.3 locked packages and the official universal archive with SHA-256 af23b26a6e2e1cd0917536244ca0050b1447f2d344c958cdb79bfb3342282268. Regenerate both native slices and the SDK; never carry forward 0.28.2. Other assets may be reused only after verifying unchanged prep/pins and hashes. The arm64 CLI version is executable here; inspect the x86_64 slice rather than requiring Rosetta or changing the host. No actual computer-sharing or phone/relay configuration is changed by maintenance.

## November 9 main and startup boundaries

Use local main, whose completed routine-model choices are supported local behavior; never resume maintenance on the retired integration ref. Preserve routine editor/tool model selection, follow-default semantics and stable permission-checked snapshots. Assess newer feature branches but do not revive obsolete implementations.

Issue [3598](https://github.com/milind-soni/OpenMausBot/issues/3598) is closed and upstream3752 adds refusal classification and delayed ACK. The classifier uses RPC code plus connection-refusal strings; observed inactivity is not trusted proof no earlier model or agent-loop work occurred. Do not wire OpenCode's post-dispatch promptUnreachedModel hook without that proof. Keep the production-registration hold regression; pre-dispatch recovery stays. A provider lifecycle/no-start receipt remains a proposal, not a shipped feature.

Adopt upstream Simple-only settings and More page while retaining admin-only exact review/manual context controls. Global bot rules must reach extracted AppConfig/config frames and every prompt path alongside discovery instructions, and invalidate resumed-session identity. Adopt parked/unheld watchdog repairs but keep checkpoint-owned deadlines exempt; assertions are unchanged. Changed Swift speech source must be rebuilt; unchanged native assets may be reused only with source/pin/hash evidence. Never alter real phone/relay/Vault credentials or settings to qualify these changes.

## November 10 integration boundaries

Adopt upstream Advanced mode restoration, personal team reach/presence/read state, Vault changes and configured MCP bot-box admission. These replace upstream Simple-only surfaces and obsolete peer-card/escalation features; they do not revive the retired local picker/billing feature.

Keep transient source-derived delegation, recorded ceilings and outside/Stop revocation. Upstream's persistent delegated approvalMode writes remain excluded. Lending inheritance compares the target's effective transient level to current source authority before recording its grant; a more powerful recipient cannot inherit a less powerful sender's lent computer. Full and exact-review sends retain the local bypass of saved Ask rules with app/tool scopes intact.

Carry Ollama capability/status metadata through the extracted completion and renderer types. Retain served context/manual overrides and protected checkpoint replay; provider-owned compaction markers are display-only. CUA is now pinned to 0.45.4: prepare both Mac slices and the current SDK from the checksummed asset, never reuse the older CUA binaries. Other verified native inputs remain reusable only while their source and preparation pins are unchanged.

## Compact default validation

Routine maintenance uses the recorded local-purpose selection, not an exhaustive
upstream run as an automatic delivery gate:

```sh
corepack pnpm exec node scripts/testing/local-maintenance.mjs --receipt /tmp/openmausbot-maintenance-result.json
```

[The manifest](../scripts/testing/local-maintenance.json) maps explicit files and
named cases to retained catalog/history, serving capacity, checkpoints, transient
delegation, isolated review, live approval and OpenCode reviewer behavior, plus upstream picker coverage.
It includes the cloud-secret bootstrap guard, Chief Ask/persistence invariants,
source-size and shared Select guards. The runner records exact commands, source
commit, working-tree/overlay hashes, pass/fail/skips and duration; it fails if a
selection disappears or becomes too small. Its five selection/receipt guards
run with `node --test scripts/testing/local-maintenance.node-test.mjs`.

Before running, inspect the actual upstream/local diff and conflicts. Add only
concrete affected dependency/feature checks from the manifest's risk extensions,
including an isolated workflow when a unit/source assertion cannot demonstrate
the changed behavior. Record added checks and exclusions with their reasons.
Do not silently broaden this into hundreds of unrelated upstream workflows.
Typecheck, lint, locale checks, Electron syntax checks, applicable production
builds and exact artifact/signature/packaged-server checks remain required.
Run affected Electron node/UI fixtures when desktop behavior changes; the entire
Electron/workflow matrix is not a blanket routine requirement.

The initial compact selection passed 226 tests in 39.656 seconds; the final
runner/receipt checks passed in 40.432 seconds, with 84 explicit name exclusions
and no skipped selected cases. This excludes the separately required static,
build and artifact checks.

The target is the earlier compact affected-check turnaround. Crossing 30 minutes
of affected validation triggers a measured progress report and revised plan; it
does not skip checks, accept a failure or terminate a progressing command.

An exhaustive suite is an escalation for a broad shared-runtime change,
uncertain impact, unresolved cross-feature failure or explicit exhaustive user
request. State the reason, scope and expected duration from the last receipt
before launching it. Keep one runner, persistent file/case progress and a final
aggregate result. Diagnose failures and rerun their affected coverage first;
never automatically repeat the full suite. A prior diagnostic run does not
create a recurring exhaustive requirement. Preserve upstream assertions and
serial settings. Future exhaustive sharding requires isolated workers and one
aggregate result, not enabling file parallelism across shared fixtures.

### Why October 26 was slow

The earlier October 20–23 refresh records used affected selections: roughly
10–19 minutes for the recorded focused/workflow batches. Exhaustive validation
was introduced during the later diagnostic follow-up. The local maintenance
policy added by `2c0f8abec` required relevant checks, not every upstream test.
Upstream set `fileParallelism: false` in `91df452e6` on August 12; upstream CI
later split files into shards (`bbb716276`, September 17), with recorded-duration
balancing in `a702d0494` on October 6. One unsharded local command runs the
whole accumulated matrix serially.

October 26's exhaustive run took 6,300.27 Vitest seconds for 1,823 files. The
wrapper measured 6,301.31 seconds including process setup/teardown. New upstream
files contributed 44.7 seconds and local-added files 85.8 seconds in that run's
module telemetry; these are measured subsets, not an upstream baseline or a
measurement of the extra cost inside locally modified files. That evidence does
not support blaming the delay on newly added local tests. The workflow error
was making the exhaustive run a routine delivery gate. The compact selection
keeps the relevant regression coverage and makes any expansion explicit.

## Reproducible Mac packaging

Use the pinned `pnpm@10.33.0` through Corepack for both the outer build and
electron-builder's child dependency collector. If a global pnpm differs, prepend
a task-local `pnpm` wrapper executing `corepack pnpm@10.33.0`; do not change the
global installation or bypass the repository's package-manager guard. Reuse
verified pinned native assets, keep `--publish never` and the local disabled
update feed. A final code correction requires matching rebuilt outputs and
package checks; documentation and maintenance test-tool-only commits do not.

## Preserved upstream PRs

`local-integration-manifest.json` records the seven PRs, their existing published
branch tips, the separately verified refresh snapshots, and named preservation
refs under `codex/frozen-prs-20261023/`. It also records the OpenCode approval
reviewer and ACP quiet-timer fixes included in integration. These are local Git
refs; no new preservation refs were pushed as part of adopting this workflow.

Keep those branches and commits. Do not refresh or rewrite the frozen branches,
change their remote PRs, or delete them during routine integration maintenance.
The date in the preservation namespace identifies this adoption snapshot.

When the user wants to revive one PR, start a new branch from current upstream.
Use the recorded snapshot and current integration to recover that feature,
including subsequent local fixes, and verify it independently. Review shared
helpers and dependencies so the submission works without the other local
features. Reviving one PR does not require updating the rest.

## Assess intent before updating

Use [the purpose inventory](local-change-inventory.md) and
[the current assessment](local-change-assessment.json) on every integration
update. They map actual branch/code/history intent to tests and current
disposition, including additions without PRs and supporting local differences.
Assess each area against upstream, preserve useful behavior, and record concrete
supersession/obsolescence or compatibility evidence before retiring anything.
Update this record with the integration; frozen branches remain preserved.

### 2026-10-26 noon maintenance example

Upstream main advanced 24 commits after the morning v0.1.127 build. The isolated
merge preserved all mapped local purposes; only `electron/main.mjs` overlapped a
mapped local path, and it merged cleanly. The compact purpose runner passed 226
selected tests in 40.609 seconds. Changed-behavior checks added 284 root tests,
99 broker tests, 11 local control-plane callback tests and 47 Electron tests.
Root typecheck, lint, locales and Electron syntax checks also passed. The
Cloudflare worker type generation and callback test needed the host's permitted
local logging/loopback paths; no deployed or paid service was used. This is the
intended compact-plus-affected pattern, and it is not an exhaustive suite claim.
The task receipt records the exact pinned upstream, source, build and delivery.

November 1 build qualification: source `c4f21448db8b7acfd766f8ceeeaadaa059bd05f6` passed the compact command (285 selected tests, 43.041 seconds), focused changed-behavior/desktop checks, types/lint/locales/Electron syntax, strict/deep development signature, exact packaged-source comparison and disposable packaged-server/browser smoke. Source and final documentation-only heads are recorded separately. Delivery is guarded by unchanged maintained HEAD, original worktree/ref preservation, and an absent output destination; the installed app remains untouched.

November 2 qualification source is `6f18ec0a12ef2faa0f639ebbdafbd439136a1373`; compact selection passed 285 tests in 40.815 seconds on this clean commit. The build is 0.1.139 pinned main (latest fetched release 0.1.138). Source/arm64/strict signature comparisons passed, with exact affected test scopes and failure triage in the dated task receipt. Only verification documentation may follow the build source; any further production correction needs matching rebuilt artifacts.

November 3 qualification source is `b3ebd14dfc5cbfe1db80566c4c589acc0a795e78`: 288 compact tests in 44.219s on the clean source, plus exact affected boundary/workflow selections. The full delta-context file was a diff-specific qualification of the new every-line provenance labels (122 combined protocol/provenance tests, 250.40s), not an ongoing default gate. Do not repeat that group on unchanged replay/provenance code. Initial app inheritance failure was a stale local creation default, now retired in favor of upstream appsFromCreator; no assertion was relaxed to hide it. Development signature validation uses permitted host execution with recorded exit status and context.

November 4 qualification: app source `5c3100380dbac3d03bb71c0a699619b5b0f6ac91` has the same production tree as compact-tested `d8d7f4c297e2f47f9d0372a661dec41155f7a745` (289 selected tests in 37.247s; 119 name exclusions). Only the verified provider UI fixture and documentation changed between them. Focused outbound/Gmail, exact review normalization, outside-origin, provider/desktop and source-size checks passed. The 0.1.140 arm64 app passed strict host signature, exact source comparisons and isolated packaged-server/browser checks. Dated task receipts record commands, earlier failures and fixes; no full upstream run is claimed.

The November 4 delivered copy was verified at `2026-11-04T13:23:50.624204Z`: 2,353 files and all links/modes matched the qualified candidate; strict host verification passed again at the usual delivery path. The destination had been absent, so no existing app needed replacement or backup. Applications, preserved worktrees and frozen branches were unchanged. Later commits contain only documentation/evidence, not new application code.

November 5 qualification: compact source `ea7c7f625af75089e6a18a33c3059b582c0eec91` passed 293 tests in 39.495s (128 explicit name exclusions). Final app source `4da171d4d5e099f4c7c556f4dc95641198fd9f14` changes only one English permission explanation, its rendered UI regression and documentation after that qualification; the 10 permission UI cases, locales, lint and matching renderer/type/package rebuild passed. Focused authority/Stop, replay/result handling, Email scope, API confinement, prompt isolation, provider/config UI and desktop account checks passed. Strict host signature, source comparisons, all 38 arm64 native slices and isolated packaged server/browser smokes passed on the final artifact. No full upstream suite was run.

Delivery completed at `2026-11-05T13:26:47.078458+00:00`: all 2400 files, links and modes matched; strict host verification passed again at the usual release path. The destination was absent, so no prior output needed replacement. Original worktrees, separate JPEG edits, frozen branches and installed app were preserved. Later documentation-only commits need no rebuild.


November 8 qualification uses source `f597d62e82a62621a541fbb621c13ae75ffd6fcb`: 305 compact tests across 24 files in 44.190s, plus 785 concrete changed-boundary passing executions. HTTP400 context-size handling now explicitly preserves canonical-prefix recovery and never retries after parked input/tool/output; keep the five cheap boundary checks in the compact named group, with fail-closed required patterns. All existing assertions remain. This does not make the full context file or the other diff-specific groups a recurring default.

The 0.1.149 arm64 app passed strict/deep host signature, exact source comparison, all 38 native arm64 checks and disposable packaged-server/browser smokes. Cua0.41.3 was newly staged from its official checksummed archive; other native assets were reused only with unchanged preparation/pins and matching hashes. Delivered at 2026-11-08T13:29:02.867905+00:00, matching all 2,494 files, symlinks and modes with another strict host signature. Output was absent; Applications was not touched. Daily receipts record exact source/final heads, recovery bundle, original-worktree preservation and limits; no full-suite, live-model or visual-verification claim.


November9 final qualification: app source `f9368d96a9e14276ee6291b3c9333586b84804d3`, compact test-selection source `58af39a705394c321380d8c729ee24040855581f` (only scripts/testing/local-maintenance.json differs). The final compact runner passed311 selected tests across26 files in47.338s, with230 named exclusions and no selected skips/failures; it includes exactly two routine-model permission/Undo cases and the no-start registration hold. Keep those compact checks, not today's full diff-specific748-execution set, as the recurring default. Required patterns/minimums remain fail closed. Types/lint/locales/Electron syntax, strict host signature, exact source/native and packaged smokes passed.

The development-signed0.1.150 app was delivered at2026-11-09T13:19:40.358623+00:00, matching2514 files/links/modes and strict signature at the usual output. Native924-file reuse was hash-verified; changed Swift speech was rebuilt. Original main/worktrees/JPEG overlays and installed0.1.149 were preserved. The external daily-check-20261109 receipt distinguishes app, test-selection and later evidence heads. No full-suite/live-model/visual-completeness claim; issue3598's stronger no-start/replay hold remains.


## November 10 qualification and delivery

Pinned upstream `9d6678adcaf62645513a3e3419999134742bb458` (main 0.1.151) is merged in application source `8da726d6bf31c41c83bf6566aa804da732caa71f`. The compact runner passed **312 selected tests across 26 files in 132.797 seconds**, with zero selected skips/failures and 230 explicit name exclusions. Focused diff-driven checks added **805 passing executions**, with possible overlap: authority/lending 295; providers/checkpoints 177; settings/review 81; team isolation/presence 45; selected Claude compatibility 8; desktop Vitest 120 and Node 79. Five maintenance-runner guards also passed. A Linux-only real-box keep-warm case is skipped on macOS; this does not claim that platform qualification.

Server/renderer types, lint, all 16 locale catalogs (10,061 English strings), 411 Electron syntax modules and production UI/server/companion/updater builds passed. Compact tests qualified the tracked merge overlay before the source commit; remaining source edits were current generated catalog snapshots, assessment text and a neutral EOF cleanup. Catalog snapshots independently passed 50 checks under unchanged byte-budget guards. No exhaustive upstream suite or live-model benchmark was run.

CUA 0.45.4 was regenerated from the official checksum-pinned asset for arm64 and x64. The universal Swift speech helper was rebuilt after the initial package exposed its missing generated bundle; only the final complete signed package is delivered. 916 other native input files matched prior hashes and their preparation sources/pins were unchanged. Exact packaged UI/server/companion sets, ASAR source/locales, arm64 native slices, strict signature and isolated packaged-server/browser smokes passed. Delivery matched 2,541 files plus links/modes at the fixed output. Main promotion rechecks its baseline and frozen refs. The installed app is untouched.

Full/exact-review send bypass, transient revocable delegation/native ceilings, routine-model choices, served context overrides and the OpenCode no-start hold remain. Upstream team/privacy, Advanced mode, Vault, Ollama and lending changes are adopted. The retired integration and frozen PR branches remain preserved. Evidence and recovery bundle: `/Users/cedar/Documents/Software_Projects/OpenMausBot/.omb-scratch/daily-check-20261110`.


## November 11 integration boundaries

Pinned upstream `7776162947298b73a9390fc2b75fdd24cb9087c4` (main 0.1.153) adds explicit Start fresh, burst jobs, boxed engine discovery, encrypted provider-key storage, reasoning choices, team-side privacy/own-key app isolation, self-hosted server improvements, phone relay compatibility notices and file-based announcements. Preserve transient delegated authority/native ceilings, Full/exact-review send bypass, scoped app sandboxes, manual served context, per-routine models, validated checkpoints and the OpenCode no-start hold. #3291 and daily counters remain retired.

An explicit Start fresh also bounds the local cumulative checkpoint generator and pending-result ancestry check; earlier protected requirements cannot re-enter the new session. Keep the two idle checkpoint regressions. Carry new upstream provider/status/config fields into the existing extracted helpers. MCP transport errors isolate optional servers, while agents and assigned non-host computer failures still stop the turn; schema validation and mounted-client refit remain strict.

Automation schema fields remain complete. Shorter descriptions keep the combined catalog inside the unchanged 2% wire-size guard. Moonshot tests separately qualify description-only trimming and structural fitting: only omitted fields require the model-facing note, while both cases validate full original schemas and log provider/tool identity. Native preparation sources and lockfile are unchanged; reused native inputs are hash-checked and the speech bundle is rebuilt.


## November 11 qualification and delivery

Application source `c98d1300e34bfde25c428839e24ac05cd4773a00` merges upstream `7776162947298b73a9390fc2b75fdd24cb9087c4` (main 0.1.153) with supported local behavior. The compact runner passed **314 selected tests in 46.742 seconds**, with no selected skips or failures and 246 explicit name exclusions. Concrete affected checks recorded **2,533 passing executions with overlap**, plus five runner guards and the unchanged source-size guard. Five platform-specific desktop Node cases were skipped on macOS. Initial affected failures were corrected and rerun at their boundaries; receipts retain their original failures.

Types, lint, 16 locale catalogs / 10,249 English strings, 427 Electron syntax modules, production renderer/server/companion/updater and speech builds passed. Native preparation sources/pins/lockfile are unchanged; all 924 reused native files/links matched. The signed arm64 package passed exact UI/server/companion comparisons, all 487 ASAR source/locale comparisons, all 38 native arm64 slices, strict signature verification and isolated packaged-server/browser smokes. Delivery matched all 2,608 files plus links/modes at the fixed release path, with another strict signature check and two public AppKit checks finding no running output bundle. The destination was absent; no previous output was restored. Installed 0.1.151 stayed untouched.

Two older desktop workflow smokes remain **unqualified**, not passing checks: `verify-server-connection.mjs` expects the inline Connect form that upstream replaced with the current ServerList/OwnServerLink sheet (current DOM tests pass); `verify-server-recovery.mjs` expects no request resumption, but both this build and yesterday's untouched built baseline resume through the existing coordinator and fail the same assertion. Neither script was weakened. These limits do not establish a new regression or qualify complete desktop recovery/visual behavior. No exhaustive upstream suite or live provider call was made.

Exact tool allowlists remain ceilings for Full sandbox code; wildcard app grants adopt upstream direct Full sandbox eligibility with scope checks. Below-Full opaque code still needs its own approval. Fresh-start replay is tested across an engine switch; validated compaction uses a checkpoint-capable engine because Codex deliberately lacks that contract. The OpenCode no-start registration hold, transient revocable authority, Full/exact-review send bypass, manual serving capacity and per-routine models remain. The native daily run owned this update; the durable maintenance task independently confirmed deferral.

Evidence and recovery: `/Users/cedar/Documents/Software_Projects/OpenMausBot/.omb-scratch/daily-check-20261111`. Itemized original worktree edit hashes and branch refs are checked before promotion; the unrelated stale worktree directory remains stale and untouched. No origin fetch/push, publication, migration application, installation or restart. Later changes are maintenance documentation only.


## November 12 integration boundaries

Pinned upstream `2d74ba9616270b4a1df1ebfa4a912b55bd5cb4ea` (0.1.154) adds streaming reply display, frame-batched state updates, private-until-shared team bots, explicit conversation sharing, person-owned Vault readers, published-app management/included hosting, grouped settings and self-hosted update controls. These upstream features are adopted; maintenance does not publish an app or apply an update to a running installation.

Approval review moves to the new AI page under its admin guard, with Simple/Advanced visibility, searchable entry and legacy deep link. Manual compatible context overrides remain in KeysPage. The old settings shell and layout fixtures are replaced by upstream equivalents, with new review access regressions. Preserve transient authority/native ceilings and the returning-notice fix from `c91d7b64c`, Full/exact-review send bypass, validated checkpoints, routine models and the OpenCode post-dispatch replay hold. No supported product behavior is retired.

Catalog profile snapshots are regenerated from the combined tool definitions; the upstream 2% budget and full schema/scope assertions remain unchanged. Native preparation sources/pins/lockfile and builder inputs match the prior qualified source; all 924 reused files/links are hash-checked and speech is rebuilt. Frozen, historical and obsolete feature branches remain deliberately excluded.


## November 12 qualification and delivery

Application source `51f41937be64ec75a1a5a4f9b69752b719c1b4be` merges upstream `2d74ba9616270b4a1df1ebfa4a912b55bd5cb4ea` (0.1.154), retaining the completed returning-teammate fix from `c91d7b64c2e6ad4d3b6148fdb94628ec2353e689`. All 15 local intent areas and 286 local difference paths are assessed. No supported product behavior is retired. The merge has the original local main and pinned upstream as its two parents.

The compact runner passed **317 selected tests in 49.277 seconds**, with no selected skips/failures and 247 explicit name exclusions. Concrete affected reports resolve to **1926 distinct named Vitest cases**, including the desktop Vitest checks and the 14 real-renderer privacy/publishing cases; compact coverage may overlap. Affected desktop Node tests add 94 passes and three platform-specific skips; five maintenance-runner guards pass. Types, lint, all 16 locale catalogs / 10,610 English strings, 430 Electron syntax modules, production renderer/server/companion/updater, speech and signed arm64 packaging pass. No exhaustive suite, live provider or real publication is claimed.

Initial failures remain in receipts: restricted fixture startup could not read macOS uptime, while host execution passed; one combined catalog snapshot needed regeneration and then all 53 catalog cases passed under unchanged budget assertions; the reply verifier passed a relative script path to engines running elsewhere, repaired by resolving its output directory. The corrected browser run passed 22 cases; two Codex sampler-loss cases then passed a targeted rerun with unchanged assertions, covering 24 selected cases across fake Claude, Codex and ACP. Two synthetic updater cases exceeded the default test budget; both pass with a 120-second runner budget, taking 61 and 65 seconds. Six incoming upstream EOF blank-line warnings are retained; the local difference whitespace check passes. The older desktop connection/recovery smoke limitations recorded November 11 remain historical, not newly passing qualifications.

Native preparation inputs/pins/lockfile and builder inputs match the preceding qualified source; all 924 reused files/links match and speech is rebuilt. Exact UI/server/companion sets and packaged Electron/locale sources match; all 38 Mach-O binaries contain arm64. Strict host signatures and isolated packaged-server/browser smokes pass. Delivery at 2026-11-12T13:22:40.806724+00:00 matches all 2637 files plus links/modes and passes another strict signature at `release/mac-arm64/OpenMausBot.app`. Public AppKit checks find no running output bundle. Output was absent; installed app and data are unchanged. The build began from the merged overlay before its source commit; no application code changed afterward. Later commits contain only maintenance documentation.

All original worktree registrations, edit hashes and branch refs except the intended main advancement are preserved. Frozen/retired branches remain untouched. No origin fetch, push, publication, migration application, installation or restart occurred. Evidence/recovery: `/Users/cedar/Documents/Software_Projects/OpenMausBot/.omb-scratch/daily-check-20261112`.


## November 13 qualification and delivery

Application source `8ec61c2db0cfc300cc02324e75fa3de3296a0e32` includes merge `d9a09912efdfc708e88e7a9926f0404d673ff2aa` from original main `e39985f1cc0636a30f2a0681196f0bcfe088e865` and upstream `d76d0248fe83b8a85033800ccdae4876bfae1578` (0.1.155). All 15 local intent areas and 287 local difference paths are assessed. Transient revocable grants/native ceilings, Full/exact-review send bypass, served context overrides, validated checkpoints, routine models and the OpenCode post-dispatch replay hold remain. No supported behavior is retired. Upstream thread posts, Chief department reach, shared computer holds, cloud recovery, phone Data/USB takeover, Fish live calls and TypeScript 7 are adopted.

Final-source compact qualification passes **317 selected tests in 43.792 seconds**, with zero selected skips/failures and 249 name-filter exclusions. Focused reports resolve to **2435 distinct named Vitest cases**, with possible compact overlap; affected Electron Node tests add 132 passes and no skips, and five runner guards pass. One Windows-only permission-pipe case is skipped on macOS. Types/lint, 16 locale catalogs/10692 English strings, 432 Electron syntax modules and all production builds pass.

Initial failures are retained in the run receipts. The combined tool catalog exceeded its unchanged source-size guard by two lines; its routine model schema was extracted unchanged. Upstream plain-instruction wording was reconciled in production instead of weakening the new assertion; all 74 catalog/app-trigger cases pass under unchanged budgets. The final signed package was rebuilt from the corrected application source. No exhaustive suite, live-provider or real-device qualification is claimed.

Native preparation inputs/pins and builder match the prior qualified source; 924 reused files/links hash-match. The lockfile adds Fish and TypeScript 7 dependencies; current preparation and speech compilation run again. Exact 281 UI/1591 server/34 companion sets and 492 packaged Electron/locale sources match; all 38 Mach-O binaries include arm64. Strict host signature and disposable packaged-server/browser smokes pass. Main promotion/delivery require baseline/ref/worktree/installed-app and running-output rechecks; the dated final receipt records completion.

Frozen/retired and historical branches remain preserved; newer returning-notice and routine-model fixes are already in the baseline, and the obsolete routine snapshot is deliberately excluded. No origin fetch, push, publication, migration application, installation or restart occurs. Evidence and recovery: `/Users/cedar/Documents/Software_Projects/OpenMausBot/.omb-scratch/daily-check-20261113`.

Delivery completed at `2026-11-13T13:16:25.015826+00:00` at `release/mac-arm64/OpenMausBot.app`: all 2668 files plus symlinks and modes match the qualified artifact, with another strict host signature verification. Both public AppKit checks found no running output bundle; the destination was absent. Source main was promoted only after checking the original baseline and preservation. Installed app/data are untouched. All 96 original worktree registrations (91 existing directories), 232 original branch refs other than the intended main advancement and every captured edit/installed hash are preserved. The run's generated dependency cache was moved into its ignored staging directory. The final receipt records the later documentation-only head.


## November 14 qualification and delivery

Application source `adcb8ef34eacf996cb0946e446d44648485f5524` merges upstream `a6cd67c786101f2480494af350c8e01fa1d2b32c` (0.1.158) with original main `12e9fe2062b5311ebfdf1e567604b46cb8a0e5e3` as its two parents. All 15 supported intent areas and 287 local difference paths are assessed. Portable phone-protocol types carry the local approval, routine and checkpoint fields. The extracted selection helper adopts next-turn reasoning changes while active model switches remain blocked. Shorter equivalent automation guidance keeps the combined catalog inside unchanged 2% budgets.

The final compact runner passes 317 tests in 36.424 seconds, with no selected skips or failures. Affected and corrective reports resolve to 3,733 distinct passing named Vitest cases, with possible compact overlap; desktop Node tests add 43 passes and five runner guards pass. Nineteen affected cases are platform skips. Types, lint, 16 catalogs / 10,747 English strings, 432 Electron syntax modules and production builds pass. No exhaustive suite, live-provider or real-device qualification is claimed. Restricted uptime failures were rerun on the host. Initial catalog and paired-model failures remain in receipts; their assertions and byte budgets were preserved.

All 924 reused native files hash-match with unchanged preparation pins and builder inputs; current preparation and speech builds run again. Exact packaged UI/server/companion sets (282/1,679/34 files), 492 Electron/locale sources, all 38 arm64 native slices, strict signatures and disposable packaged-server/browser smokes pass. Delivery at `2026-11-14T13:24:20.120425+00:00` matches all 2,757 files plus symlinks and modes at `release/mac-arm64/OpenMausBot.app`, with another strict signature check. Two public AppKit checks find no running output bundle. The output was absent; installed app hashes are unchanged.

Main promotion rechecks its original baseline, all original branch refs and worktree registrations. Frozen/retired/history branches and unrelated work remain preserved. No origin fetch, push, publication, migration application, installation or restart occurred. Evidence and recovery: `.omb-scratch/daily-check-20261114`.


## November 15 qualification and delivery

Application source `413d40d5e97c0e2bc7f46e626971d476ff79fd17` follows merge `02dd228ae89d9868f86a1524798044bbd11fb458`, which merges upstream `01c30b3f4645813d2a6e62ba3ca47d59619c6a59` (main 0.1.160) with `07d7c9c966dea88dd8c2369a8bcba631625aa253` as its other parent. The original run baseline is `fa4c4d2837f953325cafdc0d929d9bfe91d2b6cb`; the intervening local commit preserves the completed user-requested 30-minute turn inactivity change. All 16 intent areas and 293 local difference paths are assessed. Upstream now supplies the automation-instruction integrity fix. Retain transient revocable grants, native ceilings, Full/exact-review send bypass, served capacity overrides, routine models, validated checkpoints and the OpenCode no-start hold. Native ToolSearch deferral complements direct-model catalog limits; the retired picker stays retired. Phone push remains off by default. No user or deployed database migrations were applied.

The final compact selection passes 320 tests in 40.786 seconds, with 0 selected skips and 250 named exclusions. Affected reports resolve to 6631 distinct passing named Vitest cases, with 22 pending/platform-skipped cases; compact overlap is possible. Desktop Node tests pass 48 cases and runner guards pass 5. Types, lint, 16 catalogs/10937 English strings and 438 Electron syntax modules pass. Initial sandbox uptime, wrong-runner collection and missing-workspace startup failures remain recorded. The renderer initially passed944 cases and failed two new localization audit assertions; production display lines were localized and all 175 focused cases, including the eight audit checks and new German coverage, pass. No audit assertions were weakened. Corrected type errors remain in the run evidence. No exhaustive suite, real-provider/phone/push-delivery or installed-app workflow qualification is claimed.

All 924 reused native inputs match with unchanged preparation pins, lockfile and builder; current production preparation and speech compilation pass. Exact 282 UI/1726 server/34 companion files and 496 packaged Electron/locale sources match; all 38 native binaries contain arm64. Strict host signatures and disposable packaged-server/browser smokes pass. Main promotion and delivery require baseline, branch/worktree, unrelated-file, installed-app and running-output rechecks. The dated final receipt records completion. Evidence and recovery: `.omb-scratch/daily-check-20261115`.

The broad 5,539-case runtime selection used merge `02dd228ae89d9868f86a1524798044bbd11fb458`. The later display-only localization was verified with 175 focused cases, the isolated review workflow, the final 320-case compact run, static checks, production rebuild and artifact smokes. The 33-minute selection was not repeated.

Delivery completed at `2026-11-15T13:53:40.555879+00:00` at `release/mac-arm64/OpenMausBot.app`: all 2804 files plus links and modes match the verified artifact, with another strict host signature check. Two public AppKit checks found no running output bundle. The previous non-running output is preserved in the task's temporary recovery staging when one existed. Main was fast-forwarded only after its exact baseline/branch, all 238 original non-main refs, original worktree registrations, both unrelated image hashes and installed-app hashes passed their guards. No origin access, push, publication, user/deployed database migration, installation or restart occurred. Application code is unchanged since `413d40d5e97c0e2bc7f46e626971d476ff79fd17`; subsequent changes are maintenance documentation and the two-case compact selection.


## November 16 qualification

Application source `7c5fb14188a2a2da980988f04e92a1ac3065cf47` merges upstream `676c29f63c400f79184ca131b00aad666eccf9cd` (main 0.1.161) with baseline `34c60ba1d2b85fef18abf0c2a0993aee60374d8c`. All 16 purposes and 296 local difference paths are assessed. No supported feature is retired; frozen/history/recovery/obsolete branches are deliberately excluded. The linked-place wrapper preserves request origin/mode for transient Chief authority; Windows process probes use their renamed helper consistently. Remembered native MCP-read grants are tested at Ask alongside the retained Auto-review workflow.

Compact qualification passes 320 selected tests in 43.454 seconds with no selected skips. Affected/focused reports resolve to 3724 distinct named passing Vitest cases and 5 pending/platform cases, with possible compact overlap. Electron Node qualification resolves to 199 passes and five platform skips; five runner guards pass. Types, lint, 16 locales/11133 English strings, 447 Electron syntax modules and production builds pass. Initial failures and focused resolutions remain in the receipt; no exhaustive rerun or live-provider/device qualification is claimed.

All 924 reused native inputs hash-match and preparation/pins/lockfile/builder are unchanged. The signed arm64 artifact passes exact UI/server/companion and ASAR source comparisons, all native slices, strict host signature, and disposable packaged-server/browser smokes. Main and delivery remain guarded by their exact baseline, original branch/worktree state, unrelated images, installed-app hashes and public running-app checks. Evidence and recovery: `.omb-scratch/daily-check-20261116`.

Delivery completed at `2026-11-16T13:21:29.288332+00:00` at `release/mac-arm64/OpenMausBot.app`: all 2906 files plus links and modes match, with another strict host signature verification. Both public AppKit checks found no running output bundle. The previous non-running release output is preserved in ignored task recovery staging. Main advanced only after its baseline, all 240 original non-main refs, 103 original worktree registrations, both unrelated image hashes and installed-app hashes passed their guards. No origin access, push, publication, user/deployed migration, installation or restart occurred. Later commits contain only fixture/maintenance documentation; shipped application code remains `7c5fb14188a2a2da980988f04e92a1ac3065cf47`.


## November 17 qualification

Build source `36be7b9735d1f5b39a103ec3a302884b22be4b3d` follows merge `184d3cf6ab380f42eb9084d7d3768f64f00a1e57` of upstream `09805bb19905216cf513f9cb567ded3a14f4281d` (main 0.1.166) and original main `59c03dce7b9d3f26babff4977335edf1ce043dad`. All 16 local intent areas and 295 difference paths are assessed. Retain supported local features; no feature is retired. Adopt background MCP startup, team file/Vault isolation, account-scoped connectors, engine context counts, registry persistence and parallel room jobs. Preserve stable per-server discovery and canonical history on late joins. Restore enabled Simple approval choices through the shared nested menu.

Compact qualification passes 321 selected tests in 46.937 seconds, with no selected skips and 259 name exclusions. Affected/corrective reports resolve to 2782 distinct named passing Vitest cases and 5 pending/platform cases, with possible compact overlap. Desktop Node checks pass 112 cases with 5 platform skips; five runner guards pass. Types, lint, 16 locales/11138 English strings, 450 Electron syntax modules and production builds pass. Initial failures and focused resolutions remain in the receipt. The compact source differs from build source only by a test-only explicit TypeScript receiver; all production code is identical. No exhaustive or live-provider/device/Vault-service qualification is claimed.

All 924 reused native inputs hash-match with unchanged pins/preparation/lockfile. Upstream after-pack adds a same-host cloudflared warmup without weakening its actual version check. Current preparation and speech builds run again. The signed arm64 artifact passes exact external UI/server/companion and ASAR source comparisons, all native slices, strict signature and disposable packaged-server/browser smokes. Promotion/delivery require exact main baseline, original refs/worktrees, image and installed-app hashes, and public running-output checks. Frozen/history/recovery and obsolete feature snapshots remain deliberately excluded. No origin access, push, publication, user/deployed migration, installation or restart. Evidence and recovery: `.omb-scratch/daily-check-20261117`.

Delivery completed at `2026-11-17T13:15:59.036425+00:00` at `release/mac-arm64/OpenMausBot.app`: all 2934 files plus symlinks and modes match the qualified artifact, with another strict signature verification. Both public AppKit checks found no running output bundle; the destination was absent. Main advanced only after its exact baseline, all 242 original non-main refs, 104 original worktree registrations, both unrelated image hashes and installed-app hashes passed their guards. Installed app/data are untouched. No origin access, push, publication, user/deployed migration, installation or restart occurred. Later commits only record verification/delivery; build source remains `36be7b9735d1f5b39a103ec3a302884b22be4b3d`.

## November18 guarded integration qualification

Use the shared-lock CLI for begin/check/integrate/promote/release. This run created recovery/daily-20261118-130811-cloud and restore-verified its full bundle before integration. Compact selection runs on the committed app source; follow-up tests target composed reasoning/served capacity, strict catalog/history and late-hook ownership. Keep existing budgets and original assertions. A changed effective prepared model invalidates reused history. New asynchronous hook output must retain its bearer/thread ownership. No full suite, live providers, installed-data checks or automatic no-start hold release. Native inputs must match current source pins; builder child uses pinned pnpm, development signing, no publication/update feed. Final receipts record exact source and all edit hashes. Source `b05cde3c0032932f3753afb73bf84c8bcc19aa1e` passed321 compact cases in42.106s; concrete seam extensions passed441 cases in142.418s plus2 HTTP-hook ownership cases. Static/build/source/native/strict-signature and packaged smokes passed. All existing worktree edit hashes and installed critical files remain unchanged. The normal delivery directory was empty; only the newly verified0.1.169 app was staged there. Do not infer who moved prior output or launch/install it.

## November 19 integration boundaries

Use the guarded main-only workflow and exact committed-source compact receipt. Adopt upstream warm Codex, Claude prestart, file-shadow checkpoint seeding, CLI login and check-back APIs with their ownership/approval/Stop boundaries. Native dispatched ceilings, transient revocation, separate tool-denied review and the OpenCode no-start/replay hold remain required. Upstream config-status-frame replaces our duplicate projection; retain approvalReview and all upstream held/pause/toolGroups fields through public store reexports, tested together. Catalog wording incorporates check_back without raising budgets or dropping fields. Source `96edff46341ae4e02ce42db29370567f1a8abc30` passed the clean-source compact suite (321 tests/27 files,46.526s),684 focused executions,55 catalog cases and19 changed desktop cases. All required static/build/source/native/signature/packaged gates pass. The single private-origin follow-up was justified before execution and took66.954s; no full suite or live provider/device calls. The existing output was absent, and only the newly verified0.1.170 app was delivered. Final preservation and guarded exact-head promotion are recorded in the dated receipt. Both JPEG overlays and unrelated timeout work stay excluded and preserved.

## November 20 compaction and completion boundaries

Pin `a83c830da1a2846cd72ddf8e6e48c7a965430d68` adopts the new native compaction service only for engines without checkpoint generation and conversations without a protected checkpoint. The local service owns validated cumulative generation for capable engines and refuses to replace protected content with an unvalidated native summary. Both paths share Stop ownership; native dependencies are lazy because the store is initialized later. Keep native-helper policy assertions separate from capable-engine E2E threshold/tail/provenance assertions.

Structured provider context refusals, counted payload fitting and SSE errors must reach the extracted completion helper. They never authorize replay after a tool operation, parked input or output, nor truncation of protected checkpoints. The moved approval menu remains editable while working; its native next-turn copy describes the retained dispatched ceiling.

The November20 run uses the compact manifest plus concrete completion/compaction, approval/delegation, ACP/data-folder and Mac startup seams. Do not turn that affected list into a recurring broad gate. New CUA preparation uses the current probe and the hash-verified pinned0.45.4 universal input; prior native outputs alone are not evidence for changed preparation.

## November22 authority and recovery boundaries

The approved repair restores only historical blob `d383c6703a4c71f2be474e56e53d819ccdb19c55`. The three classified non-main promisor omissions are an explicit baseline, not permission to hydrate frozen refs or fetch origin. Require an empty raw missing list for main, exactly those known all-ref omissions, successful allow-promisor traversal/full fsck and an independently restored main bundle before transitioning a failed owner. Retain all old receipts and recovery refs.

Upstream #6846 own-bot child settings are adopted, but cross-bot work never copies the sender level into saved recipient settings. Keep local transient grants, source revocation, returning-teammate and native ceilings. Do not register the legacy work-thread Ask-clearing migration on startup: age/origin alone cannot prove an existing restriction was never chosen. The three disposable Store tests assert this distinction; include them in the compact gate. No installed data is used by qualification.

ACP memory helpers may select the conversation model through the session, while isolated approval review still requires its exact requested model/variant and denies tools. Keep MCP permission-rule identity on both direct and per-server deferred calls, original schema/scope validation, and exact review arguments. The new optional Check before done answer checker is distinct from action approval and remains off by default.

The current run uses the compact manifest plus concrete authority/spawning/migration, ACP, catalog, frame/UI, provider-grant and changed Mac browser/preload seams. Do not turn this affected selection into a recurring broad gate. Restore missing frozen packages only into the candidate, without version changes or authentication/config leakage; record cache gaps and the exact manager chain.


## November22 verified qualification

App source `b3c5d3f629ee56a6ba195ed6d3ac9f8986967a05` pins upstream `87d8a797daffb71b125809dcb6b147d31d69262f` (0.1.176, newer main than the same-version published tag). The approved one-blob repair, full fsck/main closure and independent recovery restore passed before the failed lease was released; the three classified non-main promisor omissions remain untouched. The new guarded run created and restore-verified its recovery branch/bundle before integration. No supported local intent is retired; picker3291, counters and duplicate timers remain retired.

The clean exact-source compact command passed335 selected tests across29 files in56.588s, with0 selected skips and268 name-filter exclusions. Focused authority/helper coverage resolves to431 passing cases after two explicit permission-identity assertions were updated. Three disposable authority workflows, two native review/remembered-tool cases,86 UI/config/client-path cases,55 catalog cases under unchanged budgets and142 changed desktop/runner Node cases pass. Two nonexistent standalone file selectors were not run or counted; the focused receipt identifies them and actual alternative coverage. Initial failures and targeted resolutions are retained. Types, lint,16 locales/11537 English strings and477 Electron syntax modules pass. This affected selection is not a recurring broad gate.

Production/speech/current native preparation and electron-builder pass with pinned pnpm10.33.0. All924 reused native inputs were hash-verified against compatible pins/preparation/lockfile; missing locked JS packages were restored only into this candidate with frozen versions and scripts/auth config disabled. Exact UI/server/companion and ASAR source comparisons, native arm64 slices, strict permitted-host signature and disposable packaged-server/browser smokes pass. Publication, notarization and update feed are disabled. Delivery/promotion are separately recorded only after their final guards; no installed app or real data is used for qualification. Full-suite/live-provider/device claims and existing connection-sheet, interrupted-turn and exact Moonshot coverage gaps remain excluded. Evidence: `.omb-scratch/daily-check-20261122-resumed`.


## November22 scheduled follow-up boundaries

The 8am Eastern pass is separate from the completed overnight repair/delivery. It compares upstream `2e6c3d7757ffc1e91cf60f77c01ffba6250d0b74` only against delivered `87d8a797daffb71b125809dcb6b147d31d69262f`:14 commits and106 paths, still version0.1.176. No local purpose is retired. The installed app now matches the overnight delivery; empty output is preserved until a newly qualified build is delivered. Known non-main promisor omissions and older worktree anomalies are not maintenance cleanup targets.

Adopt upstream live read-only handoff views, model-list timeout/error handling, Grok sign-in/model diagnostics, connected-app fallback,64KiB Vault read compatibility and setup-recovery evidence. Keep these independent from source-bound authority and isolated action review. A later real engine answer may clear an older needs-setup mark; stopped, replayed, newer or other-engine marks do not qualify.

The new resume helper composes local checkpoint-aware replay options: capable engines retain the complete active tail, unsupported engines keep their bounded fallback, and source/transcript IDs survive. Keep the existing single compaction owner. Bot-named Antigravity thinking IDs normalize only for session selection; the extracted checker retains its distinct exact approval-review purpose. Carry modelsUnreadable through the extracted InstanceInfo type. Five focused conflict-boundary cases join the compact selection; do not turn this run's other diff-driven groups into a recurring gate. Use isolated fixtures, no real Vault settings, provider calls or data migrations. Exact final-source qualification and delivery are recorded separately in `.omb-scratch/daily-check-20261122-scheduled`.


## November22 scheduled qualification

Clean app source `3c1b8b8c34eaa6bfc0dcfd9133249bb31b17c477` passed340 selected compact cases across31 files in64.676s:0 selected skips/failures and268 name-filter exclusions. Focused coverage passes78 model/replay cases after correcting only the new fixture's count-field assertion,199 connector/Vault/handoff cases and8 native/setup cases;438 cases are name-filter exclusions. One upstream future-format-writing startup test is conditionally skipped while writes1/reads2 remains current, not counted as coverage. Five fail-closed compact-runner checks, types, lint,16 locales/11547 English strings and477 Electron syntax modules pass. Exact commands/files/initial failures and exclusions remain in the receipt. No exhaustive or live-provider/device qualification is claimed.

Current production, server, companion, updater, Android, speech, browser, cloudflared, DuckDB and electron-builder stages pass with pinned pnpm10.33.0 and verified compatible native inputs. Exact external/ASAR sources, native arm64 slices, strict permitted-host signature and disposable packaged-server/browser smokes pass. App source remains the commit above; later changes only record maintenance evidence. Guarded promotion, delivery and final preservation are separately recorded after their checks. Inventory retains all supported local purposes and all existing holds. Receipt: `.omb-scratch/daily-check-20261122-scheduled/final-receipt.json`.


## November23 integration boundaries

Pin `9066604de2be664c7819403d9d8aed94b827f5eb` (main0.1.177) is185 commits/420 paths after delivered `2e6c3d7757ffc1e91cf60f77c01ffba6250d0b74`. All16 retained/retired intent areas and309 local differences are reviewed; no supported local feature is retired. Keep picker3291, counters and duplicate timers retired, and the production OpenCode no-start/replay hold in force.

Manual native compaction uses the new same-session, selection, usage and Stop checks only through the existing eligible native fallback. Checkpoint-capable engines and protected records retain validated cumulative generation and complete protected replay. Native summary generation remains a separate helper. Keep all original native and checkpoint assertions; the new configured-fold fixture uses this fork's canonical checkpoint framing. Two additional manual protection cases join the named compact selection.

Adopt per-conversation notes with visibility/ownership/lifecycle rules, Library and workflow-skill UI, new themes and explicitly configured remote teammates. Remote replies are information, not approval. Preserve source revocation/native ceilings and the lending ceiling check while adding the upstream own-server argument. The remote transport keeps endpoint/key/redirect restrictions, one-send markers and missing-file/UTF8 fixes. No real remote key, server connection, user-data migration, phone/relay switch or paid call is used for qualification. Named VPS fields remain in the extracted config type.

Catalog fixtures reflect current tool definitions;54 redundant description bytes are removed without dropping arguments, scopes or privacy instructions. The budget test/table match incoming upstream; no locally raised thresholds. Retain both German translation sets and update Italian Full help to match the user's policy. Use the compact manifest plus the explicitly recorded affected groups, never this whole420-file delta as a routine gate. Final source, skips/exclusions, build and preservation evidence: `.omb-scratch/daily-check-20261123`.


### November23 local authority wrapper correction

The initial compact run correctly failed both unchanged Chief delegation workflows. Upstream's new remote-teammate host wrapper forwarded two resolver arguments; this fork's resolver also requires origin and handoff mode, so local work was treated as outside and lost its authorized temporary grant. The wrapper now forwards all four arguments for local targets. Three explicit person/outside/routine-consult regression cases reproduce the dropped arguments before the fix and join the compact named selection. Saved Ask, revocation, native ceilings and remote information-only replies remain unchanged. Preserve initial failed receipts and qualify the corrected app-source commit; the initial merge is not a delivered or accepted source.


## November23 verified qualification

Clean app source `7e6148153cdab758ba789e34be5a589e054a010c` pins upstream `9066604de2be664c7819403d9d8aed94b827f5eb` (0.1.177, newer main than the same-version published tag). The compact command passes359 selected tests/32 files in57.131s, with0 failures,0 selected skips and308 name-filter exclusions. The initial merge's two unchanged Chief failures are preserved: forwarding all four origin/mode resolver arguments repairs transient local authority, verified by three red/green regressions and both unchanged workflows. This is an intentional compatibility fix, not persistent recipient elevation.

Focused evidence covers compaction/memory195, remote transport126, affected surfaces62, catalog55, five resolved changed-workflow cases, delegation wrapper/Chief29 and143 changed desktop/runner executions; groups overlap and are not a unique-test total or recurring default. The failed catalog budgets, framing assertion, initial types/locale and new wrapper regressions remain in the evidence. Catalog thresholds match incoming upstream, without locally raised budgets. Types, exact-source lint,16 locales/11641 strings and477 Electron modules pass.

Production/speech/native preparation and electron-builder pass with pinned pnpm10.33.0. All924 reused inputs were hash-verified against unchanged source pins/preparation/lockfile. Exact packaged UI/server/companion and ASAR source comparisons, native arm64 slices, strict permitted-host signature and disposable packaged-server/browser smokes pass. Publishing, notarization and update feed are disabled. Existing safety holds and coverage limitations remain; no full-suite/live-provider/device qualification or installed-data migration is claimed. Guarded promotion, delivery and final preservation have separate receipts and are not implied by these qualification results. Evidence: `.omb-scratch/daily-check-20261123`.


## November24 integration and bounded partial-clone recovery

Source `6bc47f51e884407a3329f50dfee76e275171dd00` pins `752d3f0358916d5be5a818a54cca333297c0a98f` (0.1.180),584 reachable commits/1058 paths after delivered `9066604de2be664c7819403d9d8aed94b827f5eb`. All16 purposes and308 local difference paths are mapped;19 conflicts are composed. No supported capability is retired. Upstream Claude cost-history extraction replaces duplicate helper bodies and retains public exports; current provider naming replaces residual copy. Picker3291, daily counters and duplicate ACP timer stay retired.

The first guarded merge stopped before applying changes because the existing blob:none fetch omitted incoming files while implicit lazy fetch was disabled. Baseline main had complete closure; this differs from the prior missing-main-object repair. Under the matching owner a bounded request fetched only2766 blobs reachable from this fixed public pin. Git's noop object negotiation was required; the first request fetched nothing and is retained. All returned types/IDs, complete pin closure and full fsck passed; refs/persistent configuration and the three excluded non-main omissions stayed unchanged. The completed failed owner released through the guard, preserving its evidence/candidate/recovery; a fresh begin created a dated recovery branch and restore-verified bundle before integration. The new guard preflight checks availability before recording an attempt;31temporary-Git tests include two red/green promised/unclassified missing-blob cases.

Retain transient source/revocation/native ceilings, exact isolated reviewer identity/effort, validated cumulative checkpoints, served-capacity overrides and one30-minute ACP timer. Compose upstream memory-model routing/process ownership in the existing helper, per-model ultra effort in the extracted session checker, strict MCP diagnostics and extracted feature/VPS/native-CLI fields. Two new effort regressions distinguish session and exact-review capabilities. Nested locale source hashes retain matching local Full/review translations; provider copy follows actual upstream labels. The memory-freeze no-restart cases are separate from older unresolved interrupted-turn and no-start holds.

Use the recorded compact manifest plus concrete focused security/config/UI/Codex/catalog/desktop/guard checks, not all1058 paths as a broad recurring gate. All fixtures are disposable; no real settings/migration/provider/device/credential use or full-suite qualification. Exact compact/build/package/native/signature results, guarded promotion/delivery and original edit/ref preservation are recorded in `.omb-scratch/daily-check-20261124-resumed`. Preserve the original blocked receipt separately in `.omb-scratch/daily-check-20261124`.


### November24 verified qualification

Exact clean app source `6bc47f51e884407a3329f50dfee76e275171dd00` passed373 compact tests/32 files in57.329s, with0 failures or selected skips and309 name-filter exclusions. Focused checks pass280 security-seam cases,99 config/UI cases,55 unchanged-budget catalog cases,1 isolated Codex room-history workflow,9 phone-credential Vitest cases,89 other desktop/runner cases and31temporary-Git guard cases. These execution groups overlap and are not a unique-test total or recurring broad default. Initial unavailable-blob, guard red cases, offline-cache gap, stale imports, nested locale metadata, unavailable locale selector and wrong desktop runner are retained with their precise successful alternatives; no failing assertion is hidden or weakened. Type/lint, locale and Electron contract gates pass.

Production/speech/native preparation and electron-builder pass with pinned pnpm10.33.0. All924 reused native files match prior verified hashes and unchanged preparation/version inputs; the lockfile changed only the reviewed Vite/source-map package chain, restored frozen separately. Packaged UI/server/companion and ASAR match current source, native slices include arm64, strict permitted-host signature passes, and disposable packaged-server/browser smokes pass. Publishing, notarization and update feed are disabled. Final exact guarded promotion/delivery and installed/user-edit/ref preservation have separate receipts. Existing no-start/replay, full connection-sheet, old interrupted-turn and Moonshot coverage holds remain; no full-suite/live-provider claim.


## November25 integration assessment

Source `c0f2c23bf3968453426e63f986e52e4c1020be1f` pins `b4a5b15e999fb30537041e92cd26d1e68843168b` (0.1.181),148 reachable incoming commits/608 changed paths since delivered `752d3f0358916d5be5a818a54cca333297c0a98f`. All16 local purposes and310 difference paths are mapped. Thirteen conflicts are composed by intent; no supported local capability is retired. Keep3291, daily counters and duplicate ACP timer retired.

The meaningful compatibility fix wraps upstream limited far-side turns around our actual `currentApprovalMode` callback. The two Claude/Codex regressions first failed, then passed with source ceiling and revocation assertions intact. `approvalModeNow` is not an interchangeable callback in this fork. Preserve source/origin revocation and native ceilings; adopt upstream `shellOff`, linked command restrictions and Team Board dispatch. The extracted ACP background helper now carries the engine identity for upstream per-account isolation while keeping exact tool-denied review. Keep assistant-text history and isolated-review failure semantics when adopting post-reply floor handling.

Propagate feature/status fields through extracted types, regenerate catalogs under unchanged budgets, and semantically merge locales/source hashes without altering local Full/review policy. Team Board and roomFeed stay off by default. Upstream phone push defaults on after pairing and requires iPhone app2.0.1+ (Android later); this maintenance does not pair devices or change live settings. Adopt unified Devices, skills-for-all-bots, GitHub sign-in cards, deferred startup probes/compile cache and signed readonly Cloud diagnostics; no real sign-in, push, Cloud or provider calls qualify those services. The pinned main is newer than published0.1.181 tag4556df2.

Use33-file compact manifest plus exact recorded authority/catalog/startup/desktop and two disposable skills ownership workflows, not all608 changed paths as a blanket gate. The canonical shared CLI doctor/bots/run fake-engine fixture tests the actual entry path; the initial temporary harness expected a string rather than structured reply.text and is retained separately. Static/build, packaged source/native slices, strict host signature and isolated packaged server/browser checks remain required before delivery. Existing connection-sheet, interrupted-turn and exact Moonshot warning/original-description gaps remain unqualified; OpenCode no-start/replay remains held.

The guard created the recovery branch and independently restore-tested bundle before integration. A symbolic fetch was denied before execution; the bounded approved exact-SHA alternative and1380 reachable missing blobs were verified by type/hash/closure without persistent configuration changes or hydrating the three preserved non-main omissions. Never retry a rejected action blindly or bypass the guard; use its availability preflight and bounded documented object preparation. Preserve every original worktree/edit/ref and installed app. Results and original attempts are retained in `.omb-scratch/daily-check-20261125`.

Qualification on the unchanged app-source tree `c0f2c23bf3968453426e63f986e52e4c1020be1f`: compact375pass/0fail/0skip across33files in63.881s,323 named exclusions; focused853pass/0fail/5platform skips. The compact runner captured the staged overlay immediately before its merge commit; both raw binary-diff and runner-trimmed hashes prove exact source equivalence, with the same manifest/runner hashes. It is not presented as a clean-HEAD-at-launch run. Canonical shared CLI doctor/bots/run verified the disposable fake-engine reply and removed fixture data. Typecheck/lint/i18n/check:electron, build, packaged source/ASAR/native38arm64 slices, strict host signature and packaged server/browser all passed. Full results, initial failed attempts and coverage limits are in the qualifying receipt. Delivery is separately gated and recorded; no installed app change.


## November27 integration assessment

Source `9bc194ab322e7367f4815cdf6e083ee964041fb5` pins `744bc625e9c9b5cc34325c98a15822853103dd66` (0.1.184),521 incoming commits/1169 paths since delivered `b4a5b15e999fb30537041e92cd26d1e68843168b`. All16 purposes and310 local difference paths are assessed. Compose23 conflicts by intent. No supported feature is retired;3291, daily counters and duplicate ACP timer stay retired.

Keep temporary revocable source grants/native ceilings, Full and exact-review send bypasses, tool-denied exact model/variant review, served capacity/manual override, validated cumulative checkpoints and the single30-minute ACP watch. Adopt upstream equivalent Claude version/result helpers and prompt constants; public exports remain. Port gateway Opus1M matching, ACP authMeta, key trimming, own-endpoint inheritance and new config/type fields through existing extractions. Upstream removes roomFeed/teamBoard switches: remove those dead fields rather than retaining nonfunctional switches.

New OpenAI length-cut continuation is bounded to8 calls and never replays an already streamed call or executes a prior tool twice. Keep secret halves masked and save the final aggregated answer exactly once in local wire history. Test successful continuation/reuse and exhausted-cap failure/invalidation; do not reinterpret it as generic failed-agent or context-rebuild permission. Keep no-start/replay hold. The upstream host stand-in budget case remains unchanged: slot counted once, configured tool still listed, expected ordering preserved by production layout.

Review actual new apps/pages/publish, group-feed/inbox, model/tool fitting and startup changes against the last delivered pin, not release bullets already included on November25. Main is newer than published0.1.184 tagaa64bae. Upstream together default follows its one-time notice and explicit stored choices; no real pairing/settings changed. Team Board/feed now have no feature switch. Publishing/sign-in/cloud/phone/Reminders/usage/native permission behavior is not live-qualified by maintenance.

Guarded begin verified recovery before integration. Prepare only2858 fixed-pin missing blobs; keep three non-main omissions untouched. The offline dependency attempt could not find one package; frozen public-registry completion succeeded with user/global registry configuration excluded and lifecycle scripts disabled.914 prior-hash assets were copied; all mismatched CUA/cloudflared assets were excluded and freshly prepared. Browser0.39.0 is freshly checksum-pinned despite old cached0.37 bytes. Preserve original116 worktree records and12 edit hashes, including20 absent paths, rather than repairing unrelated temporary work.

Use compact manifest plus concrete focused checks and canonical real-renderer composer send/reply/tool-chip fixture; record files, names, exclusions/skips and timing. No default full suite, real provider calls, user data migration, installation or restart. Remaining full connection-sheet, older interrupted-turn safety/intent and exact Moonshot warning/original-description limitations remain explicit. Final results, original failed attempts, native/source/signature and packaged-smoke provenance, guarded promotion/delivery and preservation are recorded in `.omb-scratch/daily-check-20261127`.

Clean committed app source `9bc194ab322e7367f4815cdf6e083ee964041fb5` passed379 compact cases/35files in66.475s,0fail/0selected skips and425 name exclusions. All named regressions are fail-closed. The initial unchanged host stand-in budget test failed on ordering, then passed unchanged after production layout puts the stand-in first while reserving its slot only once. Focused protocol/history, source/config/auth and Claude refresh checks pass; exact commands/results/exclusions are retained, with no exhaustive-suite claim. The actual renderer composer/model picker/reply/tool chip/Inspector fixture passed1selected case in22.620s with2named exclusions and screenshot evidence. Static/type/lint/locale/Electron, production build, exact packaged source/ASAR,38arm64 native slices, strict host signature and packaged server/browser smokes passed. Qualification and original failures are retained in `.omb-scratch/daily-check-20261127`; promotion/delivery/preservation are separately guarded and recorded. No live provider/account/device/publish/install operation occurred.


## November28 integration assessment

Source `fcdf1cf86d6da1fff9de9291e4d3d2db17f68611` pins `e1cc6a290d024203be40f41928f5cf1ee3ba83b6` (0.1.186),186 incoming commits/288 paths since delivered `744bc625e9c9b5cc34325c98a15822853103dd66`. All16 purposes and309 local difference paths reviewed;8 upstream conflicts composed. No supported behavior retired. The removed `server/system-prompt.test.ts` difference was a single EOF blank line, not a feature.3291/counters/duplicate timer remain retired.

Include completed user-requested fix `df88b632cbf64aba0465d6e8e0d15a1b0d2253b6` from `codex/checkpoint-replay-budget` via candidate-only merge, preserving that branch/worktree. The supported task completed after the user said “Fix it pls.” Fallback replay now admits the whole checkpoint within selected known model capacity instead of a fixed24KB ceiling, checks new fallback replayability before saving, and preserves conservative unknown-window/explicit overrides. No live settings read/write or provider invocation. Keep validated cumulative folds, source/native/revocation ceilings, exact isolated review, Full/exact-review outbound behavior and the single30-minute watch.

Compose upstream redacted enabled-only routine snapshots and prior enabled-state Undo in the extracted local helper, retaining model snapshots and permission revalidation for full edits. OwnThreads moves before coordinator with its local source callbacks intact. Handed questions, provider-specific OpenCode limit holds, privacy-filtered member capabilities, teammate-skill stage/Undo and backup capability admission are complementary; none supersedes no-start proof or authorizes replay after unknown prior work.

The prior ACP test expected no fallback compaction merely because an agent has no checkpoint generator. Existing retained native fallback intentionally compacts an estimated transcript at an explicit low threshold. Preserve the no-fold default threshold and no-trigger-from-meter checks, then require the bounded complete saved checkpoint in the next prompt, all source messages and original fixture history unchanged. Canonical CLI text inputs are trimmed before send, with exact-content assertions preserved. Initial failures and targeted reruns remain evidence. Add only the short large-checkpoint workflow and prior-enabled Undo case to routine compact selection; no full upstream suite.

Guard recovery branch and restore-verified bundle precede integration;622 bounded fixed-pin blobs are type/hash/closure checked, preserving three non-main omissions. All11 native preparation/pin/lock inputs match and924 reused native files match source/copy hashes. Preserve118 original worktree records,12 edit hashes and20 missing paths without cleanup/repair. Use current pinned manager, development signing, no publishing/update feed; packaged provenance/signature/smokes and public running-output checks gate delivery.

Review headlines only against November27 delivery. Published0.1.186 notes include older features already delivered; do not present those again. Main is newer than tag70eb44c. Latest Cloud-browser hardening affects a Cloud home and is not activated or deployed by staging a desktop app. Keep real provider/262K context, complete settings/device flows, older interrupted-turn and exact Moonshot evidence limits explicit. Final evidence: `.omb-scratch/daily-check-20261128`.


### November28 qualification result

Exact clean application source `fcdf1cf86d6da1fff9de9291e4d3d2db17f68611` passed `corepack pnpm exec node scripts/testing/local-maintenance.mjs --receipt <run>/compact-source.json`:383 passes across36 selected files in65.618s;441 cases excluded by name filter,0 selected skips/failures. Manifest SHA256 `eafedd8de7fa6920a695d9051420c4a8723d857d03a8eec252f956cd751632ca`. Canonical real-renderer composer fixture passed1 case in20.336s, with2 name exclusions. Focused checkpoint, prior-enabled Undo, prompt-map, member privacy, skills, backup compatibility, provider limits and catalog cases are itemized in `focused-results.json`; the initial stale ACP expectation and its targeted correction remain recorded. No broad suite or live provider was used.

Typecheck, lint, locale and Electron syntax checks exit0. Build on the exact source exit0 in91.379s. All packaged UI/server/companion files and587 ASAR source/locale comparisons match;38 Mach-O files contain arm64. Host strict deep signature, isolated packaged-server and browser smokes exit0. Native reuse is924 hash-matching files after11 unchanged pin/preparation/lock inputs. Later changes here are four maintenance documents only, with the compact manifest/runner and application source unchanged. Older connection-sheet, interrupted-turn and exact Moonshot assertion limits, and no-start/replay holds remain unqualified. Delivery/preservation and guarded release are recorded separately in the final receipt.


## November29 integration assessment

Source `36d0f648dac925c9b405c903bcfa1818c1464383` pins `8eb147a79282c8282f10f4a7f33fc50c7ecae7dc` (main0.1.187),294 incoming commits/342 paths after delivered `e1cc6a290d024203be40f41928f5cf1ee3ba83b6`. All16 purposes and310 difference paths reviewed;9 conflicts composed. No useful local behavior retired. Upstream room-speaker liveness and safer managed Local VM readiness replace duplicate inline plumbing. Local deferral stays per-server and byte-bounded with strict full-schema validation, original scopes, stable names and fingerprints; the upstream count-only layout is not equivalent. MCP initialize remains uncancelled while tools/list/call cancellation and cleanup stay bounded; phase details reach the log without changing the person's short error.

Keep selected-window fallback replay, validated lossless checkpoints and protected user requirements. New slash context/compact commands operate the chosen conversation without sending a message. A fresh engine after a fold continues the pending check-back rather than replying to a nonexistent new message. The incoming check-back fixture assumed excerpt text; require the complete validated checkpoint/requirements marker instead and assert the exact original user history, retaining all continuation/cancel assertions. Preserve the initial failure and targeted rerun, not a whole-suite restart. This scenario contains a real minimum one-minute wait.

Keep transient revocable source grants, dispatched native ceilings, exact isolated review, uncapped Full/exact-review sends, routine model choices and the single30-minute ACP quiet watch. Native Ask modes and tool-tail errors are adopted without widening authority. Own-wait follow-ups retain shell only from proven waitSetBy, while legacy/unproven/external waits stay confined. No real schedule/account/phone/Cloud or settings migration is applied. OpenCode post-dispatch no-start hook stays absent; classification, issue closure and missing observed activity remain insufficient proof.3291/counters/duplicate timer stay retired.

Guard recovery branch and restore-tested bundle precede integration.774 reviewed exact-pin blobs were verified by type/hash and closure, preserving three non-main omissions. Preserve119 original worktree records,12 edit hashes and20 missing paths; do not prune them. Ten native preparation/build inputs match; parsed lock differs only in Electron43.8.13 and Undici8.13.1. All other locked dependencies and native pins match.924 cached native files match both source/copy hashes; rebuild CUA SDK and speech under current dependencies and verify packaged/native/signature provenance. No full suite or live provider qualification. Keep complete connection-sheet, older interrupted-turn and exact Moonshot gaps explicit.

Compare headlines only against November28 delivered pin. The published0.1.187 release repeats features already delivered; fixed main is newer than tag238f2c67ea. No new paid service or Cloud feature is activated by staging. Current exact compact/focused/static/build and delivery evidence lives in `.omb-scratch/daily-check-20261129`.


### November29 qualification result

Exact clean application source `36d0f648dac925c9b405c903bcfa1818c1464383` passed `corepack pnpm exec node scripts/testing/local-maintenance.mjs --receipt <run>/compact-source.json`:383 passes across36 files in59.462s;444 name-filter exclusions,0 selected skips/failures. Manifest SHA256 `eafedd8de7fa6920a695d9051420c4a8723d857d03a8eec252f956cd751632ca` is unchanged from November28. Canonical real-renderer composer fixture passed1 case in19.178s,2 name exclusions; slash context/compact component cases pass in the changed-unit selection.

Concrete affected checks:199 changed-unit/component cases,59 unchanged-budget catalog cases,13 named MCP startup/collision/deferral cases,1 partial OpenCode catalog case,4 crossed-request cases and51 desktop authorization/probe/supervisor cases pass. The one-minute folded check-back case first failed on upstream excerpt wording; its stronger validated-checkpoint/requirements and exact-user-history assertion passes in64.598s. Original continuation/cancel/no-invented-message assertions remain. Initial failure and targeted retry remain recorded; no broad suite.

Typecheck/lint/locale/Electron syntax exit0. Exact-source production build exit0 in82.024s, including fresh CUA SDK and speech preparation. All packaged UI/server/companion files and588 ASAR source/locale comparisons match;38 Mach-O files contain arm64. Strict host deep signature and isolated packaged-server/browser entry smokes pass.924 native inputs remain hash-identical after preparation; only Electron/Undici changed in the parsed lock. Later changes are four maintenance documents only. Preserve installed app, original worktree/edit/ref state and prior staging output; final safe delivery and matching guard release are recorded separately. No live model, paid API, real VM/Cloud deployment, full connection-sheet or interrupted-turn safety qualification is implied.


## November30 integration assessment

Source `5b828147d415e187b8aadfdb9c4448b1b426f77b` pins `3ed8c1b0c18e33153ac2a5141da239c0bbf3295b` (still0.1.187),2 incoming commits/15 paths since delivered `8eb147a79282c8282f10f4a7f33fc50c7ecae7dc`. Baseline main `19fdbc3d20021c5e5f6f6aa3ab0bd7a56b2ab68e` already includes the completed independent reviewer-reasoning fix; its owner's turn is completed and installed hashes match its artifact receipt. All16 purposes and310 local difference paths reviewed; clean merge with no conflicts and no functional retirement. Frozen, historical and retired refs remain evidence, not a merge queue.

Preserve the completed reviewer semantics: follow the conversation model while compatible Chat Completions review uses its lowest known supported reasoning variant, or provider default if unknown; explicit reviewer levels stay exact. Working-agent effort stays unchanged. Keep strict verdicts, tool denial, stale/source/native/scope guards and fail-safe Ask with separate provider, timeout and malformed-decision messages. OpenCode still requires exact acknowledged model/variant. Five inexpensive fake-driver cases join the compact default with minimum/required-name guards; do not add the whole HTTP workflow as a recurring gate.

Incoming8049 fixes desktop page events being mistaken for crawler traffic, shares a random analytics-only install ID with this computer's page and adds a once-per-visible-local-day event. No name/email/account or licensing ID is sent by the new payload; remote pages never receive the desktop ID. Existing Usage analytics opt-out holds and deletes analytics ID/day. Packaged apps remain eligible under existing default/no-choice semantics; development, smoke and CI runs are silenced. Maintenance reads no actual prefs and makes no live analytics call: transports/prefs are recording stubs, and canonical threads-preview opts out before App render. Incoming8050 fixes only a synthetic test clock; production sweep behavior is unchanged.

Retain catalog byte/count deferral and original schema/history, actual served capacity/manual override, full validated cumulative checkpoints, transient revocable delegation/native ceilings, Full/exact-review sends, routine model choices and the single30-minute timer. No-start/replay, complete connection-sheet, old interrupted-turn intent/safety and exact Moonshot assertion limits remain.3291/counters/duplicate timer stay retired.

Required recovery branch and restore-verified bundle precede integration. Only15 exact-pin promisor blobs are type/hash/closure checked; preserve three non-main omissions. Preserve121 original worktree records,12 edit hashes and20 missing paths. All11 preparation/pin/lock inputs match;924 reused native files match source/copy hashes, with current CUA/speech preparation. Use pinned pnpm, development signature, no publication/update feed and exact packaged/source/native/smoke qualification. Evidence: `.omb-scratch/daily-check-20261130`.


### November30 qualification result

Exact clean application source `5b828147d415e187b8aadfdb9c4448b1b426f77b` passed `corepack pnpm exec node scripts/testing/local-maintenance.mjs --receipt <run>/compact-source.json`:388 passes across37 selected files in64.004s,444 name-filter exclusions,0 selected skips/failures. Manifest SHA256 `424457b2507c760540be4177da5234182a0ccbc8ecf3e25ebfae345a1170c80a`. Five cheap stubbed reasoning-driver cases are the only default expansion.

Focused results:36 analytics-wire/reviewer/deadline unit cases,40 desktop analytics/prefs/launch cases,1 corrected sweep-clock case and1 isolated real HTTP approval workflow pass. The HTTP flow takes34.909s and checks independent review reasoning versus unchanged working-agent High, allow/deny/Ask, exact actions, Full, Stop and source/scope revalidation. No live connector/provider or telemetry call. Canonical real-renderer composer passes1 case in20.582s with2 name exclusions, opting out of analytics before render. No assertions changed or test failures.

Typecheck/lint/locale/Electron syntax exit0. Exact-source production build exits0 in85.538s; current CUA/speech prep passes and924 native inputs retain verified hashes. All packaged UI/server/companion files and590 ASAR source/locale comparisons match;38 Mach-O files contain arm64. Strict host deep signature and isolated packaged-server/browser entry smokes pass. Later source differences are four maintenance documents only; the test manifest/runner and application code remain as qualified. Final preservation, safe delivery and matching guard release are recorded separately. Full live settings/connection-sheet, older interrupted-turn safety/intent, exact Moonshot assertions and live telemetry reception remain unqualified.


## December1 integration assessment

Pinned upstream `e00b8f7843b14442aa1a4f974f5cd412356aac8c` (main0.1.191, newer than reviewed publishedv0.1.190) brings626 commits/1172 paths since delivered `3ed8c1b0c18e33153ac2a5141da239c0bbf3295b`. Same guarded lease/recovery and recorded isolated candidate;32 initial conflicts resolved by subsystem, plus completed discovery branch06c59aade merged without changing its original worktree. All16 purposes and319 difference paths assessed in the JSON inventory.

**catalog_history**: Retain byte/count deferral, original strict schema validation, source/catalog identity and bounded anchored prefix continuity. Adopt upstream exact protocol replay, local full-catalog startup wait and measured refused windows. Integrate completed discovery branch06c59aade: first-request cross-integration search, truthful pending/failure states, late availability notices, original scoped dispatch. Separate exact recall-bearing replay from recall-free canonical recovery. Retire unused duplicate delivered-note helper; retain anchored prefix extension because focused tests prove additional value when the displayed window slides.

**context_capacity**: Retain served capacity/manual endpoint/model overrides; combine upstream custom-header configuration and GLM/native discovery. Known-window protected fallback stays complete; unknown capacity stays conservative.

**cumulative_checkpoints**: Retain typed source-ledger validated cumulative checkpoints, output/deadline/Stop controls and protected requirements. Upstream native string summaries are not equivalent. Apply stable history cuts only to compatible native paths without a checkpoint. Native fallback retains size safety and now forwards thread context.

**delegation_ceiling**: Keep transient unsaved source grants, revocation, returning-teammate authority and native ceilings. Adopt upstream concurrent-room guard, Skill Burger journal API and source-bound replay-computer gate together.

**isolated_review**: Keep exact tool-denied review, strict verdict and fail-safe Ask, lowest-known inherited compatible reasoning with exact explicit choices, working-agent effort unchanged. Restore exact-action approval hook in composed chat dispatcher; preserve source/scope rechecks.

**live_approval**: Keep uncapped Full/exact-review sends and source/native ceilings. Upstream current approval callback is adapted to existing currentApprovalMode contract, including Skill Burger source gate. Daily counters remain retired.

**model_agent_picker**: 3291 stays retired. Adopt upstream ordinary picker and thread-specific choices; preserve independent routine-model selection/Undo.

**opencode_reviewer**: Keep exact acknowledged model/variant and tool denial. Production promptUnreachedModel remains absent; refusal classification is not trusted no-start proof.

**acp_quiet_timer**: Keep30-minute quiet default and sole upstream current-prompt timer; no duplicate timer.

**supporting_refactors**: Preserve extracted config/completion/instance types and all local review/context fields; incorporate upstream headers/browser/thread settings and UI store selectors. Extract pure tool notices/refit helpers to satisfy unchanged source-size gate.

**diagnostics**: Retain synthetic redacted efficiency evidence; adopt upstream cache repetition metrics and ESM/store/polling performance work without claiming measured user speedups. No live provider or telemetry qualification.

**maintenance_policy**: Same guarded owner and recovery before integration; exact3271 upstream blobs materialized with types/hashes and complete closure, unrelated three omissions untouched. Preserve123 original worktree records/12 edit hashes/20 missing paths. Eleven preparation/pin inputs and924 native assets match; current preparation/signing/package checks required.

**integration_test_alignment**: Compact remains routine gate; four cheap cross-integration discovery cases added with required-name/minimum checks. Preserve assertions; fix actual replay failures and size-gate violation, do not raise budgets. Thai two stale permission translations use accurate English fallback. Catalog snapshots generated under unchanged budgets.

**routine_model_selection**: Retain permission-checked routine overrides/default and Undo; compose upstream kept computer and continuation with existing modelRefusal callback.

**startup_recovery_hold**: Keep no-start/replay hold. Adopt upstream private-parent-port dispatcher and test startup capability using disposable launcher. Closure and absent output do not prove no work began.

**automation_instruction_integrity**: Keep upstream instruction pinning equivalent; guarded CLI remains sole daily writer and promotion path.

Validation is compact plus concrete replay/discovery/header/catalog/startup/UI seams, static/build and exact packaged smokes; never a full upstream suite. Record exact final-source compact results, exclusions and failures separately. Reviewed incoming headlines: append-only/cache-stable local requests; Gmail draft cards/IMAP attachments; GLM Advanced setup, own-account Composio Connect and Cartesia voice; ESM/UI/store/polling optimizations and private-port startup fix. No measured speedup or live-provider claim. Keep feature opt-ins unchanged and Applications/installed data untouched. Recovery and receipts: `.omb-scratch/daily-check-20261201`. Earlier held receipts remain historical evidence, not current qualification.


Final-source qualification: `a2883d92cee1367b4c76d9b5420a41b0cd5f49da` passed394 compact cases across37 selected files in84.658s,450 name-filter exclusions,0 selected skips/failures. Manifest `4a6e2da5faf20897d091f7a1dbb99d96900a2fbd7dabd8d5e668835de5cf4974`. Concrete seams:264 config/approval-UI/private-port cases;1 real-renderer composer case (2 name exclusions);44 catalog budget/schema/authority cases (17 exclusions); focused context/replay and discovery/header regressions with prior failures retained and repaired. Type/lint/locale/Electron syntax, exact-source build, native/source/ASAR, strict host signature and disposable packaged smokes pass. All123 original worktree records,12 edit hashes and installed critical hashes pass before build. No full suite/live-provider claim. Detailed final promotion/delivery/preservation evidence is external in the dated receipt.


December 4 candidate pins `705d9494719b0391fed9a84d2adb831ad58ca4db` (0.1.194), application source `caa6c64dabbb3281c44e82b8c5e100dbd9eb0017`. All 39 conflicts composed without promoting an unverified head. Chat Completions retains local strict discovery/validated-checkpoint behavior pending equivalent upstream global-discovery and context-room qualification; adopts configured startup throttling and local server request serialization. Added gateway capacity fields from #3393, and a department-only bridge refusal without persistent delegated grants. 393 selected compact cases passed across initial and targeted recovery, 64 catalog tests, focused controls, real composer fixture and static gates passed. Arm64 packaged-source, ASAR, strict signature and isolated package smokes passed; no full upstream suite or live-provider claim. Exact delivery is recorded in the dated receipt.
