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
- writable scope used in practice: runtime-hub-adjacent invalid-params result
  hook seam in
  [packages/core/src/tools/tools.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/tools.ts)
  and
  [packages/core/src/tools/ask-user.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/tools/ask-user.ts)
- hypothesis: invalid-parameter result shaping can move behind a protected
  `DeclarativeTool` hook so `AskUserTool` customizes only the validation-result
  surface while the shared `validateBuildAndExecute(...)` flow stays centralized
  and import-neutral

## Next Step

- stop here unless you are ready to open another core-owned contract seam
- if continuing immediately, reassess the next lane from
  [runtime-hub-map.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/refactor/runtime-hub-map.md),
  with another import-neutral `DeclarativeTool` or `BaseDeclarativeTool`
  ownership cleanup preferred over `memoryTool`, `modifiable-tool`, `isTool`,
  `ExecuteOptions`, or `BaseToolInvocation` retries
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
