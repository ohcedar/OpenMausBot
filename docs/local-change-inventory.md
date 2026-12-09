# Local change intent and upgrade inventory

The intent below is extracted from the preserved snapshot diffs/history and current implementation, not PR titles. This is the behavior to assess on every upstream update; published snapshots are evidence, not a routine merge queue. Refresh existing PR branches only on explicit user direction. Exact snapshot/ref identities remain in [the manifest](local-integration-manifest.json).


## 2026-12-09 source-qualified automatic context trigger (user-approved)

Use settled exact-model/cursor native OpenCode step usage for automatic thresholds, not the generic display-only ACP meter; require known capacity and meaningful conservatively estimated removable native or older durable material. Preserve the existing 80% pre-send and 68% idle thresholds, floor/anti-thrash rules, 10K whole-exchange literal tail and cumulative prose strategy. Do not replace an unchanged or insufficiently reducing checkpoint. Native-only supplements can update an applied checkpoint without moving its original cut. See the [context audit](verification/context-audit-2026-12-09.md).

## 2026-12-09 live context audit

The direct chat composer now treats per-call occupancy separately from total usage and cache cost. Qualified OpenCode steps, Codex token notifications and direct API request estimates update the gauge during work; missing totals stay unknown. A new checkpoint has a portable replay subtotal and reports folded/kept entry counts. OpenCode ordinary folds also consider bounded, qualified native tool receipts; when the source cannot be verified the marker discloses saved-chat-only coverage. The user-directed literal-tail target is now 10K estimated tokens; older checkpoints and the prose size limit are unchanged. See [context audit](verification/context-audit-2026-12-09.md).

## 2026-12-09 native routine checkpoint and context meter (user-directed)

A manual compact on a bot-originated OpenCode conversation can have no genuine user-message boundary even though the native runner retains substantial context. When no ordinary portable fold is possible and the exact recorded OpenCode cursor is an idle, unreverted OpenCode 2.0.32 session with matching prior model, read the bounded exact session transcript from its SQLite store in read-only mode; never start the native service or edit the original session. Use the native input, visible assistant messages and terminal tool-result text as redacted historical data, not as new user authority; omit internal reasoning and system instructions, refuse unknown format/attachments/incomplete records. The schema is private and version-gated, so future OpenCode versions require qualification. Verify the exact native bytes/fingerprint and cursor/model remain unchanged before publishing a supplemental prose checkpoint. Keep every existing saved transcript message literally in the replay and preserve the old native session; the next actual model turn rebuilds from the supplement rather than resuming the old native cursor. No fake warm-cache claim. A genuinely unavailable fold produces an explicit notice instead of silently bouncing the avatar.

Context readings represent the last measured engine call, not total token usage. Attribute ACP readings to its actual selected model, prefer the runner-reported window or exact serving-model metadata, suppress an incompatible or rewound historical reading on model switch, and clear the prior native meter when a portable checkpoint is committed. Until the next real inference, the rebuilt context size is unknown; do not display a made-up percentage. While the bot is working, label the busy reading as the last measurement rather than live usage. OpenCode 2.0.32 reports its ACP context at turn settlement; do not poll the private database for changing counts. Invalidate cached advanced breakdowns on model identity and recorded context changes.

## 2026-12-09 cache-aware portable checkpoint direction (user-directed)

For Codex and OpenCode, host-owned portable prose is the default on manual and host-triggered folds. Other native engines keep their existing behavior; setting `context.checkpointStrategy` to `native-first` restores native-first preference, and `portable` selects portable preference across engines with a qualified helper. Never change provider-native cache or permissions to make a summary. Existing native compaction markers remain display-only; the durable original transcript, cumulative prose and ~10K-token whole-exchange literal tail remain the authoritative portable record.

Exact-cache reuse is a conditional optimization, not an invariant. Codex's native thread/fork and turn/start API does not expose a verified combination of exact model-facing prefix and disabled tool execution; OpenCode ACP fork similarly starts an agent session and offers no such guarantee. Therefore these two routes deliberately use the independent same-model helper, not a fork or additional turn in the active conversation. The isolated OpenCode route uses a fresh home/config/data store and session with a whitelist of only its exact configured unauthenticated loopback-compatible provider/model metadata (no inherited plugins, commands or integrations), exact confirmed model/variant, all-deny native restrictions and no MCP servers. It refuses client/tool updates, bounds output and supports cancellation. Other OpenCode routes without a provably isolated model configuration fail closed and retain the original history. The Codex route keeps its existing ephemeral independent text helper. No cache hit is asserted for either native runner. Direct local OpenAI-compatible sessions may opportunistically retain the exact same in-memory branch/model/previous wire request and declarations only as inert context. Require matching rendered-token proxy and actual token counts on the same loopback endpoint, enforce `tool_choice: none`, refuse tool-call outputs, and never dispatch tools. Cache residency is verified only from reported usage, never inferred from the rendering proxy; unsupported, stale or mismatched candidates use the independent helper.

OpenCode 2's ACP model catalog may omit limits and the verbose CLI query can be unsupported. Recover exact provider/model `limit.context` from OpenCode's configured metadata only when the offered model has no capacity; never guess a window from a Qwen label or copy another provider's value. A known-capacity fallback must preserve the complete checkpoint and literal tail when they fit, and reject rather than truncate a checkpoint beyond a genuinely small or unknown budget.

## 2026-12-09 candidate integration decisions

Pinned `181d94661c3744f84735700852678ddc36cb7a9c` (0.1.200, 109 commits/993 incoming paths), based on prior main `e336cd5d5eb073cc04953a67dbd41048a7debe9a`. Review covers 342 prior difference paths, 81 shared with incoming work. Preserve December 8 retirement of custom tool discovery, exact wire-history reuse, existing measured context and native-first cumulative prose (128 KB summary / 15K-token literal-tail preference), independent review and current defensive permission checks. Do not change grants. Adopt upstream extraction of app snapshot data and routine-card structure while preserving current model/attachment fields and script safety restrictions; no live routine or permission setting is exercised. Keep ACP quiet timer and OpenCode no-start/replay hold. Keep original schema/history semantics in existing code rather than revive retired discovery. Upstream test-file split required mechanically moving retained local test cases; regenerate locale/catalog fixtures from actual source without growing budgets. Repair the disposable ACP transcript fixture to distinguish actual conversation prompts from asynchronous fake memory jobs without weakening its assertions. Refresh compact test selection for retired and renamed cases; retained local contracts remain selected, and unsupported-manual-checkpoint coverage does not claim equivalence to the retired long helper-fallback E2E. No hosted CI, push, install or submitted branch change. Candidate checks and package qualification are recorded separately in the dated local guard receipt.

## 2026-12-08 candidate integration decisions (user-directed)

