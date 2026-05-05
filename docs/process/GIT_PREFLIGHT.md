# Git Preflight

- refreshed at: `2026-05-05T03:13:57.617Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md)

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
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md --scope packages/core/src/config/config.ts --scope packages/core/src/tools/edit.test.ts --scope packages/core/src/tools/edit.ts --scope packages/core/src/tools/glob.test.ts --scope packages/core/src/tools/glob.ts --scope packages/core/src/tools/grep.test.ts --scope packages/core/src/tools/grep.ts --scope packages/core/src/tools/ls.test.ts --scope packages/core/src/tools/ls.ts --scope packages/core/src/tools/read-file.test.ts --scope packages/core/src/tools/read-file.ts --scope packages/core/src/tools/ripGrep.test.ts --scope packages/core/src/tools/ripGrep.ts --scope packages/core/src/tools/tool-config.ts --scope packages/core/src/tools/write-file.test.ts --scope packages/core/src/tools/write-file.ts`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-04_TOOL_CONFIG_EXTRACTION.md`
