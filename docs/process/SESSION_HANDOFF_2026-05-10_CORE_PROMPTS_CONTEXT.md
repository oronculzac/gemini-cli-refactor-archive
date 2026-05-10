# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_PROMPT_PROVIDER_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_PROMPT_PROVIDER_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the `core/prompts.ts + config/config.ts`
  cycle by replacing the wrapper-level concrete `Config` type with the local
  prompt-provider context contract
- writable scope:
  - `packages/core/src/core/prompts.ts`
  - `packages/core/src/core/prompts.test.ts`
  - `packages/core/src/core/prompts-substitution.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_CORE_PROMPTS_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused prompt tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `core/prompts.ts + config/config.ts` in a cycle
  - the slice changes prompt output, system-md override behavior, compression
    prompt behavior, active-topic injection, or model-resolution inputs
  - the slice weakens `core/prompts.ts`, `promptProvider.ts`, or
    `utils/environmentContext.ts` to `any`
  - the slice edits `packages/core/src/agents/generalist-agent.ts`,
    subagent/browser runtime, scheduler, MCP, chat-compression, or core client
    runtime code

## Candidate Analysis

Clean rerank after the PromptProviderContext slice reports `42` live madge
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
- telemetry logger/config seams are shared and broader than this one-edge
  wrapper cleanup.

Selected probe:

- `core/prompts.ts + config/config.ts`: `matchingCount: 0`

Cause:

- `core/prompts.ts` imports concrete `Config` only to type wrapper parameters
  that immediately delegate into `PromptProvider`.
- `PromptProvider` now exposes `PromptProviderContext`, which is the narrow
  local prompt-provider contract. `Config` should remain structurally assignable
  without importing the full config hub into `core/prompts.ts`.

## Fix Plan

1. Replace the `Config` type import in `core/prompts.ts` with the
   `PromptProviderContext` type from `prompts/promptProvider.ts`.
2. Change `getCoreSystemPrompt(...)` and `getCompressionPrompt(...)` wrapper
   parameters to the local prompt-provider context type.
3. Keep wrapper behavior unchanged; do not alter prompt strings, provider
   construction, model resolution, or compression prompt flow.
4. Update direct core prompt tests only if TypeScript requires narrower test
   contracts.
5. Verify focused prompt tests, build, eslint, autoresearch circular advisory,
   and live target zero-match evidence.

## Next Step

- Implemented this product slice; now close it out and continue to the next
  candidate rerank. Do not edit `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current core prompts context handoff:
  - command: `git status --short --branch` exited 0 with branch
    `codex/refactor/main` and modified in-scope files.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `42` live madge cycles.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/core/prompts.test.ts src/core/prompts-substitution.test.ts src/prompts/promptProvider.test.ts --coverage.enabled=false`.
    exited 0 and passed 87 tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/core/prompts.ts src/core/prompts.test.ts src/core/prompts-substitution.test.ts src/prompts/promptProvider.ts src/prompts/promptProvider.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `33 new circular import cycle(s) detected beyond baseline`
    (baseline-drift context).
  - helper-name circular evidence:
    - command:
      `npm run docs:rerank-circular -- --target core/prompts.ts+config/config.ts --target core/prompts.ts+core/prompts-substitution.test.ts --target core/prompts-substitution.test.ts+core/prompts.ts --target core/prompts.ts+core/prompts.test.ts --target core/prompts.test.ts+core/prompts.ts --target telemetry/loggers.ts+config/config.ts --target telemetry/metrics.ts+config/config.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --target context/toolOutputMaskingService.ts+telemetry/loggers.ts --target core/client.ts+core/contentGenerator.ts --target core/client.ts+core/fakeContentGenerator.ts --top 12`
    - `core/prompts.ts + config/config.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/prompts.ts + core/prompts-substitution.test.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/prompts-substitution.test.ts + core/prompts.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/prompts.ts + core/prompts.test.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/prompts.test.ts + core/prompts.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/client.ts + core/fakeContentGenerator.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `context/toolOutputMaskingService.ts + telemetry/loggers.ts`:
      `matchingCount: 0`, `matchingCycles: []`
  - command:
    `npm run docs:rerank-circular -- --target core/prompts.ts+config/config.ts --target telemetry/loggers.ts+config/config.ts --target telemetry/metrics.ts+config/config.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --target context/toolOutputMaskingService.ts+telemetry/loggers.ts --target core/client.ts+core/contentGenerator.ts --target core/client.ts+core/fakeContentGenerator.ts --target core/client.ts+core/recordingContentGenerator.ts --top 12`
    exited 0 and reported `core/prompts.ts + config/config.ts`:
    `matchingCount: 0`, `matchingCycles: []`.

## What Changed

- Replaced `Config` with `PromptProviderContext` import in
  `packages/core/src/core/prompts.ts`.
- Updated `getCoreSystemPrompt(...)` and `getCompressionPrompt(...)` to accept
  the local `PromptProviderContext`.
- Kept behavior unchanged (provider construction, prompt branching, model
  resolution, and compression flow).

## Outcome

- decision: Selected `core/prompts.ts` wrapper type replacement as the next
  small product slice.
- rationale: It is the remaining narrow prompt wrapper seam after
  `PromptProviderContext`; it avoids broad runtime chains and does not use
  `any`.
- outcome: Implemented wrapper-type seam and dropped direct `Config` coupling in
  this wrapper path while preserving prompt behavior.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
