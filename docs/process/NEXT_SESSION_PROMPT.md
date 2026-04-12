# Next Session Prompt

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: narrow CLI ask-user contract seam in
  [packages/cli/src/ui/components/AskUserDialog.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/components/AskUserDialog.tsx),
  [packages/cli/src/ui/components/AskUserDialog.test.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/components/AskUserDialog.test.tsx),
  [packages/cli/src/ui/components/BubblingRegression.test.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/components/BubblingRegression.test.tsx),
  and
  [packages/cli/src/ui/contexts/AskUserActionsContext.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/contexts/AskUserActionsContext.tsx)
- hypothesis: the CLI ask-user dialog and context can import the protocol-owned
  `Question` and `QuestionType` contracts directly from
  `@google/gemini-cli-protocol` instead of via `@google/gemini-cli-core`,
  reducing core-owned contract coupling in the ask-user surface without changing
  behavior

## Next Step

- continue with the remaining tiny `QuestionType` seam in
  [packages/cli/src/ui/components/ExitPlanModeDialog.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/components/ExitPlanModeDialog.tsx)
  and
  [packages/cli/examples/ask-user-dialog-demo.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/examples/ask-user-dialog-demo.tsx)
  before taking on the larger remaining `Kind` or `ApprovalMode` clusters
- if continuing immediately, declare a new narrow scope around
  [packages/cli/src/ui/components/ExitPlanModeDialog.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/components/ExitPlanModeDialog.tsx)
  and
  [packages/cli/examples/ask-user-dialog-demo.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/examples/ask-user-dialog-demo.tsx)
  to move the remaining `QuestionType` imports to `@google/gemini-cli-protocol`
- keep `.artifacts/autoresearch/**` as advisory sidecars and do not mix them
  into the package seam commit
- refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the resume docs after future handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
