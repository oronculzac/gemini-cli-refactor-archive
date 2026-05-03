# External Agent Acceptance

Use this checklist before accepting work from a separate agent or session.

## Required Evidence

- `git status --short --branch` after the claimed slice is complete
- exact focused test command and result
- exact targeted eslint command and result
- touched package build, and root build when the slice warrants it
- `npm run autoresearch:eval:circular` result with the number of new circular
  import cycles beyond the frozen baseline, or a concrete skipped rationale
- helper-name circular evidence for each new helper/source file:
  - either `rg "<helper-name>" .artifacts/autoresearch/circular.json` returned
    no matches after a current circular run
  - or a live madge helper check reported `matchingCycles: []`
- when no new helper/source file is added, say that explicitly as
  `helper-name circular evidence skipped: no new helper/source file was added`
- for circular-debt slices on existing files, include the exact target-cycle
  live madge result with `matchingCycles: []`; prose such as "confirmed the
  cycle is gone" is not enough
- `npm run docs:current-slice -- --check --handoff <active-handoff>`
- `npm run docs:close-slice -- --json --dirty --handoff <active-handoff>`
- `npm run docs:pre-commit-slice -- --staged --handoff <active-handoff>`

## Reject If

- claimed files are outside `docs/process/ACTIVE_SLICE_SCOPE.json`
- the report uses prose such as "build passed" without the exact command
- `.codex`, `.artifacts/autoresearch/**`, protected surfaces, or unrelated
  package seams are mixed into a product/process commit
- new empty marker files are present without explicit ownership
- circular evidence confuses total cycles with new cycles beyond baseline
- helper extraction claims omit per-helper zero-match evidence for any new
  helper/source file
- an unrelated skipped test or flaky test note is used as a skipped rationale
  for missing circular evidence
- generated docs are stale or point to a different active handoff

## Acceptance Rule

If any item is missing, treat the report as a handoff, not a finished slice.
Verify locally, update the active handoff with exact evidence, and let
`docs:pre-commit-slice` decide whether the staged slice is acceptable.
