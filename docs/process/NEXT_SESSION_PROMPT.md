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
- writable scope used in practice: `packages/core/src/utils/cache.ts` with the
  existing direct test surface in `packages/core/src/utils/cache.test.ts` and
  generated resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: keep the promise-failure cleanup branch in `CacheService.set()`
  bounded to `deleteOnPromiseFailure`, rejection-handler registration, and the
  exact-entry-only deletion guard, make that cleanup path explicit through
  file-private helpers, and avoid widening into TTL, `getOrCreate()`, storage,
  `clear()`, or `createCache()` behavior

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
- the `activity-types.ts` probe is now discard-only; do not reopen it unless a
  future task explicitly wants runtime enum-surface work
- the `packages/core/src/telemetry/config.ts` helper lane is closed; do not
  reopen it in this workflow unless a future task explicitly wants the remaining
  target throw-path relocation
- the `packages/core/src/utils/sessionOperations.ts` delete-helper lane is
  closed; do not reopen it in this workflow unless a future task explicitly
  wants broader cleanup-path or logging behavior
- the `packages/core/src/utils/browserConsent.ts` lane is now closed after the
  kept path/persistence and interactive-branch follow-ons; do not reopen it in
  this workflow unless a future task explicitly wants browser-consent behavior
- the `packages/core/src/utils/envExpansion.ts` lane is now closed after the
  kept helper split; do not reopen it in this workflow unless a future task
  explicitly wants env-expansion behavior
- the `packages/core/src/utils/headless.ts` lane is now closed after the kept
  `isHeadlessMode()` helper split; do not reopen it in this workflow unless a
  future task explicitly wants headless-mode behavior
- the `packages/core/src/utils/delay.ts` lane is now closed after the kept
  cleanup-helper split; do not reopen it in this workflow unless a future task
  explicitly wants abortable-delay behavior
- the `packages/core/src/utils/cache.ts` lane is now closed after the kept
  promise-failure cleanup helper split; do not reopen it in this workflow unless
  a future task explicitly wants cache rejection-cleanup behavior
- if you continue from here, the next best bounded seam from the fresh local
  rerank is `packages/core/src/utils/channel.ts`, but only for the per-`cwd`
  memoization owner path in `getReleaseChannel()` and `_clearCache()` semantics:
  the `cache.has/get` fast path, the post-read `cache.set(cwd, channel)` write,
  and the existing per-`cwd` cache behavior already exercised by
  `channel.test.ts`
- discard that `channel.ts` follow-on immediately if it needs edits outside
  `channel.ts` and `channel.test.ts`, touches `package.ts` or caller files,
  changes release-channel classification/defaults (`''` or missing version ->
  `NIGHTLY`, `preview`/`nightly` detection), changes cache lifetime or keying
  beyond per-`cwd` memoization, adds export/root-export churn, or forces fixture
  refactors instead of a narrow owner-surface cleanup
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
