# Git Preflight

- refreshed at: `2026-05-10T08:15:25.362Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md)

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
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md --scope packages/core/src/agents/local-executor.test.ts --scope packages/core/src/agents/local-executor.ts --scope packages/core/src/context/chatCompressionService.test.ts --scope packages/core/src/context/chatCompressionService.ts --scope packages/core/src/core/client.test.ts --scope packages/core/src/core/client.ts --scope packages/core/src/core/turn.ts`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-10_CHAT_COMPRESSION_GEMINI_CHAT.md`
