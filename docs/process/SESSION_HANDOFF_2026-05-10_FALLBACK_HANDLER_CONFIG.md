# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_TELEMETRY_CONFIG_CONTRACTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_TELEMETRY_CONFIG_CONTRACTS.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type import in
  `fallback/handler.ts` with a local fallback-handler config contract
- writable scope:
  - `packages/core/src/fallback/handler.ts`
  - `packages/core/src/fallback/handler.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_FALLBACK_HANDLER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused fallback handler tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `fallback/handler.ts + config/config.ts` in a cycle
  - the slice changes fallback model selection, upgrade browser behavior,
    availability state transitions, fallback intent handling, or policy helper
    semantics
  - the slice edits `config/config.ts`, `core/geminiChat.ts`, `core/client.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler, or MCP runtime

## Candidate Analysis

Clean rerank after the telemetry config-contract slice reports `32` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 15`; broad
  subagent/browser runtime chain, reserve for deliberate runtime extraction.
- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- scheduler hook/tool-executor pairs: each `matchingCount: 2`; reserve for a
  deliberate scheduler-runtime slice.
- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`; MCP
  runtime surface, reserve for deliberate MCP extraction.

Selected probe:

- `fallback/handler.ts + config/config.ts`: `matchingCount: 1`.
- `core/geminiChat.ts + fallback/handler.ts`: `matchingCount: 1`.

Cause:

- `fallback/handler.ts` imports the concrete `Config` type but uses only the
  fallback/policy surface:
  - `resolvePolicyChain(...)`, `buildFallbackPolicyContext(...)`,
    `resolvePolicyAction(...)`, and `applyAvailabilityTransition(...)`
    compatible config surface.
  - `getModelAvailabilityService()`.
  - `getFallbackModelHandler()`.
  - `activateFallbackMode(...)`.
- A local structural contract should remove the fallback-to-config type edge
  without changing fallback behavior or touching `core/geminiChat.ts`.

## Fix Plan

1. Add/export a local fallback handler config contract in `fallback/handler.ts`.
2. Replace concrete `Config` type usage in `handleFallback(...)` and
   `processIntent(...)` with the local contract.
3. Keep fallback policy helper calls and availability transition logic
   unchanged.
4. Update `fallback/handler.test.ts` mocks only if TypeScript requires the new
   local contract.
5. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `fallback/handler.ts + config/config.ts`.

## Next Step

- Commit this validated fallback handler config-contract slice, then rerank the
  next candidate from a clean tree. Do not edit
  `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
  scheduler, MCP runtime, `core/geminiChat.ts`, or `core/client.ts` as part of
  this slice.

## Validation

- validated for current fallback handler config handoff:
  - command: `git status --short --branch` exited 0 with only
    `packages/core/src/fallback/handler.ts` dirty on `codex/refactor/main`.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/fallback/handler.test.ts --coverage.enabled=false`
    exited 0; `13` tests passed.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/fallback/handler.ts src/fallback/handler.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `41 new circular import cycle(s) detected beyond baseline`
    from existing broad runtime/config debt outside this slice.
  - helper-name circular evidence for `fallback/handler.ts`: live madge helper
    check returned
    `{"target":"fallback/handler.ts","cycleCount":31,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `fallback/handler.ts + config/config.ts`: live madge helper check returned
    `{"target":"fallback/handler.ts + config/config.ts","cycleCount":31,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `core/geminiChat.ts + fallback/handler.ts`: live madge helper check returned
    `{"target":"core/geminiChat.ts + fallback/handler.ts","cycleCount":31,"matchingCount":0,"matchingCycles":[]}`.

## What Changed

- Updated `packages/core/src/fallback/handler.ts`.
- Removed the direct `Config` type import from `../config/config.js`.
- Added local `FallbackHandlerConfig` with the fallback model handler, fallback
  activation, availability-service, model, dynamic model config, and
  policy-chain model config surface that `handleFallback(...)` requires.
- Switched `handleFallback(...)` and `processIntent(...)` to use the local
  contract.
- Kept fallback model selection, upgrade browser behavior, availability state
  transition, fallback intent handling, and policy helper semantics unchanged.

## Outcome

- decision: Keep and commit the fallback handler config-contract slice.
- rationale: The production `Config` edge is gone, behavior tests/build/lint
  pass, and scoped circular evidence shows zero remaining matches for both
  `fallback/handler.ts + config/config.ts` and
  `core/geminiChat.ts + fallback/handler.ts`.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- `npm run autoresearch:eval:circular` still reports
  `41 new circular import cycle(s) detected beyond baseline`; treat that as
  existing branch-level debt and keep using scoped target checks for these
  narrow contract slices.
- Workflow friction observed in this slice:
  - The local contract had to include enough policy-helper surface for
    `resolvePolicyChain(...)`, including `modelConfigService` and dynamic-chain
    methods.
  - The global circular advisory remains noisy even after the scoped target
    cycle is eliminated.
  - The docs workflow still requires exact validation wording and command
    ordering for closeout.
