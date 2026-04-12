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
- current HEAD: `edb899866ddd0d2af1b2910121030771767bc560`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: narrow process-workflow closeout lane in
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js),
  [close-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/close-slice.js),
  [closeout-assist.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/closeout-assist.js),
  [pre-commit-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit-slice.js),
  [pre-commit.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/pre-commit.js),
  [package.json](/home/tehbobas/Documents/dev/Codex/gem-cli/package.json), and
  supporting docs under
  [docs/process](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process)
- hypothesis: the session bootstrap and closeout workflow can enforce declared
  writable scope, suggest commit splits, and guard staged slice shape without
  changing shipped CLI runtime behavior, while default handoff discovery skips
  the template file and resolves the real active handoff instead

## Next Step

- commit the remaining process-workflow files as their own seam, then refresh
  the handoff/docs again for the still-dirty `packages/a2a-server/**` cleanup
  before taking that package-local commit
- do not start `packages/vscode-ide-companion/**` until the current dirty tree
  is resolved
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
