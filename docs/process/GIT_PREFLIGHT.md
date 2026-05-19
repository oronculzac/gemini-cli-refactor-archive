# Git Preflight

- refreshed at: `2026-05-19T05:12:52.686Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md)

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
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_AGENT_CONTEXT_BOUNDARY_AUDIT.md --scope docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md --scope packages/cli/src/ui/commands/bugCommand.test.ts --scope packages/cli/src/ui/commands/bugCommand.ts --scope packages/cli/src/ui/commands/chatCommand.test.ts --scope packages/cli/src/ui/commands/chatCommand.ts --scope packages/cli/src/ui/commands/clearCommand.test.ts --scope packages/cli/src/ui/commands/clearCommand.ts --scope packages/cli/src/ui/commands/compressCommand.test.ts --scope packages/cli/src/ui/commands/compressCommand.ts --scope packages/cli/src/ui/commands/copyCommand.test.ts --scope packages/cli/src/ui/commands/copyCommand.ts --scope packages/cli/src/ui/commands/getCommandSessionClient.ts --scope packages/cli/src/ui/commands/restoreCommand.test.ts --scope packages/cli/src/ui/commands/restoreCommand.ts --scope packages/cli/src/ui/commands/rewindCommand.test.tsx --scope packages/cli/src/ui/commands/rewindCommand.tsx --scope packages/cli/src/ui/commands/types.ts`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