Pinned `551b3a887f8fca2b2302af36e27132512177d92e` (0.1.199), based on corrected local main `b5f15979b5e831e7e9740cbcfef6365e92aaa996`. Adopt upstream tool discovery (#1 deferred by Cedar); retain prior implementation and fixtures in baseline history, not active code. Matched first-context captures showed 49–63% less tool-related input previously, but the faster/larger local model makes this optional. Keep exact wire-history reuse (#2): the matched ~204K stress fixture had zero vs four upstream prefix rebuilds and ~64% fewer changed message bytes (structural estimate, not measured cache hits). Keep measured context capacity, native-first cumulative prose (128 KB) plus whole-exchange literal tail (~15K tokens), model override/default choice and duplicate-action safeguards. Adopt extracted routes and upstream automation integrity, retain the 30-minute ACP preference and retired picker status. Preserve strict schema validation, existing approval checks, independent review and safe live revocation; no expansion of authority. The intended delegation simplification (#5) is deferred from this candidate where it would change authorization semantics; no claim that it is completed. Existing serial review path remains rather than adding parallel execution. User can reconsider deferred features when friction appears. No hosted tests or GitHub Actions. Local server/client typechecks and focused history/compaction suite passed (157 passed, one skipped, nine files); final package qualification is separate.

## 2026-12-07 candidate integration decisions

Pinned `c4ec7ec5c627a6bcad76aea50d5f6a25bf5a566a` (upstream still 0.1.198, 107 commits/681 paths) against delivered main `af142c2b409ab03075713c99d6050e86247832f5`. All 16 maintained intent areas remain valuable or intentionally retired as before. Reviewed 330 prior local difference paths and 46 overlaps; nine merge conflicts resolved. Retain original-schema catalog discovery and history, actual capacity/manual settings, native-first compaction and cumulative prose with 128 KB summary limit and 15K-token soft literal tail. Compose upstream streaming reasoning-block reassembly and configurable local server slots in the extracted completion/runtime helper, retaining bounded protocol and checkpoint generation. Preserve separate isolated review and current source-bound mode; adopt explicit denial versus timeout tracking, existing floor and reviewer decisions, not a change in authority. Retain configuration restore and approval-review patches together, and upstream scope, file and own-person guards; keep extracted instance/config and description types and upstream restricted local computer capability. Adopt room/Auto timeout configuration, backup restore safeguards, routine coverage and cancellation fixes, document preview, model catalog and UI work. No independent feature retirement, no new account or permission changes. Existing no-start/replay hold, 30-minute ACP timer and picker retirement remain. Generated locale hashes and tool catalog snapshots regenerated without raising budgets. Recovery and qualification recorded in dated guard evidence; preserve all preexisting worktrees and installed app.

## 2026-12-06 candidate integration decisions

Pinned `8da3d5f4e1294a5d3f43c5ffb67c8b3452eb7d15` (0.1.198, 91 commits/704 paths) against the signed 0.1.197 main `e6d4144e59d2f2a6a3924682fdc3351f38124d67`. Preserve all completed local purposes, including the user's plain-prose and expansive literal-tail decision below. No local purpose is retired. Reconcile upstream #8696 (auto-compaction refill suppression) on both native-summary fallback and portable prose: use the first measured post-fold floor as well as the current measurement, so a conversation that shrank and later grew can still fold cumulatively. Manual compaction remains available, and native-first, legacy summary continuity, original history, abort/failure and replay budget contracts remain. Update prior structured-only idle/routing fixtures to verify the chosen prose, genuine source input, literal tail, duplicate suppression and original transcript; do not infer approval from prose.

Retain original-schema catalog/history and actual model capacity settings, carry forward the upstream document/presentation and image-routing changes. Preserve #2993/#2994/#2995 source-bound approval, isolated reviewer, immediate downgrade and native ceilings while composing the new per-place link confinement (#8769); places/movement switches remain upstream opt-in. Keep bot-specific secret redaction including legacy compaction requirements, and keep per-routine model choice with upstream held-routine lookup. Update extracted configuration/instance types for upstream Composio For You personal sign-in and native image capability; do not change connected accounts or settings. #3291 remains retired, ACP quiet timer and no-start/replay hold remain unchanged. Review all 331 local difference paths and 50 overlapping paths, preserving non-overlapping local purposes and regenerated catalog/locale evidence. The new Android tools and agent-browser pins must be verified; no old binary substituted. Evidence and final qualification in the dated guarded run receipt; installed app and frozen PR branches untouched.

## 2026-12-05 candidate integration decisions

Pinned `e504dafb802f02a17151791ddc4ad3d211a5137e` (0.1.196), based on Dec 4 main `e4740f6399694d0d6ca98fc36dcd9db3624e03c4`. Upstream introduces the official Claude Agent SDK (#8641), thread lookup/scaling (#8728, #8738), backup registry compatibility (#8729), optional image model route (#8668), OpenCode catalog refresh (#8717), and script-backed Skill Burgers (#8736). No local supported purpose is retired. Maintain bounded local catalog discovery, original-schema validation, fingerprints, and replay; compress the new workflow description without changing its meaning to preserve the existing catalog budget. Preserve actual capacity overrides, native-first compaction and validated portable cumulative checkpoints (including the Dec 4 hotfix). The Claude transport-specific socket path is superseded by the SDK's callback lifecycle, not by a change in authority: retain exact source-bound review and request identity, abort pending reviews at settlement, preserve native-first/explicit-approval/unknown-mode behavior, and retain the existing tool-free exact-model isolated helper for portable checkpoints and reviews. Do not promote until callback, cancellation, schema, and qualifying regressions pass. The old transport's socket-only fixtures are replaced by SDK callback fixtures; do not claim the old socket assertions as passing. Retain the upstream guest restrictions and per-person sign-in boundaries, asynchronous lending memory snapshots with pre-action wait, delegated/current approval checks and no-start/replay hold. Keep picker retired; preserve routine override and ACP quiet timer. Keep original worktrees, recovery and installed app untouched. Review outcomes and qualification remain in the dated receipt.

## 2026-12-05 compaction format decision (user-directed)

Supersedes the structured ledger requirement in earlier dated inventory entries: use cumulative plain prose with the tested prompt, retaining whole recent exchanges verbatim and the original durable transcript. Three samples each across two real histories gave prose better median recall and efficiency than structured or hybrid; the hybrid selector failed one sample. Preserve all cancellation, bounded generation, replay, provider-native selection, and isolated helper contracts. New prose records carry a format marker, not model-selected requirement provenance, and approval review reads the complete genuine user history independently of the prose; if review context is oversized it still asks the person. Existing structured records remain readable. Manual portable compaction now preserves a literal tail too (two complete exchanges, or one in a two-exchange conversation). Do not restore the old structured output requirement during routine upstream integration.

## 2026-12-04 compaction repair (user-directed)

Supersedes the earlier preference for Maus-managed checkpoints even on native-capable engines. Prefer native compaction on the exact reusable session; native markers and engine cursor changes do not overwrite the portable checkpoint. When native compaction is unavailable, disabled or explicitly overridden, or the conversation needs a fresh session, retain validated cumulative requirements, corrections, receipt provenance, and the original transcript through the portable fold. Codex cold fallback uses the chosen model through the existing isolated tool-free background call (no other provider is silently selected); ordinary native compaction remains in-place. Same-source structured validation failures receive at most one full repair attempt, never an unvalidated success. Compatible JSON-object output is requested where supported; missing/invalid receipt citations demote outcomes to unverified claims, while invalid requirement or retirement authority still rejects the checkpoint. Compatible-model default generation headroom is 32,768 tokens (bounded by actual window and explicit configuration), with a bounded source batch and low reasoning request where supported; the final checkpoint remains concise and validated. The completion flag means the checkpoint is complete, not the underlying work. Retain the synthetic and real-model continuation acceptance distinction; do not claim a live-model pass from fake-engine tests.

## 2026-12-04 qualified integration decisions

Pinned `705d9494719b0391fed9a84d2adb831ad58ca4db` (0.1.194) against December 1. The candidate composes 39 conflicts and keeps the tested local boundary where upstream implementations are not proven equivalent. For Chat Completions, retain the strict original-schema, scope and fingerprint-based discovery/history implementation and its existing tests; adopt upstream bounded configured-server startup and model-server serialization independently. The newly rewritten upstream global catalog and automatic context-room clipping/retry are not qualified as replacements for this local path; their variant-specific expectations are not represented as passing. Other upstream driver changes remain in the merge, subject to qualification. Maintain validated checkpoint and no-repeat-after-work distinctions.

Add the concrete gateway capacity fields reported independently in #3393: nested `metadata.context_window`/`metadata.context_length` and top-level `max_input_tokens`, using the minimum valid positive integral cap and excluding output budgets. Manual endpoint/model overrides retain precedence.

Retain transient source-bound authority and add the department-only bridge refusal without persisting inherited recipient grants. Keep isolated review and no writable mount expansion. New privacy status and provider configuration types are carried through extracted settings. Keep picker retirement, migration/no-start and other existing holds. Application source `caa6c64dabbb3281c44e82b8c5e100dbd9eb0017` passed 393 selected compact cases across initial and targeted recovery (388 initial passes, four host fixture reruns after sandbox EPERM, one corrected synthetic fixture; no changed assertions). Further focused gateway, startup, bridge, catalog, control and real renderer checks passed, as did types, lint, layer rules and 19-language locale validation. Package/source comparisons, 42 arm64 binary checks, strict signature, packaged server and browser smokes passed. No full-suite or live-provider claim. The guarded promotion and delivery receipt are separate.

## Purpose and current disposition

Assessment date: **2026-11-30**. Baseline main19fdbc3d2 includes completed reviewer-reasoning fix. Pin `3ed8c1b0c18e33153ac2a5141da239c0bbf3295b` (still0.1.187),2 incoming commits/15 paths,16 purposes/310 local differences, no conflicts.

| Branch / area | Purpose and behavior to preserve | Current disposition |
| --- | --- | --- |
| [#2990](https://github.com/milind-soni/OpenMausBot/pull/2990) · `codex/refresh-20261016-pr-01` | Keep large MCP/agent tool catalogs out of every prompt while preserving exact, validated tool-call/result history for compatible cache reuse. Discovery must expose only selected tools and validate original schemas; history must be invalidated when policy/catalog/model context changes. | still valuable |
| [#2991](https://github.com/milind-soni/OpenMausBot/pull/2991) · `codex/refresh-20261016-pr-02` | Use the context capacity actually served for each endpoint/model, with explicit overrides and settings feedback, without autoloading a model or losing concurrent settings edits. Keep resolved connection ownership consistent and keep new resolved metadata admin-only. | partially mitigated upstream; manual override and endpoint scoping remain valuable |
| [#2992](https://github.com/milind-soni/OpenMausBot/pull/2992) · `codex/refresh-20261016-pr-03` | Compact long conversations into cumulative validated checkpoints while retaining exact user requirements, corrections and provenance. Use provider/model capacity and real helper deadlines; bound replay for engines without checkpoint generation, while preserving complete protected checkpoints or reporting capacity exhaustion. | still valuable |
| [#2993](https://github.com/milind-soni/OpenMausBot/pull/2993) · `codex/refresh-20261016-pr-04` | Let app-owned Full access and authorized Chief/delegation work proceed within the proven source grant, without repeatedly asking for the same authority. Grants are transient, scoped to the turn/lineage, revalidated before dispatch and revocable; consults cannot silently acquire a work grant. | partially superseded upstream |
| [#2994](https://github.com/milind-soni/OpenMausBot/pull/2994) · `codex/refresh-20261016-pr-05` | Use a provider native reviewer or an isolated registered reviewer for app approvals, selecting the exact model, with independent lowest-known reasoning for an inherited compatible Chat Completions reviewer and exact explicitly selected reviewer levels. Review cannot execute tools or create authority: covered grants skip duplicate review but still meet the safety floor; unexpected review/safety failures fall back to Ask; stale prepared cleanup is aborted. Settings use the shared `Select` control while preserving IDs and label associations. | still valuable |
| [#2995](https://github.com/milind-soni/OpenMausBot/pull/2995) · `codex/refresh-20261016-pr-06` | Apply app-owned approval-mode changes before the next tool, including all selected threads, without retroactively changing an open card or running action. Native engines keep their dispatched ceiling until the next turn; retain Custom/provider restrictions and immediate revocation. | partially mitigated upstream; dispatched native ceilings remain valuable |
| [#3291](https://github.com/milind-soni/OpenMausBot/pull/3291) · `codex/model-agent-picker-20261021` | Explain who owns the agent loop: agent apps versus direct model endpoints, with consistent setup, selection and billing hints. Claude Code using an API key remains an agent app; local endpoints must not imply API billing. Keep Model providers surfaces opaque across Simple/Advanced entry routes. | **retired locally by explicit user direction on October 28**; upstream's redesigned picker/settings are used |
| `codex/approval-review-opencode` | Make the conversation-model approval setting work for OpenCode through a separate tool-denied ACP review session, selecting the exact model and variant rather than falling back merely because the driver lacks a reviewer. | still valuable |
| `codex/acp-quiet-timer` | Never count idle time between ACP prompts as silence on a new request; use upstream #3358 timer and retain the separately requested 30-minute default and explicit overrides in quiet-status. | timer implementation superseded upstream; local 30-minute default remains valuable |
| `supporting_refactors` | Keep code within repository size limits and preserve typed/public exports, member-config frames, original tool validation, redaction and queue semantics while splitting large modules. These are supporting structure, not independent product features. | partially superseded upstream |
| `diagnostics` | Keep reproducible synthetic token/catalog/history measurements and historical captures for evaluating the efficiency purpose without asserting unverified real-world cache or cost improvements. | still valuable as evidence |
| `maintenance_policy` | Maintain one local integration branch, freeze published PR snapshots, preserve recovery/source/build provenance and stage signed arm64 builds at the fixed location with publishing/upstream update feed disabled; leave installed/running apps unchanged. | still valuable |
| `integration_test_alignment` | Keep fixtures faithful to checkpoint capability, transient grants, explicit card settlement and isolated ownership. Retire duplicate fixture edits when upstream is equivalent. | partially superseded upstream |
| `routine_model_selection` | Preserve routine editor/tool model choice, follow-default and stable permission-checked request snapshots from completed user commit9ea20b826. | still valuable; two compact permission/Undo cases plus changed model-tool workflow |
| `startup_recovery_hold` | No post-dispatch automatic backup without trusted evidence no earlier model/agent-loop work began. Error strings and absent observed activity do not prove that. | retained; upstream3598 classifier is insufficient for this acceptance boundary |

The additional **automation_instruction_integrity** area protects complete reads and refuses redacted bot instruction replacements, including serialized races. Upstream now supplies this behavior; its two fast redaction tests join the compact retained-purpose selection.

## 2026-11-22 integration decisions

**catalog_history**: Keep count/byte deferral, full authorized discovery, original validation/scopes, capability fingerprints and bounded exact history. Adopt what_changed/check-before-done tool additions and upstream argument/description changes; regenerate combined catalog fixtures under unchanged budgets.

**context_capacity**: Retain actual served window/manual endpoint overrides and member redaction. New catalogs, UI and native context readings complement rather than replace those controls.

**cumulative_checkpoints**: Keep validated cumulative checkpoints, protected replay/tails and deadlines. Native fallback composition from last qualified source remains unchanged; new file-change comparisons/checkpoints are independent.

**delegation_ceiling**: Preserve transient unsaved revocable source grants, returning-teammate guards and dispatched ceilings. Upstream spawning/migration adds saved source-level inheritance; do not persist borrowed elevation or automatically clear saved Ask controls solely by age. Adopt proven non-widening/default-setting fixes with explicit disposable regression coverage.

**isolated_review**: Keep native-first isolated exact-action review, model/variant identity, safety floors and Ask on uncertainty. New optional check-before-done peer answer checking is a separate off-by-default feature, never a replacement for tool/action review.

**live_approval**: Keep live selected-thread rechecks and native dispatched ceilings; retain Full/exact-review inner-send bypass with explicit scope/revocation guards. Qualify spawn/migration and approval-setting seams without real data migration.

**model_agent_picker**: Keep local picker/ownership/billing feature retired; adopt upstream normal settings/sidebar/composer design without restoring it.

**opencode_reviewer**: Keep separate tool-denied exact-model/variant ACP action review and production no-start hold; new Grok ACP/browser transport cannot imply safe post-dispatch replay.

**acp_quiet_timer**: Preserve30-minute quiet default and one current-prompt timer. Adopt suspend-aware elapsed calculations and idle-engine caps without counting host sleep as a stall or restoring duplicate timers.

**supporting_refactors**: Carry config/frame/bot record fields through local extractions. Adopt new lazy UI, handoff cards, backup/data tables, redaction and browser/runtime guards; native preparation/pins must match before reuse.

**diagnostics**: Dated efficiency captures remain historical, not current provider latency/cost measurements. No live-model or paid/device probes.

**maintenance_policy**: Approved repair restored exactly one historical blob after full offline proof; retain three classified non-main promisor omissions. Failed owner explicitly released only after full fsck and independent self-contained backup. New guarded begin verified recovery before public upstream/main fetch. Preserve all110 original records and edits; no frozen branch work.

**integration_test_alignment**: Exact committed-source compact gate plus concrete approval/spawn/legacy migration, isolated-review, catalog, ACP and affected startup tests. No full upstream or broad806-file gate. Expected focused checks a few minutes; report unexpected delay; all workflows disposable.

**routine_model_selection**: Retain per-routine model override/follow-default, permission confirmation and Undo through new calendar/shared-state changes; adopt paused-bot wakeup and backup/run-result fixes independently.

**startup_recovery_hold**: OpenCode post-dispatch no-start registration remains absent; no output or classifier strings do not prove no earlier work. No hold is lifted.

**automation_instruction_integrity**: Keep complete instruction reads and serialized/redacted-edit protections through upstream app-trigger and routine changes; never modify scheduler definitions here.

Sixteen conflicted files were composed in the guarded candidate. No supported local purpose is retired. The legacy work-thread migration is deliberately not registered: saved Ask is preserved instead of inferred away by date. Cross-bot level inheritance stays transient and revocable; same-bot child settings adopt upstream guards. The approved single-blob repair and independent backups are recorded separately from code qualification. Three known non-main promisor omissions remain untouched. All user edits, frozen refs and installed app remain protected; exact-source qualification and signed delivery are recorded in the dated receipt.

## 2026-11-20 integration decisions

**catalog_history**: Retain per-server count/byte discovery, original schemas/scopes and bounded exact history. Adopt structured context refusals/provider-count fitting and current-tool output shaping only without replaying after parked input/tool work or truncating protected checkpoints. Chat callback/refusal extraction changes must reach local completion helper.

**context_capacity**: Retain actual served window/manual endpoint overrides and member redaction. New catalogs, UI and native context readings complement rather than replace those controls.

**cumulative_checkpoints**: Retain validated cumulative requirements/corrections, protected replay and checkpoint deadlines. Upstream introduces a native-engine backstop/service: compose only for unsupported engines without protected local records; never bypass validated generation for capable engines or discard protected content. Adopt summarizing status/cancellation and native threshold helpers where applicable.

**delegation_ceiling**: Retain transient unsaved revocable source grants, returning-teammate and native dispatched ceilings. Adopt handoff-status/needs-input handling without laundering source authority.

**isolated_review**: Retain native-first isolated exact-action review, strict safety floors, covered grants and Ask on uncertainty. Verify new approval-config/native engine/renderer policies preserve exact normalized one-use identity and selected model/variant.

**live_approval**: Retain live selected-thread gates and native dispatched ceilings; compare upstream Ask propagation and Full outbound defaults. Keep the explicit user Full/exact-review bypass and scope/revocation safeguards. Retire only exact duplicate plumbing if equivalent.

**model_agent_picker**: Keep local picker/ownership/billing feature retired; adopt upstream normal settings/sidebar/composer design without restoring it.

**opencode_reviewer**: Keep separate tool-denied exact-model/variant ACP review. Adopt generalized background-work cancellation and acknowledged-hold liveness only while preserving review independence and no-start hold.

**acp_quiet_timer**: Preserve30-minute quiet default and one current-prompt timer. Adopt suspend-aware elapsed calculations and idle-engine caps without counting host sleep as a stall or restoring duplicate timers.

**supporting_refactors**: Carry changed config/contract/frame/instance fields through local extraction boundaries. Preserve source-size guards; adopt upstream helper equivalents only with semantic proof. New data-folder leases and native input probe must be qualified on disposable paths.

**diagnostics**: Dated efficiency captures remain historical, not current provider latency/cost measurements. No live-model or paid/device probes.

**maintenance_policy**: Single guarded manual run after supported task ownership cleared. Recovery ref+restore/fsck-verified bundle precede integration; public upstream/main only; frozen refs/worktree edits/installed app preserved. Compact-first exact-source qualification and development-signed no-feed arm64 delivery.

**integration_test_alignment**: Use unchanged compact manifest plus concrete context/native-capacity/live-approval/shared-helper regressions. No blanket741-file or full-suite run; explain costly cases before starting. Keep original assertions and record native-policy/validated-checkpoint distinction explicitly.

**routine_model_selection**: Retain model override/follow-default snapshots, permission confirmation and Undo while adopting task/handoff/UI/limit fixes. Exclude all unrelated dirty user work.

**startup_recovery_hold**: Keep production OpenCode post-dispatch no-start registration absent without trusted no-prior-work evidence. New refusal/background/liveness fixes do not establish it.

**automation_instruction_integrity**: Keep upstream complete reads, redacted-edit refusal and race protection; no changes to scheduler or stored instructions.

The guarded entry point created and restore/fsck-verified the recovery branch and bundle before integration. Twenty-one conflicted files were composed in the recorded candidate. Capable engines use validated cumulative checkpoints; engines without that helper and without protected records retain upstream native/manual backstop behavior. Native fallback tests remain independent from the capable-engine E2E contract. No additional local purpose is retired; previously retired picker/counters/duplicate timer remain retired. Frozen branches, user edits and both historical JPEG overlays remain outside this candidate. Exact clean application source `7c5dec01405a4d24878d6ec305e8a6009fbc2278` passed328 compact tests across28 files in54.778s;268 name-filter exclusions are not selected-test skips. All selected compact cases passed. Focused merged-result evidence covers154 compaction/completion cases,379 affected driver/config/UI cases with2 configured skips,26 authority/compaction workflows,72 catalog/hearing cases and252 affected Mac/guard tests (overlaps retained in reports). Type/lint/16-language locale/Electron contracts passed. The build passed exact packaged-source/ASAR comparisons,38 native arm64 slice checks, strict host signature, isolated packaged-server and browser smokes. Recovery and all109 original worktree/edit records remain preserved. No full-suite or live-model result is claimed. The original failed attempts and narrow reruns remain in the receipt history; one zero-match name-filter attempt is explicitly not coverage.

## 2026-11-19 integration decisions

**catalog_history**: Retain count/byte per-server discovery, strict original schemas/scopes and exact bounded tool history. Adopt upstream check_back tool and updated descriptions; regenerate combined goldens under unchanged budgets. No chat wire/history implementation changed upstream. Add check_back guidance; remove65 redundant description bytes to satisfy unchanged2% budgets while retaining every schema and permission field. Regenerated catalogs pass55/55.

**context_capacity**: Retain served-capacity/manual endpoint overrides and member redaction; endpoint detection and reasoning composition are unchanged. New transcript/rendering performance is not a replacement.

**cumulative_checkpoints**: Retain validated cumulative requirements and protected replay with deadlines. Upstream checkpoint-seeds primes Git file shadows, not conversational semantic checkpoints; adopt it independently, preserving folder exclusions and cancellation.

**delegation_ceiling**: Retain transient unsaved revocable source authority, returning teammate and native dispatched ceilings. Adopt check-back/room routing only with existing source and ownership checks; warm engine identity must not reuse stale authority.

**isolated_review**: Retain native-first isolated exact review, safety floors, covered grants and Ask on uncertainty. Carry new Codex approval-config/warm-worker inputs through the existing reviewer, never sharing its working session or tool authority.

**live_approval**: Retain live app gate rechecks, native dispatched ceilings, busy Auto guard and Full/exact-review sending policy. Codex warm sessions and Claude prestart require focused ceiling/identity coverage.

**model_agent_picker**: User-retired local ownership/billing picker remains retired. Adopt upstream model/connect/login cards and unchanged normal picker behavior; do not revive local feature-only UI.

**opencode_reviewer**: Keep separate tool-denied exact-model/variant ACP review. Adopt OpenCode2.3.2 background-work cancellation and bot-only instruction environment; verify shared ACP changes do not widen reviewer authority.

**acp_quiet_timer**: Retain30-minute quiet default and single upstream current-prompt timer plus explicit overrides. New background cancellation and session idle changes do not justify resetting silence semantics.

**supporting_refactors**: Preserve extracted config/frame/instance/completion boundaries while adopting CLI-login routes, prestart/warm helpers, bounded transcript/query APIs and check-back wiring. Duplicate implementation may retire only if exact purpose replaced. Retire duplicate src/state/config-frame.ts in favor of upstream src/lib/config-status-frame.ts with the local approvalReview field retained. Preserve public store reexports, upstream toolGroups/pause/held fields and add combined state regression. Retain extracted InstanceInfo with new aiTestReason.

**diagnostics**: Historical synthetic savings remain dated evidence; upstream performance changes are not proof of measured local cost/latency gains. No live-provider measurements.

**maintenance_policy**: Shared guarded entry point creates dated recovery ref and restore/fsck-verified bundle before integration. Main-only isolated merge, pinned pnpm, qualified arm64 development build, safe native reuse and no installed-app changes.

**integration_test_alignment**: Compact retained-purpose selection plus narrow changed native-worker/prestart/ACP/check-back and rendering regressions. Keep original assertions, budgets and all user/JPEG edits; no exhaustive suite.

**routine_model_selection**: Retain per-routine model/follow-default snapshots, permission checks and Undo. Adopt cloud-wake retry without replaying a routine after work already began; check existing guards and exact changed tests.

**startup_recovery_hold**: Keep production OpenCode post-dispatch no-start hook unregistered. Background work cancellation and model-refusal classification do not attest no prior model/tool work.

**automation_instruction_integrity**: Retain adopted upstream complete instruction reads, redacted-edit refusal and serialized checks; new check-back/tool additions grant no instruction replacement bypass.

The guarded recovery branch and restored/fsck-verified bundle precede integration. Nine conflicts were resolved only in the recorded candidate. Exact committed app source `96edff46341ae4e02ce42db29370567f1a8abc30` passed 321 compact tests across 27 files in 46.526s, with 263 explicit name exclusions and no selected skips. Focused checks passed 684 executions, including 17 expanded warm-Codex cases and the delayed private-origin fixture; native name exclusions are 397. Catalog55/55 and affected Electron19/19 pass. Type/lint/locale/Electron contracts, production build, exact packaged sources, all38 arm64 slices, strict host signature and isolated packaged smokes pass. Delivery matches all3,001 files/3,450 entries; installed app is unchanged. Catalog initially failed seven unchanged budget assertions by at most65 bytes; a65-byte prose trim preserves all fields and instructions. The duplicate frame projection is the only implementation retirement; supported review behavior remains. Git checkpoint read-ahead primes file shadows and does not replace validated conversation checkpoints. Warm processes must match conversation/configuration/grants and still honor Stop; prestart is not allowed for guest/scoped launches or transient grants. The OpenCode replay hold remains independent of background cancellation. No live settings or installed app is changed.

## 2026-11-18 integration decisions

**catalog_history**: Retain byte/count per-server discovery, original schemas/scopes, late-join fingerprints and exact bounded history. Adopt upstream owned-pagination/name reservation, malformed/blank/non-object argument replay and secret masking; combine strict original validation with the corrected wire arguments. Verify current models/context/tool lifecycle fields in extracted completion paths. Keep extracted completion path with upstream abort-aware model preparation, selected reasoning, cached-input usage and malformed-tool replay. Clear history if preparation changes the effective model. Trim 17 redundant routine-description bytes; unchanged catalog budget passes55/55.

**context_capacity**: Retain actual served capacity, endpoint/model manual overrides and member redaction. Adopt engine-reported Claude context breakdown, discard counts after conversation changes, and Advanced room token totals; none replaces serving-window controls. ProviderAdapter contextBreakdown contract remains alongside local checkpoint contracts. Combined catalog getter preserves manual served windows alongside upstream discovered reasoning variants; a fixture regression sends the selected reasoning field and refreshes capacity.

**cumulative_checkpoints**: Retain host-owned validated cumulative requirements/corrections, bounded protected replay and checkpoint deadlines. Adopt never-deferring genuine unseen-user messages; real user input stays immediately available through both checkpoint and ordinary replay paths. Native compaction/fallback remains distinct.

**delegation_ceiling**: Retain unsaved live revocable source grants, returning-teammate, outside/consult restrictions and native/queued ceilings. New linked-place and room fixes must forward origin/mode and retain subtree Stop.

**isolated_review**: Retain native-first isolated exact-action review, safety floors, covered-grant checks and Ask on uncertainty. New connector/model/tool changes do not widen scopes or bypass explicit source revocation.

**live_approval**: Retain live app gates, current source/room selection, dispatched native ceilings and shared Simple approval menu. Adopt unified upstream labels without changing the selected authority or busy-Auto guard.

**model_agent_picker**: Local ownership/billing picker remains retired. Adopt upstream context display, sidebar/composer/media and normal provider controls without restoring arrangement/grouping/billing surfaces.

**opencode_reviewer**: Retain the separate tool-denied exact-model/variant reviewer. Adopt upstream ACP log-rotation and steering improvements in the working session, independently of the reviewer session.

**acp_quiet_timer**: Preserve upstream sole current-prompt timer with local30-minute default/overrides and shared30-minute turn inactivity. Adopt log-following fixes; no duplicate timer.

**supporting_refactors**: Adopt upstream hook late-output ownership, config rollback protections, MCP secret-refresh non-replay, environment/cache fixes, store cache eviction and validated skills imports; carry fields through local typed config/frame/instance extraction. Native/build source changes require current pinned preparation.

**diagnostics**: Historical synthetic token/cache captures remain dated evidence. No live-provider quality, cache, latency, billing, device or service claim.

**maintenance_policy**: Required shared-lock begin now created dated recovery branch and restore/fsck-verified bundle before fetch/integrate. Only upstream/main fetched; main/frozen refs and all user-edit hashes preserved. Use guarded integrate/promote/release; no ad hoc main move.

**integration_test_alignment**: Exact final committed source will run the compact manifest plus narrow reasoning, MCP/history, late-hook ownership and ACP seams. No full upstream suite; old JPEG workarounds remain outside candidate.

**routine_model_selection**: Retain per-routine model override/follow-default, stable request snapshots, permission confirmation and Undo. Adopt run-notification routing and prompt-shortening changes, parallel room tasks and always-on thread titles without deleting local model selection.

**startup_recovery_hold**: Keep production OpenCode promptUnreachedModel unregistered. New provider steering/model fixes do not provide trusted evidence of no prior model/tool work.

**automation_instruction_integrity**: Upstream complete instruction reads, redacted-edit refusal and serialized race protection remain fully adopted; local model-selection extensions do not bypass them. Upstream shorter prompts do not replace or weaken validation.

Recovery branch and restore/fsck-verified bundle were created by the shared-lock entry point before fetch/integration. Fourteen conflicts were resolved in the recorded candidate, leaving main and all unrelated edits unchanged. No local behavior is retired today; #3291, counters and duplicate timer stay retired. Exact app source `b05cde3c0032932f3753afb73bf84c8bcc19aa1e` passed321 compact tests/27 files in42.106s (263 name-filter exclusions),441 focused cases/15 files in142.418s,2 HTTP hook ownership workflows,55 catalog cases,98 affected Electron cases and29 guard tests. Type/lint/locale/Electron contracts and arm64 build/source/signature/packaged smokes passed. Delivery matched2,977 files/3,426 entries; no installed app changes. The first compact failure was an exact-record expectation predating upstream reasoning metadata; its corrected assertion retains exact model allowlist, capacity and no-fetch checks and explicitly verifies all five variants. No production fix was needed after source qualification. Upstream cloud-computer automatic replacement now defaults on unless explicitly disabled; adopting source does not authorize changing live settings or contacting that service.

## 2026-11-10 integration decisions

**catalog_history**: Retain 32-tool/8KB per-server deferral, full capability reachability, original validation/scopes and bounded exact history. Upstream configured MCP box admission now carries configured:true; Ollama advertises tool/vision capabilities. Adopt these inputs without weakening local catalog or replay limits. Regenerate combined catalog goldens after upstream removes raise_escalation.

**context_capacity**: Keep served capacity precedence, endpoint/model-scoped manual overrides and member redaction. Adopt upstream Ollama /api/tags and capability discovery; carry serverKind through extracted InstanceInfo. Neither Ollama metadata nor Advanced mode supersedes manual capacity controls.

**cumulative_checkpoints**: Keep validated cumulative checkpoints, canonical recovery and checkpoint-owned deadlines. Adopt upstream engineCompaction as display-only wire marker alongside requirements-bearing harness compaction. Claude autocompact refusal bookkeeping and bot-box keep-warm are upstream improvements, not replacements for validated idle checkpoints.

**delegation_ceiling**: Upstream delegated-level.apply persists recipient approvalMode; reject that path in favor of existing transient source-derived roomTurnApprovalMode, recorded ceilings, outside-lineage and Stop revocation. Retain HandoffView level/originKind and local runtime projections. Adopt upstream lending inheritance, but compare its effective transient target level against live sourceApprovalMode after enqueue and before granting lending.

**isolated_review**: Keep native-first isolated review, exact normalized one-use grants, current source/settings/evidence checks, safety floors and Ask fallback. Upstream saved-Ask-at-Full send semantics still clash; retain Full/exact-review inner send bypass with app/tool scope and source revocation checks. Peer-card removal does not remove isolated action review.

**live_approval**: Keep live gate rechecks on the running engine and native dispatched ceilings. Adopt upstream run-owner Stop authorization, personal/private team reach and per-person unread/presence. Preserve accurate local Full sending help and review controls in restored Advanced settings.

**model_agent_picker**: Local picker/billing feature remains retired. Adopt upstream restored Advanced mode and Ollama provider metadata; do not revive local ownership arrangement/grouping or special billing copy.

**opencode_reviewer**: Retain fresh tool-denied ACP review session and exact acknowledged model/variant. Relevant ACP modules are unchanged upstream; new team/lending routing grants no reviewer authority.

**acp_quiet_timer**: Retain 30-minute current-prompt default and explicit overrides. Upstream ACP core is unchanged; no timer or silence policy is added.

**supporting_refactors**: Keep extracted config/frame/instance/completion boundaries and unchanged size guards. Move new toolUse/serverUnavailable fields to RuntimeOptions support and serverKind to InstanceInfo; retain completionTokenLimit. Carry Claude endpoint-folder isolation alongside local injected-model and prefill/idle behavior.

**diagnostics**: Historical token/catalog captures remain dated evidence. No fresh latency, cache, billing or live-model quality claims.

**maintenance_policy**: Main only; retired integration/frozen PR refs preserved. Isolated candidate after verified full recovery bundle. No newer completed feature branch is omitted; routine-model feature snapshot is obsolete and its supported implementation is already in main. Pinned pnpm 10.33.0, local development signing, disabled update feed/publishing; installed app untouched. New CUA 0.45.4 is rebuilt from checksummed upstream pin, other native inputs reused only with hash/source evidence.

**integration_test_alignment**: Adopt upstream obsolete peers/approvePeerComms/raise_escalation removal, including stale peer-card tests and stored peer fields. Keep local Full send assertion, delegated ceilings/origin tests and all behavioral protections. Regenerate combined catalog snapshots under unchanged budget guard.

**routine_model_selection**: Keep routine model override/follow-default semantics, stable snapshots, permission checks and Undo. Upstream routine privacy/report routing changes do not replace this local selection behavior; qualify routine model tools and request cases.

**startup_recovery_hold**: Retain production OpenCode post-dispatch registration hold: trusted proof that no earlier agent/model work began is still absent. Error classification and lack of observed activity remain insufficient. Relevant upstream ACP registration is unchanged.

## 2026-11-09 integration decisions

**catalog_history**: Keep per-server byte/count deferral, full capability reachability, original schema/arguments/observer scopes and bounded exact history. New Vault names, shared bot rules, alternate-model thread creation and public HTTPS MCP admission change upstream prompts/capabilities, not these invariants. Combine engine discovery suffix with upstream everyBotRules in all three prompt builders and include global rules in resumed-session identity. Catalog goldens are regenerated from combined definitions; preserve upstream 2% byte guard, no budget loosening.

**context_capacity**: Retain actual serving capacity, endpoint/model-scoped manual override and member-only metadata redaction. Simple-only settings and editable compatible model IDs do not replace served-window precedence or the explicit override. Keep extracted config/frame types with new upstream everyBotRules; member endpoints/settings tests remain.

**cumulative_checkpoints**: Keep validated cumulative/idle checkpoints, protected replay, bounded unsupported-engine fallback and checkpoint-owned prefill/idle limits. Upstream parked watchdog repair frees lost-engine cards; integrate its silenceLimit and unheld sweep while keeping checkpointOwnsDeadline exempt. Only the local fixture receives new required parkedStallMs; assertions unchanged. Yesterday's canonical context400 recovery and no-repeat-after-tool/parked-input cases remain in compact coverage.

**delegation_ceiling**: Keep transient unsaved revocable source grants, outside lineage isolation and native/queued ceilings. Upstream alternate-model thread helper supersedes an unused inline parent-model helper; existing modelSwitchNeedsAsk and source rechecks remain. Preserve subtree Stop and stopped-request memory; do not restore persistent recipient Full.

**isolated_review**: Keep native-first isolated review, exact normalized one-use grants, source/settings/evidence identity, safety floors and Ask on uncertainty. Keep review settings accessible and admin-only within upstream Simple-only AI settings. Full/exact-review inner send bypass stays with scope/revocation/native ceilings, daily counters remain retired. Vault/provider abstractions do not create approval authority.

**live_approval**: Keep app-owned live gate rechecks, busy Ask guards, native dispatched ceilings and matching permission help. Adopt upstream Simple-only surfaces and new thread model routes without restoring retired picker ownership/billing copy. Narrow settings/member/privacy and model-route regressions qualify those seams.

**model_agent_picker**: Remains retired by October28 user instruction. Adopt upstream Simple-only mode, More settings, new provider controls and visual UI. Keep only unrelated context/approval safety. No local billing/ownership arrangement or feature-only helper is restored.

**opencode_reviewer**: Keep separate tool-denied ACP review sessions and exact model/variant, independently of the working session. New account-limit classifier and startup helper do not provide reviewer evidence or model-activity attestation.

**acp_quiet_timer**: Keep upstream current-prompt timer as sole timer and local30-minute quiet-status default with override regressions. Upstream startup quiet-watch cleanup and activity/plan acknowledgment are adopted; no duplicate timer or timeout added.

**supporting_refactors**: Keep extracted config/types/frame/instance/completion boundaries and source-size ceilings. Carry everyBotRules through extracted AppConfig and configStatusFrame. Adopt upstream own-thread model helper and unread hasMore handling rather than stale duplicate blocks. Add no blanket capacity/authority changes while resolving the mechanical extraction conflicts.

**diagnostics**: Historical efficiency measurements remain historical. Upstream skills search, prompt/UI and write-window changes mitigate overhead but do not establish equivalence to exact tool history or byte-budget catalog reachability. No fresh performance/cost claims.

**maintenance_policy**: Main is now the only maintained branch per completed51950bacf and user direction. Preserve retired integration and every frozen PR/history ref. Dated recovery branch+full verified bundle and isolated merge from main; guarded fast-forward only. Pinned pnpm10.33.0 including builder child; no full suite, push, install or paid service. Native prep/lock pins unchanged; 924 reused native files hash-match; changed Swift speech helper rebuilt from current source.

**integration_test_alignment**: Combine upstream Simple AI new-bot-default visibility with local admin-only review assertions. Regenerate catalog fixtures using the documented golden workflow after merging upstream start_thread/Vault/public-MCP definitions with local routine fields, retaining upstream budget baselines and all assertions. Preserve both unrelated JPEG overlays, excluded from this source. Initial new policy test used the wrong driver-kind name; corrected to actual opencodeGo, not weakened.

**routine_model_selection**: Keep completed user commit9ea20b826: routine editor and bot tools choose a model or follow the bot default, capture stable request snapshots and preserve permission compatibility and default inheritance. Upstream alternate-model own threads do not replace per-routine selection. Preserve user changes in lending/new-bot defaults and verify request/model-tool fixtures; do not merge the obsolete routine feature branch.

**startup_recovery_hold**: Issue3598 closed with upstream3752. Helper opencode-unreached.ts checks RPC -32603 plus refusal strings; core tracks observed text/tool/plan/request activity and quiesces before replay. That cannot attest no previous unobserved model/agent-loop work, so production OpenCode registration does not opt into post-dispatch promptUnreachedModel. Classifier and generic recovery tests stay unchanged; new production-registration regression locks this hold. Pre-dispatch recovery remains. A trusted provider lifecycle/no-start receipt is a separately proposed improvement, not implemented.

## 2026-11-08 integration decisions

**catalog_history**: Keep byte/count deferral, original schema/argument/grant checks, capability reachability, scoped alias separation and bounded exact wire history. Adopt optional connected-app mount fallback and close only the failed indexed client; a same-named configured server stays alive. Keep strict unsupported-schema rejection and fail-closed insufficient discovery capacity. Replace duplicate announcement regex with the upstream Chinese-aware helper. Context-length 400 classification now carries an explicit marker so a reused prefix is rebuilt with canonical/current notes first, never after parked input/tool/output, while fresh canonical requests retain upstream bounded size recovery. The four reproduced regressions pass unchanged assertions after the narrow fix.

**context_capacity**: Keep actual served-capacity/manual endpoint/model overrides and member redaction. New native Claude/Codex API-key endpoints and Codex own-provider helpers are adopted; they do not supersede scoped compatible capacity overrides. Full-source config and isolated member-endpoint checks cover ownership; no secrets read from installed data.

**cumulative_checkpoints**: Keep cumulative requirements, protected replay, idle cancellation, unsupported-engine bounds and checkpoint-owned deadlines. Generic upstream context-size recovery must not bypass canonical prefix replay or shrink protected checkpoint content. The focused 83-case context/size/checkpoint batch and existing idle cases qualify the integration. No live-model semantic-losslessness claim.

**delegation_ceiling**: Keep unsaved revocable source grants, outside-source isolation, native/queued ceilings, subtree Stop and stopped-request memory. Adopt upstream handoff-limit/queue efficiency and indexed running-thread reads without changing source-bound authority. Runtime coordinator and ownership gates are exercised; no persistent recipient Full restored.

**isolated_review**: Keep exact normalized one-use grants, native-first review, safety floor and Ask on unavailable or stale review. Claude helper API-key isolation, unsupported effort refusal, answered-call no-resend and Codex own-provider background routing are qualified with fake CLIs. Upstream native key endpoints are not a replacement for source/evidence/settings identity. Full/exact-review send bypass stays; daily counters remain retired.

**live_approval**: Keep live app gates, busy Ask guards and native dispatched ceilings. Retain accurate permission help. New self-hosted computer lending is gated by an admin pairing, desktop consent and per-resource grants; preserve upstream guarded routes, never change real sharing configuration during maintenance.

**model_agent_picker**: Still retired per October28 instruction. Remove three remaining old account-label wordings (and their locale versions) in favor of upstream labels. Keep upstream native engine/workspace UI, including connected workspace controls; do not recreate agent/direct grouping, billing cards or provider opacity styling. These labels are duplicate residue, not shared authorization code.

**opencode_reviewer**: Keep separate tool-denied review sessions with exact model/variant/effort. Adopt shared process box-scope identity across one bot's folders; local background-session continues to use upstream runAcpOneShot and remains independent of the working session. Never restore duplicate one-shot body in core or add a second timer.

**acp_quiet_timer**: Current-prompt timing remains upstream #3358. Retain the separately requested 30-minute quiet-status default and explicit override tests. No native watchdog or stopped-request behavior is replaced merely to extend silence.

**supporting_refactors**: Keep extracted config/instance/frame/completion modules and unchanged source-size guards. Upstream dataHome prevents real-user data access under Vitest; carry it into extracted config. Use upstream title helper, announcement helper and backup live-app settlement rather than duplicate local plumbing. Preserve local exact reviewer settings in Simple AI while adopting the upstream ConnectedWorkspacesSettings view.

**diagnostics**: Keep historical measurements as historical. Provider retry/tool/catalog improvements mitigate some original complaints; no fresh savings benchmark is claimed. Exact history, protected checkpoints, manual overrides and transient authority still add independent behavior.

**maintenance_policy**: Isolated merge after dated verified recovery bundle; all PR branches remain frozen. Compact default plus concrete changed helper/native/queue/sharing/desktop regressions, no exhaustive suite. New Cua 0.41.3 archive is fetched from official release, matches pinned SHA256 and reports the expected version; both required Mach-O slices prepared. Other assets reused only after source/preparation and hash comparisons. No install, restart, push, paid service, usage query or credential/security change.

**integration_test_alignment**: Keep all existing context assertions: four failures were reproduced and repaired in production rather than weakened. Add HTTP400 error.type canonical-replay regression and five cheap context boundary cases to the existing named compact group (24 files total). Keep the unsupported-schema, deferred observer, scope/revocation and retained Full rules. Stale Traditional Chinese policy strings use English fallback; account-label translations/hash receipts match upstream. Do not retry the missing standalone schema-test path.

## 2026-11-07 integration decisions

**catalog_history**: Retain 8KB/32-tool per-server deferral, complete capability reachability, original schema/argument/grant checks and protocol history. Adopt upstream learned provider limits and remote URL/auth deduplication, but never merge aliases with explicit scoped identities. Refit the already-mounted clients without repeating execution, rebuilding advertised identities and catalog fingerprints; a refitted turn cannot seed stale wire history. Strict compileServerToolSchema now handles upstream 2020-12 inference/harmless annotations; retain fail-closed refusal when the whole schema cannot be checked instead of adopting object-only/lenient fallback. Provider count-only trimming is not equivalent to retained capability reachability.

**context_capacity**: Keep served capacity, exact endpoint/model override precedence and member redaction. No new upstream scoped manual override. Model discovery changes are adopted without restoring retired picker ownership UI.

**cumulative_checkpoints**: Keep cumulative validated requirements, idle cancellation, protected replay, bounded unsupported fallback and checkpoint-owned deadlines. New upstream voice-note/parked-file settlement and room app display do not replace these context contracts. No live-model summary-quality claim.

**delegation_ceiling**: Keep unsaved source-bound grants, outside-source isolation and revocation/native ceilings. Stop still cancels the subtree and remembers the request. Route upstream no-counter dispatch through the existing source/evidence checks; preserve the live Chief handoff test and subsequent ordinary Ask turn checks.

**isolated_review**: Keep exact one-use normalized action grants, safety floor and Ask on unavailable review. Upstream4676 removes daily counters, so their implementation and counter-persistence tests are obsolete and retired. Upstream still honors stored Ask at Full; retain the user-selected stronger Full bypass and exact-review bypass. Scope, changed arguments/settings, disconnect/cancellation and source revocation continue to refuse.

**live_approval**: Keep live app gates, native dispatched/queued ceilings and busy Ask safeguards. Upstream sender settings now offer Ask or uncapped allow rather than daily caps. Preserve below-Full Ask policy races and explicit Full/review bypasses with matching existing UI explanation.

**model_agent_picker**: Remains retired by October28 instruction. Adopt upstream workspace rail/reopen behavior, ordinary picker and installed-engine update metadata without local ownership/billing cards. Read-only public installed-app provenance only; no engine/app installation performed during maintenance.

**opencode_reviewer**: Keep the separate tool-denied review session and exact model/variant. Adopt OpenCode shared-host admission keyed by thread/folder, automatic catalog refresh and lock-safe discovery. The isolated background helper uses its own session/folder and is qualified along with shared-process and model-refresh fixtures.

**acp_quiet_timer**: The upstream #3358 current-prompt timer remains the only timer. Keep the 30-minute default in quiet-status and four default/override tests. New shared-host admission does not justify restoring old core timing or a second timer.

**supporting_refactors**: Keep extracted typed config/instance/frame modules. Carry native Email capability and autoUpdated metadata; adopt upstream HighLevel removal. Preserve source-sized helper extractions and validated original tool identity. Dynamic learned-limit compatibility is a bounded adaptation of the existing per-server layout, not a new discovery architecture.

**diagnostics**: Historical token/cache measurements remain historical. Upstream tool-count/schema recovery mitigates some catalog complaints, but count-only trimming still drops built-ins and does not replace local reachable discovery or exact history. A fresh current-upstream performance comparison remains an opportunity, not a measured benefit claimed today.

**maintenance_policy**: Integration-only isolated merge, dated recovery branch and verified full bundle; all individual PR branches frozen. Compact baseline plus concrete MCP/refit, Full/review, native OpenCode and desktop regressions. No exhaustive suite, paid API, credentials, usage checks, push or installed-app mutation. Reverify pinned manager/native preparation and current package contents/signature before delivery.

**integration_test_alignment**: Retain strict unsupported-schema, original-argument, deferred Apps observer, grant and privacy assertions. Migrate generic HighLevel catalog fixtures to Email after upstream removal. Adapt learned-limit fixture to the local deferred layout (80-tool provider limit); retain exact learned counts, notices and next-turn reuse. Replace only obsolete daily-counter assertions/tests with upstream uncapped-send coverage; keep every scope, draft reservation, source revocation and below-Full consent check.

November 7 qualification: clean source `fe8c05151b35fd6c931377499a74f527da6ed36d`; compact 300 passed in 41.540 seconds (23 files, 128 name-filter exclusions, no selected skips). Focused MCP/runtime 312, authority 147, OpenCode 157, refit boundary 3, permission UI 12 and desktop/runner 35 passed. Counts include repeated coverage and are not a unique full-suite count. Initial fixture/layout failures and the missing optional standalone schema-test path are recorded transparently in qualification.json; all selected final checks passed. Types, lint, 16 locale catalogs / 9,729 strings and 387 Electron syntax modules passed. Build/package, 38 arm64 Mach-O slices, exact source/ASAR comparison, strict host signatures and packaged server/browser smoke passed. No full upstream suite or paid/live-model calls.

Delivery at `release/mac-arm64/OpenMausBot.app` completed with 2,470 files matching source. The previous 0.1.143 output is preserved in `/Users/cedar/Documents/Codex/2026-10-23/task/daily-check-20261107/previous-delivered/OpenMausBot.app`; the installed 0.1.140 app was untouched. The dated task receipts preserve exact commands, exclusions, signatures, recovery and delivery. Later evidence commits are documentation only.

## 2026-11-06 integration decisions

**catalog_history**: Keep byte-budget discovery, original schema/arguments and exact bounded protocol history. Adopt upstream legacy relay parsing and localized liveness/refusal notices in extracted completion code; use the shared upstream refusal classes and unlimited-fetch helper instead of duplicate implementations. Preserve checkpoint-only tool denial, output accounting, native replay and model/catalog/policy invalidation. Current fixtures establish correctness, not fresh cost savings.

**context_capacity**: Keep served-capacity precedence, endpoint/model manual overrides and member redaction. New Claude custom endpoint identity, CLI-not-engine status and static model catalog are carried from upstream into extracted local types; no retired picker ownership feature is restored. Current upstream still lacks the scoped manual override.

**cumulative_checkpoints**: Keep validated cumulative requirements, protected replay, bounded unsupported fallback, idle cancellation and checkpoint-owned prefill/idle deadlines. Adopt video-frame preparation before the existing compaction service, new redacted localized message parameters and suspend-aware watchdog timing without discarding requirement redaction or checkpoint deadline ownership.

**delegation_ceiling**: Keep transient unsaved source grants, outside-lineage restrictions, native/queued ceilings and revocation. Preserve upstream Stop-subtree cancellation and stopped-request memory. Upstream error localization and native request-card extraction replace duplicate display code, not authority checks.

**isolated_review**: Keep exact one-use normalized action grants, safety-floor/Ask-on-failure and source/settings/evidence identity. Preserve the November4 user decision: Full/exact-review connected sends bypass inner approval cards/caps, while app/tool scope and revoked authority still refuse. New upstream image-generation config uses its own credential patch schema alongside nullable review settings; browser-cleanup rejection remains covered.

**live_approval**: Keep app-owned live gates, busy Ask guards and dispatched native ceilings. Preserve upstream pending-change errors as structured localized responses, retaining the local all-thread/source/provider checks. No permanent recipient elevation.

**model_agent_picker**: Retired by explicit October28 instruction. Adopt upstream image-generation settings section, Claude endpoint controls and labels. Remove a stale Claude Code API-key label assertion in favor of upstream Claude (API key); preserve credential-isolation assertions and ordinary upstream picker tests.

**opencode_reviewer**: Keep isolated tool-denied ACP review with exact model/variant. The new Command Code engine and other upstream ACP changes do not substitute for app-level reviewer evidence/safety-floor behavior. Adopt current provider helpers without restoring the retired duplicate prompt timer.

**acp_quiet_timer**: Upstream3358 remains the sole current-prompt timer. Preserve the separate completed user fix 3e54c48deace0f1bca34faa2bd4be3b70e2fed96 by merging its branch once and moving its 30-minute default to the current quiet-status helper; explicit env overrides, Stop and stalled-process diagnostics remain. Four new compact tests cover the default and overrides without waiting 30 minutes.

**supporting_refactors**: Keep source-size-preserving config, instance-info, config-frame and completion modules. Carry new image-generation credential patches, OpenAI TTS/everyReply, Claude endpoint/notEngineCli metadata and upstream email/request-card helpers into those modules. Redact new textParams and existing checkpoint requirements together; do not duplicate AppConfig/InstanceInfo inline definitions.

**diagnostics**: Retain historical measurements explicitly historical. Current upstream schema/model improvements mitigate overhead but do not demonstrate full equivalence to deferred catalogs or exact wire history; a fresh measured comparison remains an opportunity, not a delivery claim.

**maintenance_policy**: Integration-only merge with dated verified bundle and frozen branches. pnpm10.33.0 for outer and collector processes. Native preparation/pins/lockfile unchanged from Nov5; copied files hash-verified, current preparation reruns. New ASAR locale inclusion must be verified byte-for-byte with source-hashes excluded. No exhaustive suite/live paid services, install, restart or push.

**integration_test_alignment**: Retain all privacy/authority assertions. Transport fixture now explicitly responds404 to the new Ollama /api/version probe while still requiring the completion through the unlimited transport and asserting cancellation. Update only the retired picker label expectation and combined settings-section count; use accurate English fallback for two stale Portuguese policy strings. Preserve both separate JPEG edits unimported.

November 6 qualification and delivery: clean source `17226c66b2fcee8c5631485a35781a7431c906a5`; compact 297 passed in 40.440 seconds (23 files, 128 name-filter exclusions, 0 selected skips). Focused protocol 149, config 219, other merge seams 301, four isolated workflows 16, Full policy/UI 17, desktop 44 and runner 5 passed. These focused counts include some repeated purpose coverage and are not a unique full-suite count. Typecheck/lint/i18n (16 catalogs, 9,663 strings) and 380 Electron syntax modules passed. The final renderer/server/companion/native package matches source; ASAR locales are included exactly, source-hashes excluded. Both staged and delivered strict deep host signatures passed. Packaged server/browser smoke passed. No full upstream suite or live paid model evaluation ran.

The usual output holds the newly delivered 0.1.143 app. Its previous output is preserved at `/Users/cedar/Documents/Codex/2026-10-23/task/daily-check-20261106/previous-delivered/OpenMausBot.app`. The installed 0.1.140 app was not changed. Exact qualification, recovery, signature and delivery receipts are in the dated daily-check directory. Later evidence-only commits do not change the packaged source.

## 2026-11-05 integration decisions

**catalog_history**: Retain byte-budget deferral, complete catalog fingerprints, original argument/schema/grant checks and exact protocol history. Adopt upstream full oversized MCP result files, redacted before writing, bounded retention, symlink rejection and 25MB attachment limit. Deferred calls still execute and notify observers with inner original arguments. Upstream same-role prompt cache does not replace per-thread exact tool exchanges.

**context_capacity**: Actual served capacity, manual endpoint/model override, precedence and member-only redaction remain additional behavior. Gemini/LM Studio discovery code is unchanged here. Keep provider key/metadata types current without restoring retired picker UI.

**cumulative_checkpoints**: Validated cumulative and idle checkpoints, source requirements, protected canonical replay, bounded unsupported fallback and cancellation remain. Room-native context settings are adopted through extracted schemas without bypassing validated checkpoint routing. No fresh live-model quality claim.

**delegation_ceiling**: Keep transient unsaved Chief grants, source revocation, Custom/consult isolation and native dispatched/queued ceilings. New durable outsideLineage markers now bar inherited authority on every ancestor and destination, not just active root origin. Upstream persistent recipient elevation is not adopted. Stop now cancels the entire requester subtree and remembers the stopped request, superseding old leave-running/orphan reporting behavior.

**isolated_review**: Keep exact one-use normalized app approvals, source/evidence/settings identity, safety floor and Ask on review failure. Retain Full/exact-review connected-send bypass under the explicit November4 instruction; new upstream default25 Full cap and stored Ask-at-Full policy are intentionally not adopted. Independent daily caps, unavailable counters and new waiting-state cleanup remain below Full.

**live_approval**: Retain immediate app gate rechecks and native dispatched ceilings. Bot API threads remain Ask after whole-bot Full selection and are fenced from person/workspace/conversation tools. Stop cancellation revokes the underlying source authority rather than saving recipient Full.

**model_agent_picker**: Explicit October28 retirement remains. Adopt upstream account/variant controls and picked-name routing; no ownership/billing card or agent/direct grouping restored.

**opencode_reviewer**: Keep separate tool-denied ACP review and exact model/variant. Upstream ACP model catalog extraction now supplies catalog.models to the background helper; oneShotFolder and child environment changes are already carried in the extracted background-session module. No stale models closure or unvalidated native reviewer substitute.

**acp_quiet_timer**: Already superseded by upstream #3358; no duplicate timer restored.

**supporting_refactors**: Keep extracted config types, instance-info and config-frame modules within source limits while carrying LiveConfig/Gemini/data model fields. Adopt upstream roomy-disk test helper and mention resolver, preserving supportsAgents predicate. Combine queued hold reasons with local runtime approvalLevel revalidation; these are separate concerns.

**diagnostics**: Historical catalog/cache measurements stay historical. New role cache and quieter acknowledgments further mitigate prompt overhead; retain residual reachability/history functionality, but a current comparative benchmark remains an opportunity, not a claimed measured saving.

**maintenance_policy**: Single integration/frozen PR policy remains. Recovery branch and verified full Git bundle precede isolated merge. Current pnpm10.33.0 is used for outer and collector commands. Native preparation/signing/builder inputs are byte-identical to Nov4; only package dependencies add upstream mail libraries. Safe prior native assets are hash-compared and current preparation reruns. No full upstream suite or live paid service as routine gate.

**integration_test_alignment**: Use current upstream Stop-across-restart assertions, replacing obsolete expectation that running teammates continue after source Stop. Keep scope/privacy/Ask/native ceiling assertions. New Full-cap routine case runs below Full with an explicit25 allowance; Full unit checks separately prove26 sends do not count or prompt. Tests are not skipped to hide the intentional policy divergence. Preserve both separate JPEG edits unimported.

## 2026-11-04 integration decisions

**catalog_history**: Retain deferred byte-budget catalogs, original-schema validation, policy/catalog fingerprinting and exact retained exchanges. Gemini model filtering and Claude MCP elicitation are adopted without granting hidden tools or answering permission questions as ordinary answers. The Claude cost-history module replaces the equivalent inline implementation.

**context_capacity**: Keep actual served capacity, exact endpoint/model manual override and admin-only metadata. Adopt upstream Gemini preset/filtering and built-in Ollama reply wait. Keys page retains both manual context and reply-wait controls. No duplicate detector or retired picker UI is introduced.

**cumulative_checkpoints**: Cumulative validated/idle checkpoints, source references and protected replay remain additional behavior; no upstream equivalent in this update. Preserve cancellation and tool-free helper controls. No ACP quiet timer duplication.

**delegation_ceiling**: Explicit November 4 user choice retains Full send-gate bypass over new upstream #4326 Ask/cap-at-Full policy. Exact app/tool scopes, source revocation, saved recipient Ask, outside-origin confinement and dispatched native ceilings remain. New room-thread opener, queued handoff reasons and one-on-one goal handoffs use existing source-bound gates. New computer-consent Full check is wired to sourceApprovalMode, not upstream mutable recipient-only mode.

**isolated_review**: Retain exact isolated/native review and one-use inner connector approval. Upstream Gmail app names now normalize to multi-execute frames. Review and grant matching normalize through the same appToolCall helper as execution; a changed argument or added batch action cannot consume the exact grant. Current authority/settings/time checks and Ask-on-failure remain. No reviewer executes tools.

**live_approval**: Keep app gate rechecks and native dispatched ceilings. Full/send and local-computer consent recheck current source authority, not profile defaults or selected siblings. Pending cards remain explicit decisions.

**model_agent_picker**: User retirement of #3291 remains. Adopt upstream Gemini provider and key controls; no local ownership/billing card, grouping or feature-only helpers restored.

**opencode_reviewer**: Separate tool-denied ACP review with exact model/variant remains valuable and unchanged. New custom ACP documentation and DeepSeek active-session fix do not replace it.

**acp_quiet_timer**: Already superseded by upstream #3358; not restored.

**supporting_refactors**: Adopt upstream Claude cost-history extraction, queued status, room opener, pagination and goal restart helpers. Move the unchanged Composer supportsAgents predicate into existing group-routing helper because pinned upstream Composer is 1003 lines against its 1000-line guard; guard limits/assertions unchanged.

**diagnostics**: Keep dated synthetic catalog/cache measurements as historical evidence; no new real latency, cost, live-model or paid-service claims.

**maintenance_policy**: Keep recovery branch/bundle, frozen PRs, compact-plus-affected qualification, pinned pnpm10.33.0 including collector child, signed arm64 delivery with no publication/update feed or install. Native prep/signing inputs reverified; Mac DuckDB path/pins unchanged despite Linux architecture support. Extend current candidate builder config to retain new Downloads usage string.

**integration_test_alignment**: Preserve local Full/scope/revocation assertions. New upstream Ask/cap/draft tests run below Full with independent Ask fixtures under explicit user policy divergence, retaining denial/privacy/delegation assertions. Gmail draft reservations apply even at Full. Update reviewer fixture to current native Gmail input schema and exact executed batch frame. Separate old JPEG workarounds stay unimported.

## 2026-11-03 integration decisions

**catalog_history**: Retain byte-budget/per-server deferral, original-schema validation, fingerprint invalidation and complete protocol retention. Upstream now marks replies with failed steps as Partly done without claiming success. Provider hiding must not make an in-use bot silently choose another engine. Adopt generic POST-only fake handlers and retire duplicate negative Ollama handlers.

**context_capacity**: No replacement for endpoint/model manual overrides or actual served windows in this diff. Preserve metadata privacy and manual precedence. Adopt upstream hidden-provider UI and context-independent thinking-level discovery without reviving the retired picker feature.

**cumulative_checkpoints**: New one-note provenance labels identify person, bot, delegated work and information-only content. Preserve exact requirement/source references, validated cumulative/idle checkpoints and canonical replay. Changed delta-context workflow covers exactly-once delivery, restarts and rework; Responses opaque output remains turn-local.

**delegation_ceiling**: Adopt From/provenance labels and handed-on wording while keeping saved recipient Ask, transient revocable source grants, outside-origin no-elevation, Custom isolation and native dispatched ceilings. Upstream delegation helper changes only wording here; the local resolver remains necessary. Retire stale creation-time app-disable defaults: upstream appsFromCreator already copies grants only for matching owner/audience, preserves explicit off/scopes and denies mismatches. Add implicit-grant persistence regression; never normalize off and absent as equivalent.

**isolated_review**: Keep exact-action native/isolated reviewer, safety floor and Ask-on-failure. Multiple threads and member/owner changes keep review/authority scoped to the initiating thread and lineage; no permission card is answered as an ordinary question.

**live_approval**: Keep app-owned live rechecks, explicit pending-card decisions and native dispatched ceilings. Adopt per-host/plan thread capacity with child-thread allowance to avoid a turn waiting behind itself; capacity never grants additional tool authority.

**model_agent_picker**: User retirement of #3291 remains. Accept upstream provider hiding, model-menu thinking-level persistence and bot model-source explanations. Do not restore grouping, arrangement cards or billing feature copy.

**opencode_reviewer**: Separate tool-denied ACP reviewer and exact model/variant selection retained. Upstream Antigravity thinking/sign-out changes and provider hiding are separate; no new reviewer capability inferred.

**acp_quiet_timer**: Previously reconciled with upstream #3358; no duplicate reinstated.

**supporting_refactors**: Adopt bot-thread-limits helper, lazy per-turn computer mounting, main-thread choice privacy and current config computerName field within local extracted types. Use upstream equivalent header/import/fixture changes. Old duplicate cloud-computer constants/mount wrapper are superseded by upstream power/mount helpers; preserve no-paid-machine-replacement and owner-selected destinations.

**diagnostics**: Historical catalog/cache measurements remain historical. Upstream shorter local catalogs and count-based search mitigate the complaint; current comparative measurements are a future opportunity, not a claimed speedup.

**maintenance_policy**: Keep compact manifest, recovery bundle, single integration/frozen PRs, pnpm 10.33.0 including collector child and signed arm64 delivery without install. Main and latest fetched release both say 0.1.139, but this new pinned-main build has newer code. Verify signatures explicitly in permitted host context; restricted-sandbox trust failure on Apple control is not a bundle repair instruction.

**integration_test_alignment**: Keep saved Ask/outside no-grant assertions while adopting handed-on labels. Long-running fake calls vary round while preserving their original arguments. Boat fake answers corrective prompts without inventing a new screenshot request; assert hold failure on actual tool result and no model capture after release (viewer preview captures are separate). Keep all app-inheritance/scope assertions unchanged; fix stale production defaults instead. Generic upstream POST guards replace duplicate fixture-only probes.

## 2026-11-02 integration decisions

**catalog_history**: Upstream now searches configured servers past the count cap, partially mitigating the original reachability complaint. Keep the residual byte-budget deferral of built-ins/configured catalogs, complete original catalog fingerprint and exact retained protocol history. Adopt budget reporting, configured-server sandbox environment and tolerant server-schema validation. Local no-trim capability reachability intentionally differs from upstream built-in truncation.

**context_capacity**: Adopt upstream Ollama served aliases/windows and hidden-alias filtering. The existing models() override layer remains higher priority than automatic served-window updates; endpoint/model manual overrides and admin-only metadata remain. No duplicate automatic detector added.

**cumulative_checkpoints**: Route-aware chat completion retains tool-free checkpoint controls, max-token/effort limits, prefill/semantic-idle clocks, token accounting and cancellation. Responses routing is selected only for tool-bearing requests, keeping checkpoints on their existing route. Public tool exchanges remain reusable across canonical turns; opaque encrypted Responses output is cleared after the active turn, proven by a focused regression. Idle cumulative validation and protected replay remain distinct from native summaries.

**delegation_ceiling**: Adopt upstream Chief question handling and extracted teammate prompts through the existing sourceApprovalMode/fullAccessForSource gate. Keep transient unsaved source grants, revocation, consultation isolation, outside-origin restrictions and dispatched native ceilings. Bot access/organization/team policy remains an independent restriction.

**isolated_review**: Keep exact-action native/isolated review and Ask fallback. New MCP mutation routes are adopted with their policy, internal capability and consent checks; they do not grant reviewer tool access or bypass transient authority.

**live_approval**: Retain per-dispatch app gates, explicit card settlement and native ceilings. Upstream local-computer and question-routing improvements do not supersede these safeguards.

**model_agent_picker**: October 28 explicit retirement remains. Adopt upstream organization-blocked model fields, teams restriction markers, model refresh and title fixes; do not restore arrangement cards, ownership groups or billing feature UI.

**opencode_reviewer**: Adopt upstream refreshed catalogs, typed custom model IDs and short ACP provider-error classification. Preserve separate tool-denied ACP review with exact model/variant and background helper limits.

**acp_quiet_timer**: Already superseded by #3358; no duplicate restored. Upstream shared session-idle and handoff pacing adopted separately.

**supporting_refactors**: Adopt settled-file caching, OwnedFile/save batching, adaptive handoff ticks and extracted MCP/teammate prompt modules. Retain extracted config, instance-info, completion/support modules to meet source size guards. Propagate upstream orgBlocked/team fields into the local exported types; eliminate duplicate declarations.

**diagnostics**: Historical token/history evidence is preserved as dated evidence only. Upstream short local catalogs and server/desktop performance work reduce the original pain; a fresh comparative benchmark is needed before claiming current cache/latency savings.

**maintenance_policy**: Keep single integration, frozen PRs, pnpm 10.33.0 including collector child, recovery branch/bundle and compact receipts. Pinned main is 0.1.139; latest fetched published release is 0.1.138. Reuse verified unchanged native staging and verify the final signed arm64 package before delivery.

**integration_test_alignment**: Align mocked ChatToolSession with required budget metadata. Fake compatible HTTP fixtures explicitly answer the new Ollama /api/version probe as non-Ollama, preserving chat/Responses assertions. Refresh five Chinese translations/hashes for the retained English contracts. Keep upstream guards, no full-suite or JPEG workaround import.

## 2026-11-01 integration decisions

**catalog_history**: Deferred discovery, original-schema validation and exact protocol history remain useful. Upstream MCP sign-in and phone names/switches reads do not supply equivalent catalog/history retention. Compact discovery/history cases pass.

**context_capacity**: Provider marks improve identification but do not replace actual served capacity or endpoint/model manual overrides. Upstream compatible-provider UI is adopted without restoring retired picker ownership/billing UI. Capacity metadata remains admin-only.

**cumulative_checkpoints**: Validated cumulative and idle checkpoint code is unchanged by this upstream diff. Preserve provenance, cancellation, protected replay and the existing validated warm-summary path; five idle cases remain in compact selection. Native-fork E2E contract remains outside this checkpoint-enabled qualification.

**delegation_ceiling**: Adopted teammate question/follow-up routing and bot-access controls while keeping unsaved revocable source grants, consultation origin/mode and dispatched ceilings. Phone MCP reads only expose names and switches and do not create tool authority.

**isolated_review**: Kept exact-action reviewer and Ask failure behavior. FollowUp queue/restart choices use upstream shared send types while local review/session boundaries remain; synthetic workflow and approval compact checks pass.

**live_approval**: Retained live app gates and native ceilings. Upstream room waits now hold for a running tool, and direct sends can steer/queue/restart; these do not supersede permission transition guards.

**model_agent_picker**: Explicit October 28 retirement remains. Upstream provider marks and settings are accepted without arrangement cards, ownership groups or local billing explanations.

**opencode_reviewer**: Separate tool-denied ACP review session with exact model/variant retained. Copilot Auto and unadvertised ACP config-option fixes adopted; compact background-text and focused Copilot tests pass.

**acp_quiet_timer**: Previously reconciled with upstream #3358. No duplicate patch reintroduced; room tool-wait handling is a separate boundary.

**supporting_refactors**: Adopted shared DirectSendInput/Receipt types and retained background-task disable flag once at its new upstream position. Removed unused isEffortLevel import. Settings count includes both upstream Bot access and local Approval review.

**diagnostics**: Dated catalog/history measurements retained as historical evidence. Current upstream latency claims do not constitute fresh local benefit measurements; a current comparison remains a future opportunity.

**maintenance_policy**: Pinned pnpm 10.33.0, three compact groups, exact receipts, recovery bundle and no-install signed delivery retained. Main identifies 0.1.138 while latest fetched release is 0.1.137; this is explicitly a build from pinned main.

**integration_test_alignment**: Only settings-group cardinality/assertions aligned to the combined feature set; both Bot access and Approval review asserted. Existing safety/source guards unchanged. Focused redaction, followUp, phone permissions and desktop bridge/frame checks cover changed seams.

## 2026-10-31 integration decisions

**catalog_history**: Stable catalogs and exact protocol history remain distinct. Adopted upstream failed-tool messages and reconnect notices without discarding catalog fingerprints or original-schema validation; preserved tool-discovery prompt on dispatch.

**context_capacity**: Greenference and room-progress deadlines do not replace actual serving limits or per-endpoint/model manual override. Carried Greenference through extracted config and config-frame types while keeping capacity override UI beside upstream Boat offer.

**cumulative_checkpoints**: Upstream warm native fork summaries overlap latency reduction but do not validate cumulative requirement provenance. Checkpoint-capable conversations and protected records therefore use the existing validated compaction service while idle, with upstream scheduling/presence controls, early budget fraction, cancellation and ancestry checks. No parallel unvalidated compactor is used for these conversations.

**delegation_ceiling**: Question routing and shared-answer dedup adopted with origin/mode and saved Ask invariant retained. Personal-app results now route to their initiating person, complementing source-bound action authority rather than granting elevated action permissions.

**isolated_review**: Kept isolated exact-action review, native reviewer preference, Ask fallback and model tracking. Combined native request/question routing changes without auto-answering an actual question through the approval reviewer.

**live_approval**: Retained live rechecks and dispatched ceilings. Adopted room progress deadline waiting state so waiting on human/computer does not count as inactivity; consultation authority regressions retained.

**model_agent_picker**: Still retired by explicit October 28 instruction. Adopted upstream picker and provider changes without restoring arrangement card, billing grouping or feature-only helpers/tests.

**opencode_reviewer**: Separate tool-denied ACP session and exact model/variant remain. New native idle compact API is separate; no evidence replaces OpenCode review.

**acp_quiet_timer**: Previously superseded by upstream #3358 and not reintroduced. Room progress deadlines are a different responsibility.

**supporting_refactors**: Adopted cardsWaitedOn and native hook-token folder changes. Kept extracted local AppConfig/config-frame modules with Greenference and review fields. New share-answer fixture explicitly includes saved Ask authority.

**diagnostics**: Dated efficiency evidence remains historical; upstream warm summaries and stable catalogs further mitigate the original complaint. Fresh benefit measurements remain an opportunity, not a performance claim.

**maintenance_policy**: Compact manifest remains three groups, now with five inexpensive validated idle-checkpoint regressions. Source/overlay commands, counts and native assets are recorded; frozen branches and user-controlled installation preserved.

**integration_test_alignment**: Kept existing native-fork host tests and added validated-idle routing/service tests plus an isolated server checkpoint workflow. Native-fork warm-summary E2E recipe assumes a different session replacement contract; it is excluded from this checkpoint-enabled integration qualification, with validated checkpoint E2E used instead. No full-suite claim.

Qualified app source `20bd366bc6a0ae9804f9e4ea00977b3f9ef87bbb` passes 285 compact tests in 36.538 seconds, 185 focused integration cases (including the validated idle checkpoint server workflow), 21 idle host/service cases, 68 compatible-chat cases and 27 desktop frame cases. Five runner guards, seven docs checks, type/lint/locales and 337 Electron syntax modules pass. Exact renderer/server/companion and 375 ASAR module comparisons, 38 native slices, strict/deep host signing and packaged smoke pass. The compact selector failed closed on a misspelled new case before correction; no threshold or guard was relaxed. The upstream native-fork warm-summary E2E recipe is deliberately not a qualification claim for the different validated-checkpoint contract. Full upstream suite was not run.

## 2026-10-30 integration decisions

**catalog_history**: Upstream #3871 makes the offered agents catalog stable across turns and complements exact history reuse; retained validated deferred discovery and protocol history. ChatMcpClient export adopted without dropping host catalog fingerprint. VM continuation test keeps complete discovery surface stable.

**context_capacity**: Upstream fixes the actual five-minute undici cap and detects dead local servers. Adopted into extracted completion helper, retaining per-endpoint manual override, active serving metadata and admin-only resolved details. Upstream now uses shared Select for reply wait, superseding our identical local dropdown patch.

**cumulative_checkpoints**: Kept cumulative source-backed checkpoint validation, semantic prefill/idle watchdog and complete protected replay. Combined unlimited checkpoint prefill with transport-cap bypass and host cancellation; delta-context withhold is adopted for no-engine saved/wait turns.

**delegation_ceiling**: Upstream acting-person records authorize use of the initiating human connection across handed work, not elevated action permission. Combined with retained transient revocable source grants, origin restrictions and dispatched native ceiling; no permanent recipient elevation.

**isolated_review**: Retained isolated exact-action reviewer and Ask failure behavior. Applied upstream admin-only settings guard to local review in Simple and Advanced; member regression asserts hidden review controls, admin retains them.

**live_approval**: Upstream settings/member restrictions and pending question behavior coexist with local live rechecks and native dispatch ceilings. No proven equivalent to retire residual guards.

**model_agent_picker**: Explicit October 28 retirement remains. Upstream picker/UI adopted; no arrangement feature-only UI or tests restored.

**opencode_reviewer**: Retained separate tool-denied ACP review session and exact model/variant. New waits and saved-step bypasses do not replace review for model-requested actions.

**acp_quiet_timer**: Already reconciled with upstream #3358; no duplicate introduced.

**supporting_refactors**: Adopted upstream local-vm-settings, room-routing and live-call helper extractions, keeping local config/checkpoint fields at extracted locations. Six Korean translations with local English source changes fall back to English, preserving locale freshness guard.

**diagnostics**: Historical measurements remain dated evidence; stable smaller upstream catalogs further mitigate prompt churn but do not establish fresh local efficiency benefit. Fresh current-upstream comparison remains a future opportunity.

**maintenance_policy**: Retain compact selection, focused concrete-risk checks, pinned pnpm child wrapper, recovery bundle, development signing, disabled publishing/update feed and user-controlled installation.

**integration_test_alignment**: Native browser fixture adopted upstream Ask setup/cleanup. Preserved source/security assertions and added only focused transport/cancellation, admin-review visibility and stable-catalog regressions; no full suite.

Qualified build source `e8d69c52318a4273bbeb8e7b2d7e3800acc0ca89` passes 280 compact tests in 42.997 seconds; focused batches pass 369 changed transport/source-access cases, 44 cancellation/admin UI cases and 46 delta/VM continuation cases. Five runner guards, seven docs checks, type/lint/locales and 323 Electron syntax checks pass. Exact renderer/server/companion and 358 ASAR module comparisons, all 38 native slices, strict/deep host signing and packaged server/browser smoke pass. Full upstream suite is excluded under the compact policy. Receipt documentation after this source does not change the app.

## 2026-10-29 integration decisions

Upstream now reduces agents schemas and limits compatible requests to 128 tools. The local deferred catalog still adds value by keeping excess capabilities discoverable instead of trimming them. The merged host reserves one slot for `ask_user` and three discovery tools per remaining server, validates original schemas, and applies merged-action scopes to the actual inner arguments. Focused tests verify all Windows/built-in/custom capabilities remain reachable and denied create actions remain denied. Exact protocol history remains local. Upstream tool-search for Claude is adopted.

Upstream question/secret-card, fleet and snapshot-navigation extractions are adopted without retaining duplicate inline implementations. Source-bound delegation still receives origin/mode and remains unsaved/revocable; own-file read metadata reaches native approval cards. Upstream reply-wait settings coexist with actual serving capacity/manual override. The new wait dropdown uses shared Select with its handlers/options intact; the guard remains unchanged. Lossless checkpoints and isolated OpenCode review remain distinct. #3291 stays retired; no feature-only UI was restored. There is no new full-feature retirement today. Four neutral upstream EOF whitespace changes are recorded as supporting cleanup.

Qualified source `66cc115ef2e9054546f583ae9e2cb292f0d8b69a` passes 280 compact tests in 36.786 seconds, 112 catalog/scope tests, 46 changed-security/UI cases, 75 selected provider cases, and five runner guards. Type/lint/locales, 320 Electron syntax modules, exact package comparisons, 38 native slices, packaged smoke and strict/deep host signature pass. Full upstream suite was deliberately excluded by compact policy. The first compact failures were missing new fixture metadata, an upstream raw select, and old merged-tool names; focused fixes preserved guards and authorization assertions. Exact files, exclusions and outputs are in the dated task receipts.

## 2026-10-28 value review and integration decisions

Upstream's Simple/Advanced redesign, key setup and picker now address much of the original #3291 selection confusion. The user explicitly chose to retire that local feature. Its arrangement card, agent/direct grouping, billing hints, endpoint disclosure added solely for that card, opaque-provider styling, dedicated tests and guide are removed from the integration. Upstream's picker and its tests remain. The published PR/ref stays frozen. The removed styling and duplicate `settings-navigation.ts` extraction are not permission or context safeguards.

Upstream's compatible-model catalog already reads advertised capacity fields and can use LM Studio's native catalog; the local context layer still adds endpoint/model-specific manual overrides, administrative redaction and explicit fallback behavior. The native LM Studio catalog parser had already extracted active `context_length` but the direct compatible driver dropped that field when building options; this merge passes it through with a focused regression. The manual override still takes precedence. This is a concrete repair, not a new detector architecture.

For future simplification, #2991's automatic detector path is the strongest duplicate-code candidate while its manual override remains useful. #2995's app-level live-mode plumbing overlaps newer upstream behavior, but the dispatched native ceiling and busy-task Ask guard still need independent proof before any removal. #2990's deferred catalog may still reduce prompts, but its present-day value needs a fresh measurement on this upstream; retained protocol history has a separate purpose. #2992's cumulative checkpoint approach remains a deliberate, more stringent contract than upstream excerpt summaries, with maintenance cost and live-model quality uncertainty. #2993's temporary source-bound grant and #2994's isolated exact-action reviewer remain distinct policy choices rather than simple duplicates. These are recommendations to assess in a separate measured change; no speculative authority or checkpoint behavior was removed today. The ACP current-prompt timer was already retired in favor of upstream.

## 2026-10-27 integration assessment

The pinned upstream contains 329 commits beyond the October 26 integration and touched a broad set of app/server/UI files. The isolated merge had 22 conflicted files and 66 conflict blocks. Resolution adopted upstream extracted goal, settings, store and Cloud lending helpers and its live model/approval changes while preserving all unsuperseded local purposes. No complete local behavior was retired. In particular, upstream model capacity discovery did not replace the per-endpoint manual override; upstream Chief changes did not provide the local transient, revocable source-bound grant; and PR closure did not remove the picker ownership/billing value. The previously reconciled ACP prompt timer was not duplicated.

The approval seam uses the current saved mode on the running engine while retaining the dispatched native permission ceiling and source-bound authorization. A new regression covers a runtime switch while a turn is active. Merged source-extraction tests and UI guards remain intact. The compact 226-test purpose selection passed in 33.533 seconds. Focused runtime and UI/index tests found two empty-body aborted HTTP fixture exceptions and a corrupted conflict-resolution assertion; the fixture guards and original assertion were restored narrowly and targeted reruns passed. Typecheck, lint, locale and Electron syntax checks passed. The arm64 0.1.129 bundle built from `5c80ba8ba355c77ad492dfc7051a22d4f226a31d` passed exact source, ASAR and native architecture comparisons, packaged server/browser smoke and strict/deep host codesign. The sandbox trust service rejected Calculator as well, so the host result governs signature verification. See the JSON assessment for exact counts and exclusions. The separate JPEG workaround in older worktrees was not imported.

## Evidence and compatibility review

[local-change-assessment.json](local-change-assessment.json) records each area's actual code locations, representative regression tests, snapshot/history evidence, upstream overlaps and compatibility decisions. It maps **every current local difference path** to one or more intents, including shared files, diagnostics, incidental formatting, documentation and integration-only additions. Read the relevant code and history again when they change; a file mapping is not ownership of every line.

Current compatibility decisions:

- Preserve deferred discovery and original-schema validation alongside upstream result shaping/provider schema fitting. Fix replay after an announcement failure and pass executed original arguments to the Apps observer.
- Preserve per-endpoint/model serving capacity and concurrent settings protection. Redact the newly resolved URL/capacity map from member config GET responses and events, while preserving upstream per-person team profiles.
- Preserve cumulative requirements/corrections, provenance and lossless capacity failures. Move their redaction into upstream's extracted helper and retain checkpoint-owned deadlines. Engines without checkpoint generation receive bounded replay; checkpoint-capable engines keep complete protected content and fail closed if it cannot fit. Fake-CLI checkpoint captures use an independent file and drain complete frames before exit.
- Preserve source-bound transient Full/Auto delegation, revocation, consult ceilings and native dispatch ceilings alongside upstream carried-question/restart bookkeeping, team privacy/connection boundaries and the new dynamic `chiefLevel` owner/admin roles. The local delegation test confirms owner/admin Chief authority and rejects an ordinary member.
- Preserve isolated review with exact model/variant and supported effort, source authority and fresh single-use grants. Covered grants do not trigger a duplicate review/card but still pass the safety floor. Non-abort failures during floor checks fall back to Ask; prepared browser cleanup is aborted when a busy-review settings update is rejected. A manually approved native tool does not read unrelated connector checkpoint evidence. Generic unsupported effort remains fail closed.
- Preserve live app-owned approval changes. Recheck all affected task modes before and after awaiting interruption; an Auto profile cannot hide a busy Ask task from the unpaired-elevation guard.
- Keep the verification index linked to the historical token-efficiency captures. These are evidence/docs links; they do not claim fresh performance or billing results.
- Keep integration tests aligned with actual contracts: checkpoint-free OpenCode ACP sessions do not fabricate compaction; Chief authority stays transient while recipient settings remain Ask; Team Cloud fake CLI output uses an explicit fixture path because its spawned process HOME is per audience; decision-log tests settle a pending native card before the idle-only config patch.
- Use the existing shared Select in Approval Review settings. Restore source-extractor indentation and delimiter comments without relaxing source guards. The glass-surface assertion recognizes the composed opaque class expression while retaining safe-area, size, and inset checks.

- Keep the OpenCode reviewer. Use upstream ACP readers plus local exact review selection and Cursor capability metadata. Adopt the equivalent upstream ACP timer **once**; retain both regression scenarios and frozen recovery history.
- Keep folder-sync fixtures independent of the host disk. The disposable Cloud root and desktop fixture report synthetic capacity; production reserve guards and low-space tests remain intact.
- Prefer upstream's equivalent extracted helpers over duplicate inline implementations. Keep local config/frame/model metadata at their extracted homes, and keep source-size guards at their existing limits. Dated benchmark evidence is retained without new performance claims.

No local behavior was classified obsolete in this upgrade. Fully superseded means equivalent observable behavior was verified in upstream; it does not authorize deleting published branches or historical evidence. Published remote heads remain unchanged and no PR was merged. The explicitly authorized local follow-ups on #2990, #2994 and #3291 are recorded in the manifest; the candidate also carries integration-only test-alignment changes for #2992, #2993, Cloud ownership and decision-log setup.

## 2026-10-24 follow-up validation

The full configured Vitest run completed on candidate commit `af9a8919d5268be7f37a2f792e9b2b5f0ac754de` plus the separate uncommitted test-only change in `server/vps-computer.test.ts`. Vitest exited 0 after 4,924.32 seconds: 1,726 files passed, 49 skipped; 22,405 tests passed, 218 skipped, 3 todo. The Chrome/browser suites skipped under their existing prerequisite gates. The test overlay is deliberately not part of the integration commit pending independent review. Typecheck, lint and locale validation also passed; exact focused results and overlay provenance are in the manifest.

The arm64 package preparation completed with pnpm 10.33.0 into a new staging directory, preserving the earlier bundle. The packaged-server/browser smoke passed; the packaged server entry matches `dist-server/index.js` byte-for-byte. `codesign --verify --deep --strict` failed with an invalid-signature diagnostic, also observed on pre-existing local apps in this host environment. The executor could not verify trust. The user subsequently verified the exact staged bundle and Calculator successfully in normal Terminal on October 24; that evidence is in the task build receipt. Do not treat the executor failure as a demonstrated invalid bundle signature.

## Required review on every integration update

1. Read this inventory, its JSON assessment, the manifest and current guidance. Recheck maintained head, all worktrees, newer user-owned branches, installed/staged provenance and concurrent work.
2. Pin upstream once. For **every intent**, compare actual upstream code and release notes with the local implementation/history. Record one of **still valuable**, **fully superseded**, **partially superseded**, **obsolete** or **clashing**, plus concrete evidence and compatibility implications. Update the per-file mapping for new local differences, including additions without PRs.
3. A title, issue closure, version number, similar feature or passing unrelated test is not proof of equivalence. Check user-visible behavior, authorization/provenance, failure paths and model/provider differences. Retire only verified superseded behavior, preserve recovery history, and name the retirement explicitly. If ownership or safe conflict resolution is unclear, preserve work and stop for coordination.
4. Preserve a dated recovery ref and verified bundle. Merge pinned upstream into an isolated candidate of the one maintained integration; keep frozen PRs unchanged unless explicitly revived. Retain useful behavior and run the area's listed regressions plus affected combined workflows, types, lint, locales, source guards, Electron and package checks.
5. Document exclusions, skipped/fixture-only coverage and remaining clashes. Promote only if the original maintained head and concurrent work are unaffected. Verify exact artifact/source provenance before reporting staging ready. Building does not authorize installation, restart, publishing or paid inference.


## 2026-10-26 upstream intent assessment

**catalog_history**: Still valuable. Upstream ee18389e0 fits OpenCode tool-count/auth boundaries, while deferred catalogs and validated protocol retention serve separate prompt/history purposes. Preserve exact arguments and cache invalidation. Adapt upstream f9ee4edea size-refusal retry into the extracted completion helper; retain complete checkpoints and paired protocol messages while shrinking.

**context_capacity**: Still valuable. No equivalent per-connection actual serving-capacity override was introduced. Preserve admin-only resolved endpoint metadata; upstream helper-model configuration is carried through the extracted member/config frames.

**cumulative_checkpoints**: Still valuable. Upstream 58c8b6473 labels historical excerpt fallback honestly; it does not replace cumulative source-backed requirements. Keep our checkpoint-capable tool-free path and bounded unsupported-engine replay. Legacy excerpt labels remain. Combine checkpoint-owned deadlines with upstream 755042f3d running-tool silence; do not revive the discarded per-tool deadline caps.

**delegation_ceiling**: Partially overlaps upstream 8c88eed75/4986f27c2 nearest-Chief multi-hop traversal. Preserve that traversal and delegation activity notes while retaining transient source authority, consult/outside isolation, current revocation, and recorded ceilings. Do not adopt upstream apply() persistence onto recipient task settings. Adapt the new every-hop E2E saved-mode assertion to Ask while preserving actual provider Auto, ordinary-bot and room assertions.

**isolated_review**: Still valuable. New upstream decision/extraction helpers do not review an exact action with scoped user evidence. Preserve covered grants, safety-floor Ask fallback, cleanup cancellation and exact native reviewer selection. Keep upstream provider authentication/tool-limit improvements. Extract the common ACP background-session setup without weakening tool denial or model selection.

**live_approval**: Still valuable. Preserve immediate app-owned gates and native dispatch ceilings. Combine upstream phone grant source checks with all existing busy-task and after-interruption rechecks; phone authority must not arise from arbitrary session input.

**model_agent_picker**: Still valuable. Upstream custom ACP model/thinking discovery changes selection capabilities, not the explanation of runtime ownership, route or billing uncertainty. Keep local picker and opaque surfaces. PR 3291 being closed unmerged on October 25 does not change this local purpose. Preserve native custom ACP options and upstream mobile layout.

**opencode_reviewer**: Still valuable. Keep an isolated tool-denied OpenCode review session with exact model/variant, alongside upstream provider-key and mounted-tool-count boundaries.

**acp_quiet_timer**: Fully superseded already: core.ts retains Math.max(promptStartedAt, session.acp.lastInboundAt). Keep both regression scenarios; no duplicate timer implementation is reintroduced.

**supporting_refactors**: Partially superseded. Keep upstream extracted stop, outbound hold, model discovery and startup-read helpers. Retain local module boundaries carrying settings, checkpoint and permission metadata; reconcile new helper/device fields. Ratchet pins only fall as merged source shrinks; move ACP background setup out rather than raising its upstream ceiling.

**diagnostics**: Historical measurement evidence remains useful. Preserve dated recipes and caveats without making new performance or billing claims.

**maintenance_policy**: Retain one maintained integration, dated recovery ref and complete Git bundle; individual PR refs stay frozen. User moves output to Applications personally. Previous normal-Terminal signature verification passed despite isolated executor trust errors; do not alter trust settings or infer an OS cause.

## 2026-10-26 qualification and compact workflow

Source `3cddde0a09040a7252f343c7fd3b0cfdc8105dec` restores the required
cloud-secret first import and verifies exactly one accurate Chief activity note,
while keeping the recipient saved on Ask and an Ask Chief unable to elevate it.
The preceding exhaustive run at `39ca80311` finished: 1,772 files passed,
2 failed, 49 skipped; 22,939 tests passed, 2 failed, 218 skipped, 3 todo.
Those two failures were corrected; 15 targeted startup/delegation tests passed.
The full run was not repeated. Broker tests passed 92/92, Electron 1,108 passed
and 3 skipped, and type/lint/locales/Electron syntax and production package
checks passed. The unchanged upstream JPEG test ran with the explicitly recorded
uncommitted workaround; it is excluded from source commits and production code.

The new [compact maintenance selection](../scripts/testing/local-maintenance.json)
passed 226 directly relevant tests across 20 files in **40.432 seconds** (first measurement: 39.656 seconds), with
84 cases deliberately filtered out in the two named selections. Its five runner
guards also passed. It covers retained PR purposes, the integration-only OpenCode
reviewer, critical startup/authority invariants and representative isolated
workflows. This becomes the default, with concrete diff-driven extensions and
required static/build/artifact checks. The 105-minute exhaustive upstream matrix
is an escalation requiring a reason and duration plan, not a routine delivery
gate. See [maintenance guidance](local-integration.md) for historical timing
attribution, exact reusable command, coverage exclusions and warning budget.

No useful local feature was discarded. The ACP timer remains the single
upstream implementation; Cloud Team owner fixture edits are now byte-identical
upstream and their duplicate local form is retired. Nearest-Chief traversal and
activity notes are retained alongside transient authority. Module extractions
are reconciled, not duplicated, and size ceilings only decreased. PR #3291's
closure unmerged does not remove the local picker purpose.

## 2026-10-26 noon upstream update assessment

Pinned upstream `8b8d35608ffc4abf2e082ddfdbcc422987b5d1ab` advances main by 24 commits after `0d8eacc65cd3b783a0d28d019d39e6367780b911`; the published release still reports v0.1.127. The isolated source merge is `253e772293513d712bf08387cd916d1f5d6e5a9c` with no conflict. The 245 source differences against pinned upstream remain completely mapped in the JSON assessment. Frozen PR branches and the separate uncommitted JPEG test workaround are untouched. No useful local behavior was retired in this update.

- **Catalog/history, endpoint context, checkpoints:** still valuable. The new upstream broker body limit and sweep cursor, routine durability, and packaged native dependency changes do not provide the deferred chat catalog, per-endpoint capacity, or cumulative checkpoint contracts. Keep their policy/model invalidation, redaction, bounded unsupported-engine replay, and lossless protected checkpoints.
- **Delegation, isolated review, live approval, OpenCode reviewer:** still valuable, with upstream correctness fixes retained. The new HighLevel OAuth callback claim protects one remote flow; it does not replace source-bound authority, exact-action isolated review or app-owned approval gates. Preserve phone-source restrictions, existing grant checks and tool-denied review.
- **Model/agent picker:** still valuable even though PR #3291 closed unmerged. The new terminal permission hint and non-Mac menu status do not explain runtime ownership or billing uncertainty.
- **ACP timer:** fully superseded earlier; upstream still has one current-prompt/latest-inbound anchor. Do not add a duplicate.
- **Supporting refactors and integration fixture alignment:** partly superseded by earlier upstream extractions, otherwise retained. Only `electron/main.mjs` of the 43 new upstream paths overlaps mapped local differences; its Linux lending/menu changes merge cleanly with local behavior. New upstream routine, sentinel, TTS, skill-export, updater-consent, broker and control-plane fixes are carried intact, not overwritten.
- **Diagnostics and maintenance policy:** retain measurement caveats, one maintained integration, recovery evidence, frozen PR branches and compact purpose coverage. No source change to the test policy in this update.

Qualification of the merged source: compact maintenance selection 226/226 in 40.609 seconds; changed root tests 284/284; broker tests 99/99; control-plane callback tests 11/11; selected Electron tests 47/47. Root typecheck, lint, 13 locale catalogs, Electron syntax and broker/control-plane TypeScript checks pass. The Cloudflare focused test required the local worker's loopback permission; no paid or deployed service was used. The compact selection deliberately excludes 84 unrelated named cases and does not claim a full upstream-suite result. The arm64 app built from source `253e772` passed 219 UI, 1,068 server and 19 companion file comparisons, 285 Electron source-file comparisons, 38 native arm64 slice checks, host-permitted strict/deep signature verification and isolated packaged server/browser smoke. Build and delivery evidence live in the daily task receipt, not in the morning section above.

November 1 qualification completed on source `c4f21448db8b7acfd766f8ceeeaadaa059bd05f6`: compact 285 passed in 43.041 seconds (108 name-filter exclusions), changed-behavior batches 92 + 4 + 204 passed, desktop bridge 22 passed, runner guards 5 and documentation guards 7 passed. Types, lint, 16 locale catalogs and 342 Electron syntax modules passed. The development-signed 0.1.138 main build passed strict/deep host signature, source comparisons (242 UI / 1,246 server / 19 companion / 382 Electron modules), all 38 native Mach-O arm64 checks, and packaged-server/browser smoke. Source native/Speech assets remain hash-identical to the verified October 31 candidate. No full upstream suite was run; name-filter exclusions, live-provider and visual qualification limits remain explicit in the JSON receipt.

November 2 prebuild qualification: compact 285 passed in 46.327 seconds (108 explicit name-filter exclusions); focused protocol/catalog 312 passed in 61.75s, Responses/checkpoint 60 in 8.93s, authority/cache/MCP/settings 159 in 5.24s, desktop bridge 25, runner guards 5, and catalog/docs 10. Types, lint, locales (16 / 7,413 English strings) and 343 Electron syntax modules passed. Earlier failed/interrupted diagnostic logs are preserved in the dated task receipt. No full upstream suite or separate JPEG workaround was included.

November 2 artifact qualification: committed source `6f18ec0a12ef2faa0f639ebbdafbd439136a1373` passed the compact selection again (285 tests / 40.815s, no tracked overlay), strict/deep host codesign and exact source comparisons (275 UI / 1,278 server / 19 companion / 383 Electron modules), with all 38 native Mach-O files including arm64. Native staging is hash-identical to the verified prior candidate and current preparation pins passed. This is a development-signed 0.1.139 main build, with publishing/update feeds disabled, not a claim of published release 0.1.139. Two upstream test-file trailing blank lines were removed only for the Git whitespace guard; no assertion changed there. The dated external receipt records packaged smoke, source/final documentation heads, recoverability and delivery.

November 3 prebuild validation: compact 288 passed in 40.160 seconds (119 name-filter exclusions); affected concurrency/authority/browser/provider 215, thread-limit settings 5, protocol/provenance/restart 122, MCP/Select/phone 43, app-inheritance 17, outside-origin Full workflow 1, Boat human-control workflow 1, desktop bridge 25, runner guards 5 and documentation guards 7 passed. Types/lint/locales (16 / 7,441 English strings) and 343 Electron syntax modules passed. Exact commands, exclusions, missing-path resolution and earlier failures are in the dated task validation receipt; no full suite was run. The delta-context batch took 250.40 seconds, longer than estimated, and was not rerun.

November 3 artifact source is `b3ebd14dfc5cbfe1db80566c4c589acc0a795e78`. Compact qualification repeated on the clean committed source: 288 passed / 44.219s, with 119 name-filter exclusions. Build preparation/packaging passed; all 38 native Mach-O files include arm64, 277 UI / 1,286 server / 20 companion / 383 Electron modules match the packaged artifact, and exact strict/deep codesign passed in permitted host execution (Apple Calculator control also passed). Same version number 0.1.139 denotes a newer pinned-main build. Source and final documentation heads, packaged smoke and delivery are recorded separately. Only trailing whitespace was removed in the two named upstream tests; assertions remain unchanged there.


## November 8 qualification and delivery

Pinned main `6bb2f019b724eddf2fc31d42c3b7c0c66b1fcb1e` (0.1.149) is integrated in application source `f597d62e82a62621a541fbb621c13ae75ffd6fcb`. The clean-source compact command passed **305 tests / 24 files in 44.190 seconds**, with 142 explicit name-filter exclusions, zero selected skips and zero failures. Concrete changed-boundary selections added 785 passing executions (overlap is possible): config/title/retry/MCP 417; Codex/ACP background identity 65; queue/sharing/member privacy 120; selected Claude no-resend/API-key review 4; affected settings/native-architecture UI 71; context/size/checkpoint 83; desktop lending/runner guards 25. This is not an exhaustive upstream-suite result or live-model quality benchmark.

Four context-replay failures were reproduced and repaired without weakening their assertions: an upstream HTTP400 context classification needed an explicit marker to reach canonical prefix recovery before generic size retry. Canonical current notes, parked input and completed tools remain protected; a positive `error.type` case was added. Final typecheck, lint, all 16 locale catalogs (9,862 English strings), 402 Electron syntax modules and whitespace checks passed. Initial stale translations and erasable-TypeScript syntax errors are preserved with their final successful reruns in the external receipt.

The 0.1.149 development build completed with pinned pnpm10.33.0 throughout the child command chain. The newly fetched official Cua0.41.3 archive matched its pinned SHA256 and staged both Mac slices; arm64 CLI version passed, while x64 was inspected rather than executed on this arm64 host. Unchanged assets were reused only after preparation-source and hash checks. Packaged source comparison passed for 278 UI / 1,426 server / 34 companion / 465 Electron-or-locale files; all 38 native Mach-O files include arm64. Strict/deep host signature, disposable packaged-server and browser smokes passed.

Delivery completed at `2026-11-08T13:29:02.867905+00:00`: all 2,494 files and links/modes matched, and strict host signature passed again at the usual `release/mac-arm64/OpenMausBot.app`. Output had been absent, so no prior build needed replacing. Installed 0.1.146 and all original worktrees, frozen refs and separate JPEG workarounds remain preserved. Later evidence-only commits change no application code; exact receipts live in `/Users/cedar/Documents/Codex/2026-10-23/task/daily-check-20261108`.


## November 9 qualification and verified delivery

Local main is maintained; the retired integration and frozen PR refs remain history. Application source `f9368d96a9e14276ee6291b3c9333586b84804d3` contains upstream `6c7bcb02ea766429091f94b8e1e11b7b3b8675af` (0.1.150) and preserves the completed routine-model choices from user commit9ea20b826. App-source compact qualification passed309 tests /86.671s alongside compilation. The only later test-selection commit `58af39a705394c321380d8c729ee24040855581f` adds two cheap routine-model permission/Undo cases and purpose mapping: the final compact selection passed **311 tests /26 explicit files in47.338s**,230 name-filter exclusions, zero selected skips/failures. Application code is identical; no rebuild is needed for test-selection or evidence-only updates. The runner's required name patterns and minimum counts fail closed.

Focused checks passed748 executions, with possible overlap: merge/config/watchdog/routine/catalog/model421; settings/member privacy58; selected OpenCode classifier22; ACP startup23; model/MCP/runtime gates162; watchdog rerun27; desktop/runner35. Typecheck, lint,16 locale catalogs /9948 English strings and405 Electron syntax modules passed. The initial new-test driver-kind mismatch and missing parkedStallMs fixture field were corrected without weakening assertions. Catalog goldens use the combined wire definitions and upstream byte budgets unchanged. Five upstream extra EOF blank lines were removed only for Git whitespace validation. Exact commands/results and exclusions are in the external qualification receipt. No full suite or live paid-model qualification ran.

All924 reused native files match the verified prior preparation inputs/pins; Cua stays0.41.3. The changed Swift speech helper was compiled anew. The development build completed at13:17:43UTC with pinned pnpm10.33.0 throughout, publishing/update feeds disabled. Exact source comparison passed278 UI /1446 server /34 companion /468 Electron-or-locale files and all38 native Mach-O files include arm64. Strict/deep host signature, packaged-server and disposable browser smokes passed.

Delivery completed at `2026-11-09T13:19:40.358623+00:00`: all2514 files and all symlinks/modes matched, strict host signature passed again, and public AppKit checks found no running output app. The destination had been absent, so no previous output was replaced. Installed0.1.149 and original worktrees/overlays/refs were preserved. Recovery is `codex/recovery-20261109` plus the verified bundle in `/Users/cedar/Documents/Codex/2026-10-23/task/daily-check-20261109`.

**Issue3598 remains held locally.** Upstream's RPC-code/refusal classifier and observed-inactivity checks mitigate the reported connection error but cannot prove no earlier model/agent-loop work. The production OpenCode adapter does not register the post-dispatch replay hook. Classifier/generic recovery coverage remains, with a separate registration regression; trusted provider lifecycle/no-start evidence is a proposed improvement, not an implemented or live-tested capability.

The initial 309-case compact run (13:13:47–13:15:13 UTC, 86.671s) overlapped the 13:13:41–13:17:43 compilation/package window. The final 311-case selection after packaging took 47.338s; every group was faster (local contracts 57.642→30.346s). This is consistent with concurrent build load; no CPU profile proves the exact cause. The final run qualified two newly included routine-model cases, not timing alone.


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


## November 13 integration decisions

**catalog_history**: Retain 32-tool/8KB per-server deferral, full reachability, strict original schema/argument validation, exact scope identities and bounded wire history. Adopt upstream browser-read guidance only when removing a string URL makes the original browser schema valid; preserve deferred directory/observer checks. Regenerate combined catalog goldens under unchanged upstream budgets after post_to_thread, same_conversation and webhook field filters. Extract unchanged routine model fields to keep the catalog below the source-size limit.

**context_capacity**: Retain actual served capacity precedence, endpoint/model manual overrides and member metadata redaction. Upstream key filtering for Fish/Azure and expanded phone/live config do not replace compatible context controls. Config ownership/member fixtures remain selected.

**cumulative_checkpoints**: Retain validated cumulative/idle checkpoints, fresh-start ancestry, canonical context-refusal recovery and helper-owned prefill/idle deadlines. Adopt watchdog command CPU tracking with Map-based running tools while preserving checkpointOwnsDeadline exemption; add a combined no-sampling/deadline regression. Adopt Claude resume/refusal cleanup and per-path CLI version probing without restoring native unvalidated summary generation.

**delegation_ceiling**: Retain transient unsaved source grants, recorded/native ceilings, Custom/outside/consult isolation, lending bounds and Stop revocation. Upstream self-inheritance guard overlaps local c91d7b64c; retain the equivalent current local guard and returning-notice regressions rather than restoring upstream persistent patchTask approvalMode writes. Adopt every-department Chief reach and future department grants independently of approval level. post_to_thread is information-only notify work, cannot answer cards or inherit work authority. Adopt stopCause propagation so system cuts are not remembered as person Stops.

**isolated_review**: Retain native-first exact isolated review, normalized one-use grants, fresh source/settings/evidence identity, safety floors and Ask fallback. AI review settings remain admin-only, searchable and available in both modes after Data/Overview settings reorganization. New thread posts, live calls and trigger fields do not create reviewer authority.

**live_approval**: Retain app-owned next-tool mode rechecks and dispatched native ceilings. Preserve Full/exact-review saved-Ask inner-send bypass, scopes and source revocation. Adopt upstream shared computer sign-in/hold changes and room order frames without persisting recipient authority.

**model_agent_picker**: Local ownership/billing arrangement remains retired under the October28 user decision. Adopt upstream picker and settings changes, keeping independent context and approval controls.

**opencode_reviewer**: Retain separate tool-denied ACP review, exact requested model/variant and acknowledgment. Adopt subscription-specific Go model limit scope; it does not supersede the isolated reviewer or grant tools.

**acp_quiet_timer**: Retain upstream single current-prompt timer, local30-minute quiet-status default and explicit overrides. Watchdog CPU sampling reuses process telemetry independently of ACP prompt silence and checkpoint helper deadlines.

**supporting_refactors**: Keep extracted config/frame/instance/completion boundaries and unchanged source-size limits. Carry fishKeyFromLiveKey plus usbPhoneTakeover/cloudComputerAutoReplace through existing config types instead of reintroducing upstream inline AppConfig. Adopt shared-vm-control extraction and sign-in helpers. Extract only unchanged routine schema fields; do not raise a guard.

**diagnostics**: Preserve dated catalog/history/token measurements as historical evidence. No fresh live-model cache, latency, cost or semantic-quality claim. Current checks qualify synthetic isolated behavior and artifact provenance only.

**maintenance_policy**: Merge pinned upstream into a clean main-based candidate after full verified recovery bundle. Only guarded fast-forward main after verification. Preserve all original refs/worktrees/edits and installed app. No new completed feature branch omitted: returning-notice and routine selections are in baseline; obsolete routine snapshot, frozen PRs, recovery and retired integration refs remain deliberately excluded. Use pinned pnpm10.33.0, current builder base with fixed development identity and disabled feed/publishing. Hash-check unchanged native preparation assets; lockfile changes add Fish/TypeScript7; rebuild current outputs and speech.

**integration_test_alignment**: Preserve upstream assertions and local behavior boundaries. Combine new browser-read validation cases with stricter local Moonshot/deferral checks, and retain both routine model tests and new same_conversation trigger coverage. Use TypeScript6 API alias with upstream TypeScript7 compiler. Qualify new thread posting, department reach, shared computer holds, cloud recovery, phone Data and Fish transport using disposable fake providers; no live accounts or devices.

**routine_model_selection**: Retain per-routine override/follow-default, permission rechecks, stable snapshots and Undo. Combine same_conversation for app/webhook triggers and payload filters without exposing schedule-only model fields on those kinds. Both existing model-selection cases and new upstream trigger cases remain.

**startup_recovery_hold**: Keep production OpenCode promptUnreachedModel registration absent. Go subscription limit facts are independent. Refusal classifications and absent observed activity still cannot prove that no earlier agent/model work began; keep existing registration/classifier coverage.


## November 13 qualification and delivery

Application source `8ec61c2db0cfc300cc02324e75fa3de3296a0e32` includes merge `d9a09912efdfc708e88e7a9926f0404d673ff2aa` from original main `e39985f1cc0636a30f2a0681196f0bcfe088e865` and upstream `d76d0248fe83b8a85033800ccdae4876bfae1578` (0.1.155). All 15 local intent areas and 287 local difference paths are assessed. Transient revocable grants/native ceilings, Full/exact-review send bypass, served context overrides, validated checkpoints, routine models and the OpenCode post-dispatch replay hold remain. No supported behavior is retired. Upstream thread posts, Chief department reach, shared computer holds, cloud recovery, phone Data/USB takeover, Fish live calls and TypeScript 7 are adopted.

Final-source compact qualification passes **317 selected tests in 43.792 seconds**, with zero selected skips/failures and 249 name-filter exclusions. Focused reports resolve to **2435 distinct named Vitest cases**, with possible compact overlap; affected Electron Node tests add 132 passes and no skips, and five runner guards pass. One Windows-only permission-pipe case is skipped on macOS. Types/lint, 16 locale catalogs/10692 English strings, 432 Electron syntax modules and all production builds pass.

Initial failures are retained in the run receipts. The combined tool catalog exceeded its unchanged source-size guard by two lines; its routine model schema was extracted unchanged. Upstream plain-instruction wording was reconciled in production instead of weakening the new assertion; all 74 catalog/app-trigger cases pass under unchanged budgets. The final signed package was rebuilt from the corrected application source. No exhaustive suite, live-provider or real-device qualification is claimed.

Native preparation inputs/pins and builder match the prior qualified source; 924 reused files/links hash-match. The lockfile adds Fish and TypeScript 7 dependencies; current preparation and speech compilation run again. Exact 281 UI/1591 server/34 companion sets and 492 packaged Electron/locale sources match; all 38 Mach-O binaries include arm64. Strict host signature and disposable packaged-server/browser smokes pass. Main promotion/delivery require baseline/ref/worktree/installed-app and running-output rechecks; the dated final receipt records completion.

Frozen/retired and historical branches remain preserved; newer returning-notice and routine-model fixes are already in the baseline, and the obsolete routine snapshot is deliberately excluded. No origin fetch, push, publication, migration application, installation or restart occurs. Evidence and recovery: `/Users/cedar/Documents/Software_Projects/OpenMausBot/.omb-scratch/daily-check-20261113`.

Delivery completed at `2026-11-13T13:16:25.015826+00:00` at `release/mac-arm64/OpenMausBot.app`: all 2668 files plus symlinks and modes match the qualified artifact, with another strict host signature verification. Both public AppKit checks found no running output bundle; the destination was absent. Source main was promoted only after checking the original baseline and preservation. Installed app/data are untouched. All 96 original worktree registrations (91 existing directories), 232 original branch refs other than the intended main advancement and every captured edit/installed hash are preserved. The run's generated dependency cache was moved into its ignored staging directory. The final receipt records the later documentation-only head.


## November 14 integration decisions

**catalog_history**: Retain byte/count deferral, full reachability, strict schemas, observer/scope checks and exact wire history. Adopt app_settings and archive attachments, regenerate combined catalog snapshots under unchanged budgets.

**context_capacity**: Retain current supported behavior. Manual served capacity/endpoint overrides remain independent of browser proxy and model styling.

**cumulative_checkpoints**: Retain protected cumulative/idle requirements, fresh-start ancestry and helper deadlines. Adopt pre-output stream truncation retry in the extracted completion helper; seen tool calls and streamed text still prohibit replay. Move CheckpointRequirement into portable phone protocol with wire types.

**delegation_ceiling**: Retain current supported behavior. Transient grants, native ceilings, Stop/revocation and outside isolation remain independent of upstream fork/read state and pointed room replies.

**isolated_review**: Retain current supported behavior. Exact one-use normalized review, safety floors and Ask fallback remain; app_settings uses explicit writable registry with owner-only/secret guards.

**live_approval**: Retain current supported behavior. App gate rechecks, dispatched native ceilings and Full/exact-review inner send bypass remain. Adopt upstream trust-answer extraction without persistent delegated authority.

**model_agent_picker**: Retain current supported behavior. Retired ownership/billing picker remains retired; adopt upstream model color styling.

**opencode_reviewer**: Retain tool-denied exact ACP reviewer while adopting catalog-generation guarded price lookup and price-aware fallback. Production promptUnreachedModel remains unregistered; pricing evidence cannot establish no prior agent work.

**acp_quiet_timer**: Retain current supported behavior. Keep 30-minute prompt silence default and overrides; adopt Cursor missing-session recognition and custom ACP steering independently.

**supporting_refactors**: Adopt portable phone protocol, task provenance/title and message-history extractions. Move local wire/approval/routine/checkpoint extensions into their new owners, retain local extracted config/instance helpers. Merge new appWindow session field and app-settings route-backed bot patch handler.

**diagnostics**: Retain current supported behavior. Prior token/catalog measurements are historical; no live-provider performance claim.

**maintenance_policy**: Isolated merge from clean main after verified full recovery bundle. No new intended feature branch is missing; returning-notice and routine model fixes already present, frozen/history/recovery/obsolete branches excluded. Reuse 924 hash-matched native inputs with unchanged preparation pins; current production builds, fixed identity, disabled feed and publication. Guard main baseline before promotion.

**integration_test_alignment**: Compact retained-purpose checks plus 92 affected files including isolated app-settings/fork/room-pointed and approval/delegation/routine workflows; typecheck includes portable protocol. Preserve all assertions and budget guards. Restricted uptime failure requires host fixture execution.

**routine_model_selection**: Keep override/follow-default, permission rechecks, stable snapshots and Undo. Move RoutineRequest model fields with upstream portable protocol extraction.

**startup_recovery_hold**: Keep production OpenCode promptUnreachedModel absent despite incoming price/catalog support refactor. Existing startup-policy tests enforce the hold.


## November 15 integration decisions

**catalog_history**: Retain byte/count MCP deferral, strict original schemas and scope/observer identities, capability reachability and exact bounded wire history. Adopt upstream Claude native ToolSearch/defer marks and smaller tool descriptions: these complement rather than replace direct-model deferral. Keep routine model fields and schedule-only filtering; regenerate merged goldens under unchanged 2% budgets.

**context_capacity**: Retain actual served capacity, endpoint/model manual override precedence and admin-only metadata. Upstream provider sign-in/unhide changes do not replace serving limits. Carry optional engine-update command into extracted InstanceInfo.

**cumulative_checkpoints**: Retain complete validated cumulative checkpoints, exact requirements/corrections, fresh-start ancestry and checkpoint-owned prefill/idle deadlines. Upstream repeated escaping fix only affects its deterministic excerpt fallback, which local checkpoints replace; do not restore that fallback or its incompatible string-return tests. Keep checkpoint ownership ahead of the new exited-engine deadline.

**delegation_ceiling**: Keep transient source-derived grants, native dispatched ceilings, outside isolation, Stop and revocation. Adopt upstream stable bearer identity across changing turn depth/handoff/skill flags: per-turn capability records, not bearer identity, still govern those values.

**isolated_review**: Retain exact normalized one-use tool-free review, safety floors, current source/settings checks and Ask fallback. New tool-group off switches further restrict eligible tools; they never grant action authority.

**live_approval**: Keep live gates, native dispatch ceilings and Full/exact-review inner-send bypass. Adopt shared browser-profile validation/settlement and typed route responses while retaining all Auto-elevation and revocation tests.

**model_agent_picker**: Keep the explicitly retired ownership/billing picker retired. Adopt upstream provider sign-out, API-key account and hidden-provider interfaces.

**opencode_reviewer**: Retain the exact tool-denied OpenCode review session and shared ACP background helper. Carry new read-only launch roots through that extracted helper, with a real fake-engine propagation regression. New ACP browser-auth/client-path support is adopted separately.

**acp_quiet_timer**: Keep upstream current-prompt ACP timer, local 30-minute prompt-idle default and explicit overrides. Preserve completed user change07d7c9c966 making the server turn-inactivity default30minutes through DEFAULT_LIMITS; retain independent tool deadlines and adopt the two-minute confirmed engine-exit limit/reason. Missing engine pid is not confirmed exit.

**supporting_refactors**: Adopt portable response, phone job/push/credential/live-call schemas and shared exports; retain local checkpoint/approval/routine extensions and extracted config/instance modules. Carry phonePush feature into extracted AppConfig. Merge direct-model handoff task/update slicing with canonical context recovery and preserve steered-state replay protection.

**diagnostics**: Keep synthetic catalog/history evidence as historical measurements; no new live-provider speed, cache or cost claim.

**maintenance_policy**: Only upstream/main fetched. Preserve history with isolated merge and verified recovery bundle. New automation-instruction branch is already represented in main and upstream; timeout edits match their completed owning chat exactly and are committed locally. Preserve both unrelated images. Retain local browser-driver Ubuntu24.04 pin; upstream independently supersedes the Vitest pin only. Frozen/history/recovery/obsolete branches deliberately excluded. Native preparation/pins/lockfile/builder unchanged; hash-check reused assets, rebuild speech, disable feed/publication and guard main before promotion.

**integration_test_alignment**: Use compact retained-purpose checks plus directly changed server/shared/companion/protocol tests, affected renderer/desktop checks and isolated workflows. Preserve assertions and budgets. Restricted uv_uptime failures require host reruns; record original failures. Deterministic excerpt tests are incompatible with the retained validated-checkpoint API and are deliberately not imported.

**routine_model_selection**: Keep model overrides, follow-default, confirmation-time permissions, stable snapshots and Undo alongside upstream automation instruction guards and limit-reset schedule fixes. Retain model-specific fields and tests during trigger schema shortening.

**startup_recovery_hold**: Keep production OpenCode promptUnreachedModel registration absent; startup policy tests retain the trusted-no-prior-work boundary. New provider/login support provides no equivalent proof.

**automation_instruction_integrity**: Completed local main commits774308ebc0/b8a357e359 protect full instruction reads, reject redacted bot replacements, and recheck inside serialized updates. Actual upstream app-triggers.ts and automation-instructions.ts now match exactly, so adopt upstream ownership without dropping the guard; retain concurrency/manual-edit regression coverage.


The new upstream server-line audit found 15 retained English display lines and two obsolete pending entries. Approval reasons/captions, delegation notes and routine-model labels now use server language packs; English wording and authority decisions are unchanged. 19 templates include German translations. The two stale audit entries are removed, with no new exceptions or weaker assertions. All 175 focused cases and the isolated review workflow pass; other languages use the existing English fallback.


## November 16 integration decisions

**catalog_history**: Retain per-server 32-tool/8KB discovery, complete reachability, original schemas/arguments/scope identities, indexed cleanup and exact wire history. Adopt asynchronous host-computer startup, cached catalogs, readiness notices, original-call waiting, host file tools and redacted protocol refusals. Refit the same mounted clients including a pending computer without restarting or losing runtime tools. Carry request thread identity and provider-specific reasoning-off bodies into the extracted completion helper. Shorten automation guidance and regenerate combined goldens under unchanged upstream 2% budgets; model fields remain complete.

**context_capacity**: Keep actual serving windows, endpoint/model manual override precedence and admin-only metadata. Upstream compatible-server reasoning switches and local model fixes do not replace these controls; carry thread-specific request parameters into the extracted helper.

**cumulative_checkpoints**: Keep complete validated checkpoints, exact user requirements/corrections, Start-fresh ancestry and semantic prefill/idle deadlines. Preserve checkpoint ownership ahead of ordinary watchdog and CPU sampling. Adopt server-error crash-guard termination and roster/session reuse without restoring the unvalidated excerpt fallback.

**delegation_ceiling**: Keep transient unsaved grants, outside isolation, native ceilings, source revocation and subtree Stop. New linked-place host wrapper initially dropped origin/mode and downgraded authorized Chief work to Ask; forward both fields for local requests. Added a direct wrapper regression, and existing real multi-hop/room workflows pass. Far-bot levels remain bounded by upstream local-recipient rules; switch remains off until configured.

**isolated_review**: Retain native-first exact normalized one-use tool-free review, current settings/source checks, safety floor and Ask fallback. New connector-file staging shows paths on cards, uploads only after final authority checks and does not widen review grants. Full and exact-review sends still bypass the inner saved-Ask card. Generated settings-place map now includes the retained approval-review page.

**live_approval**: Keep live dispatch gates, native dispatched ceilings, busy Auto guard and revocation. Adopt upstream atomic Always-allow persistence: save before resuming, reject failed saves, remove revoked grants from live turn bots. Preserve the Auto elevation gate when combining grant removal with bot patches.

**model_agent_picker**: Local ownership/billing picker remains explicitly retired. Adopt normal upstream provider-sign-in, reasoning, sidebar and engine controls. Do not restore old grouping, billing cards or opaque provider styling.

**opencode_reviewer**: Retain a separate tool-denied ACP reviewer and exact acknowledged model/variant through the extracted background helper. Adopt capability snapshots, queued side jobs and bounded confirmed engine-tree shutdown without restoring duplicate one-shot code.

**acp_quiet_timer**: Keep 30-minute current-prompt ACP idle and shared server turn-inactivity defaults, explicit overrides and Stop. Adopt upstream usage-limit error extraction and crash/restart diagnostics; checkpoint deadlines remain independent. No production post-dispatch OpenCode retry is added.

**supporting_refactors**: Keep extracted typed config, instance, checkpoint, completion and routine snapshot owners and unchanged size guards. Carry usageCaps, automated message marker, roster identity, AI-test/update/authentication metadata and sameConversation snapshot/Undo into those owners. Adopt unreadable-config save refusal and backup-before-save. Restore cloud-secret bootstrap as the first import. Upstream renamed its process-probe helper but left two Windows call sites using the missing name; use commandOutput consistently, verified by the unchanged lease regressions. Upstream one-time durable grant recovery replaces the repeated local thread-grant copying loop, preventing revoked grants from reappearing.

**diagnostics**: Retain historical synthetic token/cache evidence with its original dates. No live-provider latency, quality, cost or cache claim is made.

**maintenance_policy**: Fetch only upstream/main, preserve merge history and original branch/worktree/image/installed-app state. Verified full recovery bundle and isolated candidate; new feature refs are already represented or historical/frozen/obsolete and deliberately excluded. Native preparation sources, pins, lockfile and builder unchanged; hash-verify reused inputs and rebuild production/speech. Pinned pnpm10.33.0, existing local signer, update feed/publication/notarization disabled. No origin access, push, migrations, install or restart.

**integration_test_alignment**: Compact retained-purpose gates plus 40 selected runtime files, 73 directly changed renderer/shared/companion/desktop Vitest files, changed Electron Node tests, focused startup/catalog/permission checks and real isolated workflows. This is diff-specific coverage, not a new exhaustive recurring gate. Keep assertions and budgets; record sandbox uptime failures separately from permitted-host reruns. New settings map generated from real retained UI; production wrapper corrected rather than weakening Chief assertions. Upstream remembered-read integration assumes Auto opens a card, but local exact review correctly consumes that card. Exercise its unchanged persistence/tool-scope/revocation assertions on Ask, with the independent Auto-review workflow retained. New VM own-file guidance is exercised through retained discovery rather than requiring direct agent tool advertisement; actual mkdir refusal and switch guidance assertions remain. Merge locale source hashes per language/key so upstream translation receipts and local review translations both remain valid.

**routine_model_selection**: Keep per-routine model overrides, follow-default, confirmation-time permissions, stable snapshots and Undo. Adopt upstream same-conversation scheduling and longer internal timeout range; carry sameConversation through extracted snapshot/restore alongside modelSelection. Automation integrity remains upstream-owned.

**startup_recovery_hold**: Keep production OpenCode promptUnreachedModel registration absent. Error strings and no observed activity are not trusted proof no earlier work began. Upstream resource-limit refusal now avoids trying a backup model when the server lacks processes; ordinary pre-dispatch recovery remains.

**automation_instruction_integrity**: Upstream full instruction reads and refusal of redacted bot replacements remain, including serialized races. Local routine model extensions do not bypass instruction guards. Keep the two fast compact redaction checks and affected routine coverage.


## November 17 integration decisions

**catalog_history**: Retain per-server count/8KB discovery, full reachability, original schemas/arguments/scopes, MCP App observers and exact bounded wire history. Adopt upstream asynchronous configured-server startup and between-round join/refit. Rebuild from the same mounted clients, retain stable direct/directory names by client across joins, recheck original schemas and scopes. Late catalog change before a reused first request rebuilds canonical messages; any joined/refitted turn cannot seed a stale prefix. Local per-server discovery replaces upstream shared-directory naming in equivalent collision/refit fixtures. Combined catalog goldens regenerated under unchanged 2% budgets.

**context_capacity**: Retain actual served capacity, endpoint/model manual overrides and member redaction. Adopt engine-reported Claude context breakdown, discard counts after conversation changes, and Advanced room token totals; none replaces serving-window controls. ProviderAdapter contextBreakdown contract remains alongside local checkpoint contracts.

**cumulative_checkpoints**: Retain complete validated cumulative checkpoints, requirements/corrections and canonical protected replay, checkpoint-owned prefill/idle deadlines and native-setting compatibility. Upstream memory rules/notes split and shorter prompt sections do not supersede this contract. Adopt upstream excerpt docs only where compatible; isolated compaction workflows qualify the retained implementation.

**delegation_ceiling**: Retain transient unsaved source-derived grants, live revocation, native ceilings, outside lineage and subtree Stop. Adopt parallel room jobs on by default and multiple final-marked turns. Every-hop fixture now expects the second room job in its own thread while preserving both CLI and browser-origin authority checks. Linked-place wrapper still forwards origin/mode. No persistent recipient Auto setting is adopted.

**isolated_review**: Retain native-first tool-free isolated review, exact normalized one-use grants, current settings/source/evidence and safety-floor checks. Full and exact-review inner send bypass remains separate from app/tool/account access ceilings. Adopt per-account connector scopes, evaluated before dispatch and rechecked after awaits; no review grant widens an account scope.

**live_approval**: Retain app-owned dispatch-time level changes, busy Auto guards, native dispatched ceilings and scope revocation. Restore approval choices in the Simple composer plus menu, using the shared nested menu when choices are present. Adopt upstream live tool-selection/MCP changes and account-scope widening checks. The existing fixture now excludes always-on title helper calls from its held operational response; real permission assertions remain.

**model_agent_picker**: Local ownership/billing picker remains retired. Adopt upstream context display, sidebar/composer/media and normal provider controls without restoring arrangement/grouping/billing surfaces.

**opencode_reviewer**: Retain separate tool-denied ACP reviewer and exact acknowledged model/variant through extracted background session code. Add upstream team-box audience fingerprint to the ACP process reuse contract without removing local reviewer ownership.

**acp_quiet_timer**: Retain local 30-minute current-prompt ACP idle and shared turn inactivity defaults, explicit overrides and Stop. Adopt upstream usage-limit wait/no-backup behavior. No duplicate timeout or production post-dispatch OpenCode retry added.

**supporting_refactors**: Adopt upstream JsonRegistry persistence seam, preserving owner-only files, rollback, batched durability and local task-wire export. Adopt shorter prompts, audience-sensitive engine reuse, team file/Vault providers, per-person names and template sharing. Keep typed extracted config/instance/frame/completion owners and unchanged size guards; obsolete thread-title feature property is removed consistently. Windows lease uses new tasklist PID matching and retained commandOutput fix. Native after-pack warmup absorbs assessment delay without loosening its version check.

**diagnostics**: Historical synthetic token/cache captures remain dated evidence. No live-provider quality, cache, latency, billing, device or service claim.

**maintenance_policy**: Fetch only upstream/main and merge into isolated candidate after full verified recovery bundle. All original refs/worktrees/unrelated images and installed-app hashes guarded; new refs since prior baseline are completed maintenance/recovery only, not omitted features. Frozen/retired/obsolete branches excluded. Native preparation pins/lockfile unchanged; 924 inputs hash-verified. Adopt after-pack same-host cloudflared warmup. Pinned pnpm10.33.0, existing local signing identity, disabled update feed/publishing/notarization. No origin access, push, deployed/user migration, install or restart.

**integration_test_alignment**: Run compact manifest plus concrete MCP/history/permission/registry tests, team files/Vault/isolation, Claude audience/context, room scheduling, compaction/routine workflows, 79 changed renderer/shared files and affected desktop Node checks. Record initial sandbox uptime failures and host reruns separately. Align shared-directory fixture names/order with retained per-server discovery while retaining original execution/identity assertions. No exhaustive recurring suite added. Restore actual Simple permission access instead of relaxing its regression.

**routine_model_selection**: Retain per-routine model override/follow-default, stable request snapshots, permission confirmation and Undo. Adopt run-notification routing and prompt-shortening changes, parallel room tasks and always-on thread titles without deleting local model selection.

**startup_recovery_hold**: Production OpenCode registration remains without promptUnreachedModel: no trusted no-start receipt attests absence of earlier work. Audience-key process invalidation does not create replay permission. Generic classifier/recovery tests and local registration hold remain.

**automation_instruction_integrity**: Upstream complete instruction reads, redacted-edit refusal and serialized race protection remain fully adopted; local model-selection extensions do not bypass them. Upstream shorter prompts do not replace or weaken validation.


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
