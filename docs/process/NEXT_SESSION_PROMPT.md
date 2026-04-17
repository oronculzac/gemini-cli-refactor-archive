# Next Session Prompt

Use this file and the active handoff as the source of truth for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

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
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: `packages/core/src/scheduler/types.ts` with
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: checkpoint the kept scheduler-types ApprovalMode owner swap and
  leave the next scheduler-policy owner follow-on recorded

## Next Step

- keep the mocked-telemetry lane closed; do not continue with a `config.ts`
  telemetry import split in this workflow
- if you continue from here, the next best bounded seam is
  `packages/core/src/scheduler/policy.ts` for its direct `ApprovalMode` owner
  swap while keeping `PolicyDecision`, `CheckResult`, and `PolicyRule` on
  `policy/types.ts`
- if that `scheduler/policy.ts` seam widens into policy-behavior edits,
  confirmation-flow churn, or broader scheduler runtime movement, fall back to
  `packages/core/src/policy/toml-loader.ts` instead of forcing the larger
  `scheduler.ts` runtime seam
- stop immediately if the next seam expands beyond a pure import-owner split or
  forces helper movement, fixture refactors, or broader behavior drift across
  the scheduler/policy surface
- regardless of which seam you pick next, stay outside the current
  `shellExecutionService -> tools.ts -> memoryTool -> ignorePatterns` cycle
  cluster and outside the scheduler/confirmation-bus SCC unless the task is an
  explicit graph-audit slice
- if the next slice targets a runtime-owned export from
  `packages/core/src/tools/tools.ts`, follow the runtime hub rule in `AGENTS.md`
  first: inspect the hub map, generate the current import map, define discard
  criteria, then run fast build plus circular checks before broader validation
- after any future handoff edits, refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the other resume docs with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
