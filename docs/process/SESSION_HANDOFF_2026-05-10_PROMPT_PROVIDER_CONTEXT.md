# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_PROMPT_UTILS_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_PROMPT_UTILS_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `prompts/promptProvider.ts + config/agent-loop-context.ts` cycle by replacing
  the concrete `AgentLoopContext` method parameter type with a narrow local
  prompt-provider context contract
- writable scope:
  - `packages/core/src/prompts/promptProvider.ts`
  - `packages/core/src/prompts/promptProvider.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_PROMPT_PROVIDER_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused prompt-provider tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `prompts/promptProvider.ts + config/agent-loop-context.ts` in a cycle
  - the slice changes prompt text rendering, snippet selection, plan-mode tool
    rendering, model resolution inputs, system-md override handling, compression
    prompt behavior, or active-topic injection
  - the slice weakens `core/prompts.ts`, `utils/environmentContext.ts`, or
    prompt-provider config surfaces to `any`
  - the slice edits `packages/core/src/agents/generalist-agent.ts`,
    subagent/browser runtime, scheduler, MCP, chat-compression, or core client
    runtime code

## Candidate Analysis

Clean rerank after the PromptSubstitutionContext slice reports `44` live madge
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
- telemetry logger/config seams are shared and broader than this one-edge prompt
  provider cleanup.

Selected probe:

- `prompts/promptProvider.ts + config/agent-loop-context.ts`: `matchingCount: 1`

Cause:

- `prompts/promptProvider.ts` imports `AgentLoopContext` only as the parameter
  type for `PromptProvider.getCoreSystemPrompt(...)` and
  `PromptProvider.getCompressionPrompt(...)`.
- `core/prompts.ts` already passes a concrete config object into those methods,
  not a full runtime `AgentLoopContext`; tests model the same shape with
  `config` and `toolRegistry` accessors.
- A local prompt-provider context contract should remove the
  `prompts/promptProvider.ts -> config/agent-loop-context.ts` type edge while
  keeping prompt generation behavior stable.

## Fix Plan

1. Add/export local prompt-provider context contracts in `promptProvider.ts`,
   using only the config and tool-registry surface actually read by the class.
   Reuse leaf model types such as `ModelCapabilityContext` where that keeps the
   contract honest.
2. Replace `AgentLoopContext` on `getCoreSystemPrompt(...)` and
   `getCompressionPrompt(...)` with the local contract.
3. Update `promptProvider.test.ts` to use the local contract instead of concrete
   `Config` casts.
4. Keep `core/prompts.ts` behavior unchanged unless TypeScript proves a minimal
   call-site type adjustment is necessary.
5. Verify focused prompt-provider tests, build, eslint, autoresearch circular
   advisory, and live target zero-match evidence.

## Next Step

- Start this product slice, implement the local prompt-provider context, and
  close it out. Do not edit `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current prompt provider context handoff:
  - command: `git status --short --branch` exited 0 with branch
    `codex/refactor/main` and expected modified paths in scope.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `43` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target prompts/promptProvider.ts+config/agent-loop-context.ts --target telemetry/loggers.ts+config/config.ts --target telemetry/metrics.ts+config/config.ts --target telemetry/loggers.ts+telemetry/metrics.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --target context/toolOutputMaskingService.ts+telemetry/loggers.ts --target core/client.ts+core/contentGenerator.ts --target core/client.ts+core/fakeContentGenerator.ts --target core/client.ts+core/recordingContentGenerator.ts --target config/config.ts+tools/mcp-client-manager.ts --top 12`
    exited 0 and reported:
    - `prompts/promptProvider.ts + config/agent-loop-context.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - `context/toolOutputMaskingService.ts + telemetry/loggers.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - `core/client.ts + core/fakeContentGenerator.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/client.ts + core/recordingContentGenerator.ts`: `matchingCount: 0`,
      `matchingCycles: []`
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/prompts/promptProvider.test.ts src/core/prompts.test.ts src/core/prompts-substitution.test.ts --coverage.enabled=false`.
    exited 0 and passed 87 tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/prompts/promptProvider.ts src/prompts/promptProvider.test.ts src/core/prompts.ts src/core/prompts.test.ts src/core/prompts-substitution.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `34 new circular import cycle(s) detected beyond baseline`
    (baseline-drift context for this session).
  - helper-name circular evidence:
    - command:
      `npm run docs:rerank-circular -- --target prompts/promptProvider.ts+prompts/promptProvider.test.ts --target prompts/promptProvider.test.ts+prompts/promptProvider.ts --top 12`
    - `prompts/promptProvider.ts + prompts/promptProvider.test.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - `prompts/promptProvider.test.ts + prompts/promptProvider.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - command:
      `npm run docs:rerank-circular -- --target prompts/promptProvider.ts+config/agent-loop-context.ts --target telemetry/loggers.ts+config/config.ts --target telemetry/metrics.ts+config/config.ts --target telemetry/loggers.ts+telemetry/metrics.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --target context/toolOutputMaskingService.ts+telemetry/loggers.ts --target core/client.ts+core/contentGenerator.ts --target core/client.ts+core/fakeContentGenerator.ts --target core/client.ts+core/recordingContentGenerator.ts --target config/config.ts+tools/mcp-client-manager.ts --top 12`
    - `prompts/promptProvider.ts + config/agent-loop-context.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - `context/toolOutputMaskingService.ts + telemetry/loggers.ts`:
      `matchingCount: 0`, `matchingCycles: []`
    - `core/client.ts + core/fakeContentGenerator.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `core/client.ts + core/recordingContentGenerator.ts`: `matchingCount: 0`,
      `matchingCycles: []`

## What Changed

- Added `PromptProviderContext` to
  `packages/core/src/prompts/promptProvider.ts`, modeling only the concrete
  config/tool-registry surfaces used by prompt composition and compression
  (`topicState` is limited to the production `getTopic()` read).
- Replaced `AgentLoopContext` with `PromptProviderContext` on
  `PromptProvider.getCoreSystemPrompt(...)` and
  `PromptProvider.getCompressionPrompt(...)`.
- Updated template-substitution call to pass the local context contract instead
  of the config object to `applySubstitutions(...)`.
- Added a small `getModelCapabilityContext(...)` adapter so model resolution
  still receives `ModelCapabilityContext` when available without widening
  runtime coupling.
- Updated `packages/core/src/prompts/promptProvider.test.ts` to construct
  `PromptProviderContext` test doubles directly, removing concrete `Config`
  assumptions at the seam.

## Outcome

- decision: Implemented the local prompt-provider context seam and removed the
  `prompts/promptProvider.ts -> config/agent-loop-context.ts` direct type edge.
- outcome: `prompts/promptProvider.ts + config/agent-loop-context.ts` now
  reports zero live matching cycles in target checks while keeping prompt
  rendering, model-resolution, and compression prompt behavior unchanged in the
  focused test suite.
- rationale: This preserves behavior while narrowing the seam to a local
  contract and keeping `core/prompts.ts` untouched.

## Next Step

- Commit this slice if desired, then rerank the next candidate from a clean
  tree.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
