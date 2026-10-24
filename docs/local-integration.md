# Local integration maintenance

The working branch is `codex/local-integration-20261019`. It owns the combined
local features and their ongoing fixes. The separate upstream PR branches are
frozen, so routine maintenance does not require seven parallel implementations
or seven independent refreshes.

## Updating upstream

Check that the worktree is clean, or commit completed local changes first.
Fetch `upstream/main`, merge it into integration, and resolve conflicts while
preserving the supported local behavior. Run the affected regression tests,
isolated workflow fixtures, server and renderer type checks, lint, locale checks
and production builds. Commit compatibility fixes on integration. Preserve
history; do not routinely rebase or reconstruct this branch.

Before packaging, check `local-integration-manifest.json` and any newer feature
branches for intended changes that have not reached integration. Recovery and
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
