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

## Practical Guidance

- prefer the latest session handoff over stale generated snapshots
- do not start a new seam on top of an unrelated dirty diff
- keep runtime-hub work on the stricter path described in
  [runtime-hub-map.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/refactor/runtime-hub-map.md)
- if the process docs and the protected-surface rules disagree, the
  protected-surface rules win
