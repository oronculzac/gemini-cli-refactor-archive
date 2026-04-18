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
- writable scope used in practice:
  `packages/core/src/telemetry/high-water-mark-tracker.ts` with a direct test
  follow-on in `packages/core/src/telemetry/high-water-mark-tracker.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: checkpoint the kept high-water mark cleanup and keep the telemetry
  leaf lane bounded without widening into `memory-monitor.ts`, telemetry
  emission, timers, or broader rate-limit policy

## Next Step

- keep the mocked-telemetry lane closed; do not continue with a `config.ts`
  telemetry import split in this workflow
- do not keep forcing `ApprovalMode` owner-cleanup seams in `packages/core/src`;
  the live import scan shows that lane is exhausted after the `config.ts` keep
- the `textUtils.ts` lane is now exhausted for this workflow after the kept
  `safeLiteralReplace()` and `safeTemplateReplace()` follow-ons; do not widen it
  into `truncateString()`, binary detection, output sanitization, or broader
  utility consolidation
- the previous `fsErrorMessages.ts` and `formatters.ts` next-step prompts are
  stale on this branch; both seams are already recorded as kept, so do not
  reopen them as fresh work
- if you continue from here, the next best bounded seam from the fresh live
  rerank is `packages/core/src/telemetry/rate-limiter.ts`; keep that slice local
  to the interval path in `shouldRecord()` and `getTimeUntilNextAllowed()`, plus
  stale-entry eviction in `cleanup()`, with the existing `rate-limiter.test.ts`
  surface
- discard that `rate-limiter.ts` seam immediately if it starts pulling
  `memory-monitor.ts`, telemetry emission cadence changes, `forceRecord()`,
  `getStats()`, `reset()`, or broader rate-limit policy into the slice
- if the `rate-limiter.ts` seam widens, stop and rerank from a fresh live repo
  scan instead of widening this lane
- stop immediately if the next seam expands beyond a pure import-owner or
  similarly narrow owner-surface cleanup, or forces helper movement, fixture
  refactors, or broader runtime behavior drift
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
