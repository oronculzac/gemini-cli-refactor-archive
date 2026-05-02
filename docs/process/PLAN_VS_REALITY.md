# Plan Vs Reality

## Intended Workflow

The process templates describe an ideal bounded-refactor loop:

1. define one small hypothesis
2. keep one narrow writable scope
3. run the required validation for that lane
4. refresh the handoff and bootstrap docs
5. keep only slices that pass the required gates

## Live Branch Reality

- [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md) and
  [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md) are the
  policy source of truth when older templates drift.
- `results.tsv`, `harness/**`, `baseline/**`, `scripts/autoresearch/**`, and
  `docs/refactor/**` are protected in this workflow. Do not edit them just
  because a checklist mentions them.
- `harness/run-config.json` is authoritative when its `currentPackage` matches
  the active slice lane. If the branch is currently working in a different
  package, do not mutate the harness to fit the slice.
- When the harness does not match the active lane, the validation floor is:
  - touched package build
  - touched package tests
  - root build when the slice warrants it
  - smoke, policy, trust, and circular checks only when the slice actually
    affects those concerns
- Any skipped validation must be recorded in the active handoff with a concrete
  rationale.
- `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and `GIT_PREFLIGHT.md` are
  generated resume aids. Refresh them with
  `npm run docs:current-slice -- --handoff <path>` after updating the active
  handoff.
- `docs:start-slice` is now a guarded bootstrap step. When the worktree is
  dirty, run it with one or more `--scope <relative-path>` arguments and let it
  fail if unrelated dirty files would force a package switch on top of an
  unfinished slice. The declared scopes are recorded in
  `docs/process/ACTIVE_SLICE_SCOPE.json`.
- `docs:pre-commit-slice` is the final process guard. It checks the active
  handoff, verifies the generated resume docs are current, and blocks commits
  whose staged change set spans multiple primary seam groups. For package
  slices, it also blocks product files outside
  `docs/process/ACTIVE_SLICE_SCOPE.json` and checks that the handoff validation
  section names the focused test, touched package build, targeted eslint,
  circular advisory with new-cycle metrics, and helper-name zero-match evidence,
  or records a skipped rationale for any item that does not apply. On
  `codex/refactor/*` branches the `pre-commit` hook runs it automatically.
- Separate-agent reports are not accepted on prose alone. Use
  [EXTERNAL_AGENT_ACCEPTANCE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/EXTERNAL_AGENT_ACCEPTANCE.md)
  and require exact commands, exact results, matching declared scope, clean
  closeout, and staged precommit evidence.
- The draft autoresearch lane under `drafts/autoresearch/**` is advisory
  decision support for structural slices. Use it when a seam changes deep
  imports, public exports, layer boundaries, or runtime/import-graph shape. Do
  not treat it as a universal merge gate for unrelated test-only cleanup.
- `.artifacts/autoresearch/**` are generated sidecars. If they change during a
  non-tooling slice, mention them in the handoff and commit them separately or
  leave them dirty; do not blend them into the main package-slice success claim.
- `architecture-score.json` is only trustworthy as advisory trend data when it
  reports `baselineStale: false`. If it is stale, the score delta must not be
  used as improvement/regression evidence.

## Practical Guidance

- prefer the latest session handoff over stale generated snapshots
- do not start a new seam on top of an unrelated dirty diff
- when a slice is structural, run `node drafts/autoresearch/run-architecture.js`
  and record the result as advisory evidence in the handoff
- keep runtime-hub work on the stricter path described in
  [runtime-hub-map.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/refactor/runtime-hub-map.md)
- if the process docs and the protected-surface rules disagree, the
  protected-surface rules win
