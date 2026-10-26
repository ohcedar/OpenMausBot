# Local change intent and upgrade inventory

The intent below is extracted from the preserved snapshot diffs/history and current implementation, not PR titles. This is the behavior to assess on every upstream update; published snapshots are evidence, not a routine merge queue. Refresh existing PR branches only on explicit user direction. Exact snapshot/ref identities remain in [the manifest](local-integration-manifest.json).

## Purpose and current disposition

Assessment date: **2026-10-26**. Pinned upstream is `0d8eacc65cd3b783a0d28d019d39e6367780b911` (0.1.127). The isolated integration source `3cddde0a09040a7252f343c7fd3b0cfdc8105dec` is qualified with focused, compact, static, Electron and package checks. The exhaustive run completed with two failures, both corrected and verified by targeted follow-ups; it is not reported as an exhaustive pass on the final source. Frozen PR branches are unchanged. The separate JPEG test workaround remains uncommitted. Today's arm64 artifact passed strict/deep signature, exact source comparisons and packaged-server/browser smoke; previous executor-only trust failures did not recur. Promotion and delivery completion are recorded in the task receipts after preservation checks.

| Branch / area | Purpose and behavior to preserve | Current disposition |
| --- | --- | --- |
| [#2990](https://github.com/milind-soni/OpenMausBot/pull/2990) · `codex/refresh-20261016-pr-01` | Keep large MCP/agent tool catalogs out of every prompt while preserving exact, validated tool-call/result history for compatible cache reuse. Discovery must expose only selected tools and validate original schemas; history must be invalidated when policy/catalog/model context changes. | still valuable |
| [#2991](https://github.com/milind-soni/OpenMausBot/pull/2991) · `codex/refresh-20261016-pr-02` | Use the context capacity actually served for each endpoint/model, with explicit overrides and settings feedback, without autoloading a model or losing concurrent settings edits. Keep resolved connection ownership consistent and keep new resolved metadata admin-only. | still valuable |
| [#2992](https://github.com/milind-soni/OpenMausBot/pull/2992) · `codex/refresh-20261016-pr-03` | Compact long conversations into cumulative validated checkpoints while retaining exact user requirements, corrections and provenance. Use provider/model capacity and real helper deadlines; bound replay for engines without checkpoint generation, while preserving complete protected checkpoints or reporting capacity exhaustion. | still valuable |
| [#2993](https://github.com/milind-soni/OpenMausBot/pull/2993) · `codex/refresh-20261016-pr-04` | Let app-owned Full access and authorized Chief/delegation work proceed within the proven source grant, without repeatedly asking for the same authority. Grants are transient, scoped to the turn/lineage, revalidated before dispatch and revocable; consults cannot silently acquire a work grant. | partially superseded upstream |
| [#2994](https://github.com/milind-soni/OpenMausBot/pull/2994) · `codex/refresh-20261016-pr-05` | Use a provider native reviewer or an isolated registered reviewer for app approvals, selecting the exact requested/session model and supported effort/variant. Review cannot execute tools or create authority: covered grants skip duplicate review but still meet the safety floor; unexpected review/safety failures fall back to Ask; stale prepared cleanup is aborted. Settings use the shared `Select` control while preserving IDs and label associations. | still valuable |
| [#2995](https://github.com/milind-soni/OpenMausBot/pull/2995) · `codex/refresh-20261016-pr-06` | Apply app-owned approval-mode changes before the next tool, including all selected threads, without retroactively changing an open card or running action. Native engines keep their dispatched ceiling until the next turn; retain Custom/provider restrictions and immediate revocation. | still valuable |
| [#3291](https://github.com/milind-soni/OpenMausBot/pull/3291) · `codex/model-agent-picker-20261021` | Explain who owns the agent loop: agent apps versus direct model endpoints, with consistent setup, selection and billing hints. Claude Code using an API key remains an agent app; local endpoints must not imply API billing. Keep Model providers surfaces opaque across Simple/Advanced entry routes. | still valuable |
| `codex/approval-review-opencode` | Make the conversation-model approval setting work for OpenCode through a separate tool-denied ACP review session, selecting the exact model and variant rather than falling back merely because the driver lacks a reviewer. | still valuable |
| `codex/acp-quiet-timer` | Never count idle time between ACP prompts as silence on a new request; start from the later of current prompt start and latest inbound event. | fully superseded upstream |
| `supporting_refactors` | Keep code within repository size limits and preserve typed/public exports, member-config frames, original tool validation, redaction and queue semantics while splitting large modules. These are supporting structure, not independent product features. | partially superseded upstream |
| `diagnostics` | Keep reproducible synthetic token/catalog/history measurements and historical captures for evaluating the efficiency purpose without asserting unverified real-world cache or cost improvements. | still valuable as evidence |
| `maintenance_policy` | Maintain one local integration branch, freeze published PR snapshots, preserve recovery/source/build provenance and stage signed arm64 builds at the fixed location with publishing/upstream update feed disabled; leave installed/running apps unchanged. | still valuable |
| `integration_test_alignment` | Keep fixtures faithful to checkpoint capability, transient grants, explicit card settlement and isolated ownership. Retire duplicate fixture edits when upstream is equivalent. | partially superseded upstream |

## Evidence and compatibility review

[local-change-assessment.json](local-change-assessment.json) records each area's actual code locations, representative regression tests, snapshot/history evidence, upstream overlaps and compatibility decisions. It maps **every current local difference path** to one or more intents, including shared files, diagnostics, incidental formatting, documentation and integration-only additions. Read the relevant code and history again when they change; a file mapping is not ownership of every line.

Current compatibility decisions:

- Preserve deferred discovery and original-schema validation alongside upstream result shaping/provider schema fitting. Fix replay after an announcement failure and pass executed original arguments to the Apps observer.
- Preserve per-endpoint/model serving capacity and concurrent settings protection. Redact the newly resolved URL/capacity map from member config GET responses and events, while preserving upstream per-person team profiles.
- Preserve cumulative requirements/corrections, provenance and lossless capacity failures. Move their redaction into upstream's extracted helper and retain checkpoint-owned deadlines. Engines without checkpoint generation receive bounded replay; checkpoint-capable engines keep complete protected content and fail closed if it cannot fit. Fake-CLI checkpoint captures use an independent file and drain complete frames before exit.
- Preserve source-bound transient Full/Auto delegation, revocation, consult ceilings and native dispatch ceilings alongside upstream carried-question/restart bookkeeping, team privacy/connection boundaries and the new dynamic `chiefLevel` owner/admin roles. The local delegation test confirms owner/admin Chief authority and rejects an ordinary member.
- Preserve isolated review with exact model/variant and supported effort, source authority and fresh single-use grants. Covered grants do not trigger a duplicate review/card but still pass the safety floor. Non-abort failures during floor checks fall back to Ask; prepared browser cleanup is aborted when a busy-review settings update is rejected. A manually approved native tool does not read unrelated connector checkpoint evidence. Generic unsupported effort remains fail closed.
- Preserve live app-owned approval changes. Recheck all affected task modes before and after awaiting interruption; an Auto profile cannot hide a busy Ask task from the unpaired-elevation guard.
- Keep the verification index linked to the historical token-efficiency captures and model-arrangement guide. These are evidence/docs links; they do not claim fresh performance or billing results.
- Keep integration tests aligned with actual contracts: checkpoint-free OpenCode ACP sessions do not fabricate compaction; Chief authority stays transient while recipient settings remain Ask; Team Cloud fake CLI output uses an explicit fixture path because its spawned process HOME is per audience; decision-log tests settle a pending native card before the idle-only config patch.
- Use the existing shared Select in Approval Review settings. Restore source-extractor indentation and delimiter comments without relaxing source guards. The glass-surface assertion recognizes the composed opaque class expression while retaining safe-area, size, and inset checks.

- Preserve agent/model ownership, billing/setup explanation and opaque Model providers surfaces as upstream adds DeepSeek/Cursor variants and settings fields.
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
