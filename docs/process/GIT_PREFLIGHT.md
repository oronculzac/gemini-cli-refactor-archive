# Git Preflight

- refreshed at: `2026-05-15T06:17:13.139Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md)

## Working Tree

Exact working tree output is intentionally omitted from generated docs; run
`git status --short --branch` locally before editing or committing.

## Continue Safely

- keep one writable scope at a time
- this file intentionally omits exact dirty paths; use live
  `git status --short --branch` before editing or committing
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- when bootstrapping a dirty worktree, run
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md --scope packages/core/src/agents/agent-scheduler.ts --scope packages/core/src/scheduler/confirmation.test.ts --scope packages/core/src/scheduler/confirmation.ts --scope packages/core/src/scheduler/scheduler.test.ts --scope packages/core/src/scheduler/scheduler.ts --scope packages/core/src/scheduler/scheduler_parallel.test.ts --scope packages/core/src/scheduler/tool-modifier.ts --scope packages/core/src/tools/modifiable-tool.test.ts --scope packages/core/src/tools/modifiable-tool.ts`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`
