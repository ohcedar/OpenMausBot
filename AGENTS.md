# OpenMausBot agent notes

Before claiming a server or conversation change works, follow
[`docs/verification/README.md`](docs/verification/README.md). Always launch an
isolated fixture; never verify mutations against the user's live app or data.

UI changes follow [`DESIGN.md`](DESIGN.md).

## Comments

Write a comment only for what the code cannot say:

- a license or attribution notice;
- a fact forced by something outside this code (a vendor, CLI, OS, browser,
  Electron or protocol behavior), with its version when it has one;
- the doc comment of a public contract: the wire types in `shared/`, the
  driver interface, the preload bridge, `config.json` fields people edit;
- a link to an upstream issue;
- a security invariant or a known open risk.

Do not narrate what the next line does, restate a name, record history ("used
to", "no longer", PR or issue numbers, plan or slice names: git has it), point
at other files, draw banners or leave commented-out code. When our own code
needs a paragraph to explain a surprise, change the code instead: a better
name, a type, an extracted function, one shared helper. A rule ("never X",
"must match Y") belongs in a type, a test or a lint rule. Never suppress a lint
rule that guards correctness; fix the code.

More specific `AGENTS.md` files override this note within their directories.

## Local Mac builds

Use `release/mac-arm64/OpenMausBot.app` as the fixed local build location.
Replace that output on subsequent builds; do not create versioned archive
folders. Use `.omb-scratch/local-mac-build/electron-builder.yml` for this Mac's
consistent certificate identity and disabled upstream update feed. Check that
the output app is not running before replacing it; ask the user to quit it if
needed, and never stop their app yourself.

## Main-first maintenance

`main` is the maintained development and local-build branch: it contains the
latest upstream code together with all supported local changes. Develop local
changes on `main`, or integrate verified feature branches into it, and commit
completed work in logical chunks. The retired `codex/local-integration-20261019`
branch is preserved history and must not receive new maintenance. The
individual upstream PR branches are frozen; do not routinely rebase, synchronize,
or update their descriptions. Their recorded commits and preservation refs are
listed in `docs/local-integration-manifest.json`.

For an upstream update, use `node scripts/daily-maintenance.mjs` and the
executable workflow in `docs/local-integration.md`. Acquire its shared Git
owner lock and create its non-overwriting dated recovery branch and verified
bundle before integration. Use its guarded `integrate` operation in the isolated
candidate, then its guarded `promote` operation after qualification. Never break
a stale owner lock automatically or substitute an ad hoc promotion script.
Preserve local history and prior conflict resolutions; do not routinely rebase
or reconstruct them. Resolve conflicts and compatibility fixes in the candidate,
then run relevant regression tests, isolated workflow fixtures, type checks and
builds on the combined result without refreshing every individual PR.

Routine validation uses the compact local-purpose manifest and runner in
`docs/local-integration.md`, plus concrete diff-driven checks and static/build/
artifact gates. An exhaustive upstream run is not an automatic delivery gate.
Explain its reason and duration plan before escalating; never rerun it
automatically after a focused failure.

Before a local build, check the manifest and any new local feature branches for
omitted intended fixes. Record deliberate exclusions. Historical, recovery and
frozen branches are preserved evidence, not a list of branches to merge blindly.

Revive an individual PR only when the user asks. Start its submission branch
from freshly fetched `upstream/main`, extract the intended feature from its
preserved snapshot or current `main`, and verify it independently. Keep
unrelated local features out; leave the other frozen PRs alone.

Do not delete preserved branches, push, submit, close or comment on PRs without
the user's explicit authorization. See `docs/local-integration.md` for the
maintenance and recovery procedure.

## Local intent review on every upstream update

Before merging upstream, read `docs/local-change-inventory.md` and
`docs/local-change-assessment.json`. Assess every retained behavior against
actual upstream code: still valuable, fully/partially superseded, obsolete or
clashing. Record evidence, compatibility implications, tests and deliberate
retirements. Include integration-only additions and all local difference paths;
never silently discard useful behavior or revive frozen PRs. Keep this inventory
current for the next maintainer.
