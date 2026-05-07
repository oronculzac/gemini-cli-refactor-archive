# Session Bootstrap Prompt

Use this at the start of a new session when you want the agent to follow the
repo's bounded-refactor workflow consistently.

```text
You are continuing bounded refactor work in this repo. Follow the repo process strictly.

Start by reading:
- AGENTS.md
- program.md
- docs/process/SESSION_BOOTSTRAP_PROMPT.md
- docs/process/PLAN_VS_REALITY.md
- docs/process/CURRENT_SLICE.md
- docs/process/GIT_PREFLIGHT.md
- the active handoff referenced by CURRENT_SLICE.md

Then do this in order:
1. Check git status.
2. Run:
   npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>
   If the worktree is dirty, declare the real continuing writable scope. Do not bypass this. If it fails because files are dirty outside scope, do not switch packages on top of them.
3. Continue only the current slice or the recorded next step from the active handoff.
4. Keep one small hypothesis and one narrow writable scope.
5. Prefer:
   - file-local test helpers first
   - supported public exports second
   - shared abstractions only if clearly justified
6. Do not edit protected surfaces:
   - program.md
   - results.tsv
   - baseline/**
   - harness/**
   - scripts/autoresearch/**
   - docs/refactor/**
7. Validation floor:
   - touched package tests
   - touched package build
   - root build when warranted
   - if the slice changes cross-package imports, public exports, deep imports, layer boundaries, or runtime structure, also run:
     node drafts/autoresearch/run-architecture.js
   - treat draft architecture checks as advisory unless the slice is explicitly about that tooling
8. If draft architecture checks ran:
   - record the result in the handoff as advisory structural evidence
   - do not claim architecture-score improvement as slice success if the score baseline is stale
   - if `.artifacts/autoresearch/**` changed, keep that as a sidecar or separate tooling seam unless the slice explicitly owns draft tooling or baseline refresh
9. Before stopping:
   - update the active handoff
   - run:
     npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md
   - if a separate agent performed the slice, check
     docs/process/EXTERNAL_AGENT_ACCEPTANCE.md before accepting its report as
     complete
   - summarize what changed, what passed, what remains dirty, and the exact next seam
10. Do not start a new package seam on top of unrelated dirty work. Commit or stop instead.

When reranking circular-import candidates, use the live helper:

    npm run docs:rerank-circular -- --top 25

Use `.artifacts/autoresearch/circular.json` only when its `generatedAt` and
summary match the current `npm run autoresearch:eval:circular` run; otherwise it
is stale advisory data, not a candidate source.

Current operating principles:
- preserve shipped behavior
- prefer extraction over deletion
- keep slices reviewable
- avoid widening into auth, policy, sandbox, trust, MCP, or runtime-hub work unless the slice explicitly targets that area
- when in doubt, choose the smaller seam
```

## What The `docs:*` Scripts Handle

- `npm run docs:start-slice`: bootstraps a session and now enforces declared
  `--scope` paths, records them in `docs/process/ACTIVE_SLICE_SCOPE.json`, and
  enforces them on dirty worktrees.
- `npm run docs:current-slice`: regenerates `CURRENT_SLICE.md`,
  `NEXT_SESSION_PROMPT.md`, and `GIT_PREFLIGHT.md` from the active handoff.
- `npm run docs:close-slice`: refreshes the generated bootstrap docs and then
  automatically runs `docs:closeout-assist`; it still does not create commits or
  change git state.
- `npm run docs:closeout-assist`: inspects the dirty tree and active handoff,
  groups likely seams, and prints suggested closeout options without taking git
  actions.
- `npm run docs:pre-commit-slice`: checks the active handoff shape, verifies the
  generated bootstrap docs are current, and fails if the staged change set spans
  multiple primary seam groups. For package/product slices, it also rejects
  product files outside `docs/process/ACTIVE_SLICE_SCOPE.json` and requires the
  handoff validation section to record focused test, touched package build,
  targeted eslint, circular advisory with new-cycle metrics, and helper-name
  zero-match evidence, or an explicit skipped rationale for any item that does
  not apply. On `codex/refactor/*` branches, the repo's `pre-commit` hook runs
  this automatically unless `SKIP_SLICE_PRECOMMIT=1` is set.

## What The `docs:*` Scripts Do Not Handle

- They do not update the handoff content for you.
- They do not decide whether a slice is complete.
- They do not commit, branch, stash, or push.
- They do not clean unrelated diffs.

## Assisted Closeout

At the end of a seam, slice, or session:

1. Update the active handoff with:
   - current slice
   - what changed
   - validation
   - outcome
   - open issues
   - next step For product/package slices, include concrete command evidence or
     skipped rationale for focused test, touched package build, targeted eslint,
     circular advisory, and helper-name grep.
2. Run:
   - `npm run docs:current-slice -- --handoff <path>`
3. Run:
   - `npm run docs:close-slice -- --handoff <path>`
4. Review the suggested groups and options.
5. Before committing, run:
   - `npm run docs:pre-commit-slice -- --handoff <path>`
   - do this before each commit you intend to make from a staged group, even
     though the `pre-commit` hook will also enforce it on `codex/refactor/*`
     branches
6. Then either:
   - choose a suggested commit split and apply it manually, or
   - stop with a clean handoff explaining the still-dirty worktree

Git decisions remain manual by choice, but the analysis and suggested split do
not have to be.

## Draft Autoresearch Use

Use the draft architecture lane when the slice is structural, not for every
test-only cleanup.

- Run `node drafts/autoresearch/run-architecture.js` when a slice touches:
  - deep imports
  - cross-package public-export swaps
  - layer boundaries
  - runtime-owned seams
  - import-graph pressure around shared hubs
- Do not edit `scripts/autoresearch/**`; that surface is protected.
- Treat `.artifacts/autoresearch/**` as generated advisory output.
- If `.artifacts/autoresearch/**` changes because you ran the draft checks:
  - mention it in the handoff
  - do not use it as the main acceptance reason for an unrelated package slice
  - commit it separately or leave it dirty unless the slice explicitly owns that
    draft tooling/baseline work
- Watch the draft scorecard state:
  - `baselineStale: false` means the score comparison is usable as advisory
    trend data
  - `baselineStale: true` means the score delta is not trustworthy enough to
    cite as improvement/regression evidence; mention that explicitly if the
    draft reports are discussed in closeout or handoff notes
