# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_AGENT_HISTORY_PROVIDER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_AGENT_HISTORY_PROVIDER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `availability/policyHelpers.ts + config/config.ts` cycle by replacing concrete
  `Config` parameter types in availability policy helpers with a narrow local
  config contract
- writable scope:
  - `packages/core/src/availability/policyHelpers.ts`
  - `packages/core/src/availability/policyHelpers.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_AVAILABILITY_POLICY_HELPERS_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused availability policy helper tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `availability/policyHelpers.ts + config/config.ts` in
    a cycle
  - the slice changes fallback chain ordering, dynamic/legacy parity, sticky
    retry consumption, active model selection, or terminal/retry state behavior
  - the slice edits broad callers such as `core/client.ts`,
    `core/geminiChat.ts`, `fallback/handler.ts`, routing strategies, Generalist,
    subagent/browser, scheduler, MCP, or chat-compression unless a build failure
    proves a minimal call-site type adjustment is necessary

## Candidate Analysis

Clean rerank after the AgentHistoryProvider config slice reports `46` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `core/client.ts + context/chatCompressionService.ts`: broad core/chat
  compression seam; do not repeat the bad config weakening approach.
- scheduler seams still route through subagent/browser runtime and are not the
  next small external-agent slice.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.

Selected probes:

- `availability/policyHelpers.ts + config/config.ts`: `matchingCount: 1`
- `core/client.ts + availability/policyHelpers.ts`: `matchingCount: 1`, same
  cycle surface

Cause:

- `availability/policyHelpers.ts` imports concrete `Config`, but the helper
  functions use a specific availability/model-routing surface: model getters,
  preview/custom-tool flags, model config service, model availability service,
  active model setter, and sticky retry consumption.
- The existing `config/models.ts` functions already accept the smaller
  `ModelCapabilityContext`, so this slice should be able to compose that leaf
  type instead of importing the full config hub.

## Fix Plan

1. Add an exported local availability policy config contract in
   `availability/policyHelpers.ts`, composed from the exact methods/properties
   used in that file and `ModelCapabilityContext` where possible.
2. Replace concrete `Config` parameters in `resolvePolicyChain`,
   `createAvailabilityContextProvider`, `selectModelForAvailability`,
   `applyModelSelection`, and internal helper call paths with the local
   contract.
3. Update `policyHelpers.test.ts` to use the local contract instead of concrete
   `Config` casts.
4. Keep call-site edits out of scope unless TypeScript requires a tiny local
   cast/comment cleanup. Do not refactor `core/client.ts` or
   `core/geminiChat.ts` behavior in this slice.
5. Preserve behavior exactly: dynamic vs legacy policy parity, selected model
   fallback, active model update, and retry/sticky state transitions must not
   change.

## Next Step

- Start and implement this product slice from the declared scope.

## Validation

- validated for current availability policy helpers config handoff:
  - process rerank command: `npm run docs:rerank-circular -- --top 30` exited 0
    and reported `46` live madge cycles.
  - candidate probe command:
    `npm run docs:rerank-circular -- --target core/client.ts+availability/policyHelpers.ts --target availability/policyHelpers.ts+config/config.ts --target core/prompts.ts+config/config.ts --target prompts/promptProvider.ts+config/agent-loop-context.ts --target prompts/promptProvider.ts+prompts/utils.ts --target core/client.ts+core/fakeContentGenerator.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --top 10`
    exited 0 and reported `matchingCount: 1` for
    `availability/policyHelpers.ts + config/config.ts`.

Expected product validation after implementation:

- `npm --workspace @google/gemini-cli-core exec -- vitest run src/availability/policyHelpers.test.ts src/availability/fallbackIntegration.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli-core exec -- eslint src/availability/policyHelpers.ts src/availability/policyHelpers.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target availability/policyHelpers.ts+config/config.ts --target core/client.ts+availability/policyHelpers.ts --target availability/policyHelpers.ts --top 10`

## What Changed

- Created this process-only handoff from a clean rerank.
- Selected the availability policy helpers local-contract seam as the next small
  slice because it is a direct one-cycle target with focused tests and a clear
  config surface.

## Outcome

- decision: Use the availability policy helpers local-contract slice as the next
  candidate.
- rationale: It avoids the known broad runtime surfaces while reducing one
  remaining `config/config.ts` edge in the core availability path.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
