# OpenMausBot agent notes

Before claiming a server or conversation change works, follow
[`docs/verification/README.md`](docs/verification/README.md). Always launch an
isolated fixture; never verify mutations against the user's live app or data.

## Comments

Write a comment only for what the code cannot say:

- a license or attribution notice;
- a fact forced by something outside this code (a vendor, CLI, OS, browser,
  Electron or protocol behaviour), with its version when it has one;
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

## Upstream PR branches and local integration

Start work intended for an upstream PR on its own feature branch, based directly
on a freshly fetched `upstream/main`. Use a separate worktree when the local
integration branch is in use. Implement, commit, build, and run relevant checks
on that feature branch. Do not develop a PR candidate on the integration branch
and split it out afterward.

Each proposed PR must work without the other proposed PRs. Do not chain feature
branches or include another PR's feature commits. If several PRs need the same
neutral helper, include it in each standalone branch and reconcile it once in
the integration branch. No PR may require another proposed PR or the
integration branch.

Use a separate integration branch only to combine verified feature commits for
local builds. Cherry-pick or merge the independent branches into it; keep fixes
needed only for their combined state as separate integration commits. Verify the
combined result as well as each standalone branch. If feature work was started
on the integration branch, transplant it to a fresh upstream-based feature
branch, verify it there, then replace the integration copy with that candidate.

After an upstream update, refresh each independent branch, check whether
upstream has replaced its behavior, then reconstruct the local integration
branch. Keep PR descriptions, evidence, and the submission manifest matched to
the exact verified feature heads and upstream base. Do not push or submit
without the user's explicit authorization.
