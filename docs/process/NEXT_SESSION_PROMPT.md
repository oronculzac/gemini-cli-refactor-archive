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
- writable scope used in practice: core-owned background execution contract seam
  in
  [packages/core/src/protocol/background-execution-data.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/protocol/background-execution-data.ts)
- hypothesis: core can re-export `BackgroundExecutionData` and
  `isBackgroundExecutionData` from `@google/gemini-cli-protocol`, so shell and
  `tools.ts` consumers keep the same surface while the duplicate contract and
  guard implementation disappear

## Next Step

- stop here unless you are ready to open another core-owned contract seam
- if continuing immediately, inspect
  [packages/core/src/protocol/tool-confirmation-payload.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/protocol/tool-confirmation-payload.ts)
  as the next likely keepable seam; it is type-only and already prepared in the
  worktree, but keep it as its own commit with focused confirmation-flow
  validation
- only attempt
  [packages/core/src/protocol/schema-utils.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/protocol/schema-utils.ts)
  after the payload seam lands; treat it as the highest-risk of the three and
  repeat the runtime-hub map plus fast build/circular sequence first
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
