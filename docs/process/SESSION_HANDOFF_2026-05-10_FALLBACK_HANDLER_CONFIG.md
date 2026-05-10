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

- Start this product slice, replace the fallback handler concrete `Config`
  import with a local contract, and close it out. Do not edit
  `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
  scheduler, MCP runtime, `core/geminiChat.ts`, or `core/client.ts`.

## Validation

- validated for current fallback handler config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `32` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target core/client.ts+core/geminiChat.ts --target core/geminiChat.ts+config/agent-loop-context.ts --target core/geminiChat.ts+fallback/handler.ts --target fallback/handler.ts+config/config.ts --target scheduler/scheduler.ts+scheduler/hook-utils.ts --target scheduler/scheduler.ts+scheduler/tool-executor.ts --target config/config.ts+tools/mcp-client-manager.ts --target config/config.ts+agents/subagent-tool.ts --top 12`
    exited 0 and reported `fallback/handler.ts + config/config.ts`
    `matchingCount: 1`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/fallback/handler.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/fallback/handler.ts src/fallback/handler.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `fallback/handler.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `fallback/handler.ts + config/config.ts`: skipped for handoff-only rerank;
    next product slice must record `matchingCycles: []`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected `fallback/handler.ts` config contract localization as the
  next bounded product slice.
- rationale: It is a small non-Generalist/non-subagent seam with one direct
  config target cycle and a direct focused test file.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- If the fallback contract expands into core chat/client behavior changes,
  discard and rerank rather than widening this slice.
