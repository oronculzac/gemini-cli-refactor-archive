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
- writable scope used in practice: `packages/core/src/utils/browserConsent.ts`
  with the existing direct test surface in
  `packages/core/src/utils/browserConsent.test.ts` and generated resume docs
  refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: keep the browser-consent helper bounded to the consent-file path
  derivation plus sentinel persistence path inside
  `getBrowserConsentIfNeeded()`, make the exact filesystem targets explicit, and
  avoid widening into prompt text, listener semantics, or consent-flow behavior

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
- if you continue from here, the next best bounded seam from the fresh local
  rerank is still `packages/core/src/utils/browserConsent.ts`, but only for the
  interactive consent-request branch inside `getBrowserConsentIfNeeded()` with
  the existing direct test surface in `browserConsent.test.ts`
- discard that `browserConsent.ts` follow-on immediately if it changes prompt
  text, listener/event semantics, existing-file fast path, non-interactive
  auto-accept behavior, sentinel persistence semantics, or requires edits
  outside `browserConsent.ts` and its direct test
- if the `browserConsent.ts` follow-on widens, stop and rerank elsewhere; this
  lane does not have a good third bounded slice after the current path/
  persistence keep plus the consent-request branch helper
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
