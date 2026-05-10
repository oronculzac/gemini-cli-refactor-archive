# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_CONSECA_SAFETY_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_CONSECA_SAFETY_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `context/agentHistoryProvider.ts + config/config.ts` cycle by replacing the
  concrete `Config` constructor type with a narrow local config contract
- writable scope:
  - `packages/core/src/context/agentHistoryProvider.ts`
  - `packages/core/src/context/agentHistoryProvider.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_AGENT_HISTORY_PROVIDER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused agent history provider tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `context/agentHistoryProvider.ts + config/config.ts`
    in a cycle
  - the slice changes truncation, summarization prompt contents, merge behavior,
    or token-budget logic
  - the slice edits broader `core/client.ts`, `config/config.ts`,
    chat-compression, Generalist, subagent/browser, scheduler, or MCP runtime
    surfaces

## Candidate Analysis

Clean rerank after the Conseca safety config slice reports `47` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `core/client.ts + context/chatCompressionService.ts`: broad core/chat
  compression seam; do not repeat the bad config weakening approach.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.
- scheduler seams still route through subagent/browser runtime and are not the
  next small external-agent slice.

Selected probe:

- `context/agentHistoryProvider.ts + config/config.ts`: `matchingCount: 1`

Cause:

- `AgentHistoryProvider` imports `type { Config }` but only uses
  `config.getBaseLlmClient().generateContent(...)`.
- `GeminiClient` constructs `AgentHistoryProvider` with the real config object,
  which should satisfy a local structural contract without changing behavior.

## Fix Plan

1. Add an exported local `AgentHistoryProviderConfigContext` or similarly named
   contract in `context/agentHistoryProvider.ts` with only
   `getBaseLlmClient().generateContent(...)`.
2. Change the constructor to accept that local contract instead of concrete
   `Config`.
3. Update `agentHistoryProvider.test.ts` to use the local contract and remove
   the concrete `Config` import/cast.
4. Preserve behavior exactly: token normalization, truncation, summarization
   fallback, intent-summary prompt, and history merge logic must not change.

## Next Step

- Start and implement this product slice from the declared scope.

## Validation

- validated for current AgentHistoryProvider config handoff:
  - process rerank command: `npm run docs:rerank-circular -- --top 30` exited 0
    and reported `47` live madge cycles.
  - candidate probe command:
    `npm run docs:rerank-circular -- --target config/agent-loop-context.ts+config/config.ts --target core/client.ts+availability/policyHelpers.ts --target context/agentHistoryProvider.ts+config/config.ts --target core/prompts.ts+config/config.ts --target config/config.ts+tools/mcp-client-manager.ts --target scheduler/scheduler.ts+scheduler/hook-utils.ts --target scheduler/scheduler.ts+scheduler/tool-executor.ts --top 10`
    exited 0 and reported `matchingCount: 1` for
    `context/agentHistoryProvider.ts + config/config.ts`.

Expected product validation after implementation:

- `npm --workspace @google/gemini-cli-core exec -- vitest run src/context/agentHistoryProvider.test.ts src/core/client.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli-core exec -- eslint src/context/agentHistoryProvider.ts src/context/agentHistoryProvider.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target context/agentHistoryProvider.ts+config/config.ts --target context/agentHistoryProvider.ts --top 10`

## What Changed

- Created this process-only handoff from a clean rerank.
- Selected the AgentHistoryProvider local-contract seam as the next small slice
  because it is a direct one-cycle target with a very small config surface.

## Outcome

- decision: Use the AgentHistoryProvider local-contract slice as the next
  candidate.
- rationale: It avoids the known broad runtime surfaces and has a focused test
  plus a clear local contract shape.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain and MCP manager seam for deliberate
  runtime extraction slices.
