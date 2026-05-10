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

- Commit this product slice, then rerank the next circular candidate from a
  clean tree via `docs/process/SESSION_BOOTSTRAP_PROMPT.md`.

## Validation

- validated for current AgentHistoryProvider config handoff:
  - process rerank command: `npm run docs:rerank-circular -- --top 30` exited 0
    and reported `46` live madge cycles.
  - candidate probe command:
    `npm run docs:rerank-circular -- --target config/agent-loop-context.ts+config/config.ts --target core/client.ts+availability/policyHelpers.ts --target context/agentHistoryProvider.ts+config/config.ts --target core/prompts.ts+config/config.ts --target config/config.ts+tools/mcp-client-manager.ts --target scheduler/scheduler.ts+scheduler/hook-utils.ts --target scheduler/scheduler.ts+scheduler/tool-executor.ts --top 10`
    exited 0 and reported `matchingCount: 0` and `matchingCycles: []` for
    `context/agentHistoryProvider.ts + config/config.ts`.
  - focused tests command:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/context/agentHistoryProvider.test.ts src/core/client.test.ts --coverage.enabled=false`
    exited 0 with 97 tests passed and 1 skipped.
  - touched package build command:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/context/agentHistoryProvider.ts src/context/agentHistoryProvider.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command: `npm run autoresearch:eval:circular` exited 1
    with `37 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence command:
    `npm run docs:rerank-circular -- --target context/agentHistoryProvider.ts+config/config.ts --top 10`
    exited 0 and reported `matchingCount: 0` and `matchingCycles: []` for
    `context/agentHistoryProvider.ts + config/config.ts`.
  - helper-name circular evidence command:
    `npm run docs:rerank-circular -- --target context/agentHistoryProvider.ts --top 10`
    exited 0 and reported `matchingCount: 0` and `matchingCycles: []` for
    `context/agentHistoryProvider.ts`.

## What Changed

- Created this process-only handoff from a clean rerank.
- Replaced `AgentHistoryProvider`’s concrete `Config` constructor dependency
  with the exported local `AgentHistoryProviderConfigContext` contract using
  only `getBaseLlmClient().generateContent(...)`.
- Introduced local `AgentHistoryProviderGenerateContentOptions` typing in
  `agentHistoryProvider.ts` to keep the contract narrow while matching the
  call-site signature used by LLM intent summarization.
- Updated `agentHistoryProvider.test.ts` to use the local config contract and
  keep behavior-focused tests unchanged.

## Outcome

- decision: Completed the AgentHistoryProvider local-contract slice.
- rationale: The slice removes the narrow cycle dependency through `Config` in
  this seam without touching broader runtime, truncation, or summarization
  behavior.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain and MCP manager seam for deliberate
  runtime extraction slices.
