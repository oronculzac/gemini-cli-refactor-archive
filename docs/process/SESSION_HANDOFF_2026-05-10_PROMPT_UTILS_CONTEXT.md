# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_AVAILABILITY_POLICY_HELPERS_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_AVAILABILITY_POLICY_HELPERS_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `prompts/utils.ts + config/agent-loop-context.ts` cycle by replacing the
  concrete `AgentLoopContext` type in prompt substitution helpers with a narrow
  local substitution context
- writable scope:
  - `packages/core/src/prompts/utils.ts`
  - `packages/core/src/prompts/utils.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_PROMPT_UTILS_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused prompt utils tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `prompts/utils.ts + config/agent-loop-context.ts` in
    a cycle
  - live madge still shows `prompts/promptProvider.ts + prompts/utils.ts` in a
    cycle after the local context replacement
  - the slice changes prompt text rendering, snippet selection, subagent list
    rendering, available-tool substitution, template-file override behavior, or
    `PromptProvider` control flow
  - the slice weakens `core/prompts.ts`, `utils/environmentContext.ts`, or
    prompt-provider config surfaces to `any`
  - the slice edits `agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler, MCP, chat-compression, or core client runtime code

## Candidate Analysis

Clean rerank after the availability policy helper config slice reports `45` live
madge cycles from `npm run docs:rerank-circular -- --top 30`.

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

- `prompts/utils.ts + config/agent-loop-context.ts`: `matchingCount: 1`
- `prompts/promptProvider.ts + prompts/utils.ts`: `matchingCount: 1`, same cycle
  surface

Cause:

- `prompts/utils.ts` imports `AgentLoopContext` only to access
  `context.config.getAgentRegistry().getAllDefinitions()` and
  `context.toolRegistry.getAllToolNames()`.
- `PromptProvider` already calls `applySubstitutions(...)` with
  `context.config`, not the full `AgentLoopContext`; tests model that shape with
  a `config` getter and local `toolRegistry` property.
- A local prompt substitution context should remove the
  `prompts/utils.ts -> config/agent-loop-context.ts` edge without changing
  prompt generation behavior.

## Fix Plan

1. Add/export a local prompt substitution context type in `prompts/utils.ts`
   that models only:
   - `config.getAgentRegistry().getAllDefinitions()`
   - `toolRegistry.getAllToolNames()`
2. Replace the `AgentLoopContext` parameter type on `applySubstitutions` with
   the local context type.
3. Update `prompts/utils.test.ts` to use the local contract instead of concrete
   `Config` casts.
4. Keep `PromptProvider` behavior unchanged; only adjust call-site typing if the
   build proves it is necessary.
5. Verify the direct prompt utility tests plus build/lint and target-cycle
   zero-match evidence.

## Next Step

- Start this product slice, implement the local prompt substitution context, and
  close it out. Do not edit `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current prompt utils context handoff:
  - command: `git status --short --branch` exited 0 with branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `44` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target telemetry/loggers.ts+config/config.ts --target prompts/utils.ts+config/agent-loop-context.ts --target prompts/promptProvider.ts+prompts/utils.ts --target core/client.ts+core/fakeContentGenerator.ts --target telemetry/uiTelemetry.ts+services/chatRecordingService.ts --target context/toolOutputMaskingService.ts+telemetry/loggers.ts --target core/client.ts+core/contentGenerator.ts --target config/config.ts+tools/mcp-client-manager.ts --top 10`
    exited 0 and reported:
    - `prompts/utils.ts + config/agent-loop-context.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `prompts/promptProvider.ts + prompts/utils.ts`: `matchingCount: 0`,
      `matchingCycles: []`
  - focused test command:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/prompts/utils.test.ts src/prompts/promptProvider.test.ts --coverage.enabled=false`
    passed (44 tests).
  - touched package build command:
    `npm run build --workspace @google/gemini-cli-core` passed.
  - targeted eslint command:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/prompts/utils.ts src/prompts/utils.test.ts src/prompts/promptProvider.ts src/prompts/promptProvider.test.ts --max-warnings 0`
    passed.
  - circular advisory command: `npm run autoresearch:eval:circular` exited 1
    with `35 new circular import cycle(s) detected beyond baseline`, with
    `config/agent-loop-context.ts -> core/client.ts -> core/prompts.ts -> prompts/promptProvider.ts`
    present.
  - helper-name circular evidence for `prompts/utils.ts`: `matchingCycles: []`
    in helper check and target checks above.

## What Changed

- Added exported `PromptSubstitutionContext` in
  `packages/core/src/prompts/utils.ts` to model only:
  - `config.getAgentRegistry().getAllDefinitions()`
  - `toolRegistry.getAllToolNames()`
- Changed `applySubstitutions` to use this narrow local contract instead of
  `AgentLoopContext`.
- Updated `packages/core/src/prompts/utils.test.ts` to construct
  `PromptSubstitutionContext` test doubles directly rather than casting to
  concrete `Config`.

## Outcome

- decision: Implemented the local prompt-substitution seam and removed the
  `prompts/utils.ts + config/agent-loop-context.ts` direct edge.
- outcome: prompt substitution now depends only on local, narrow registry
  contracts; `prompts/utils.ts + config/agent-loop-context.ts` and
  `prompts/promptProvider.ts
  - prompts/utils.ts` both report zero matching cycles.
- rationale: This keeps behavior unchanged for substitutions and variable
  rendering while narrowing the dependency surface in the shared helper.

## Next Step

- `Commit` this slice if desired, then rerank the next candidate from a clean
  tree (skip any broad runtime seams).

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
