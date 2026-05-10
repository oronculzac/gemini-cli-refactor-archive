# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_NEXT_SPEAKER_CHECKER_CONTRACTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_NEXT_SPEAKER_CHECKER_CONTRACTS.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace direct `AgentLoopContext` type import in
  `services/loopDetectionService.ts` with a local loop-detection context
  contract
- writable scope:
  - `packages/core/src/services/loopDetectionService.ts`
  - `packages/core/src/services/loopDetectionService.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_LOOP_DETECTION_CONTEXT_CONTRACT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused loop detection tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `services/loopDetectionService.ts + config/agent-loop-context.ts` in a cycle
  - the slice changes loop thresholds, loop prompt/schema text, content loop
    detection semantics, tool-call loop detection semantics, telemetry event
    emission semantics, or LLM double-check behavior
  - the slice edits `core/client.ts`, `core/geminiChat.ts`,
    `core/baseLlmClient.ts`, `config/config.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler runtime, or MCP runtime

## Candidate Analysis

Clean rerank after the next-speaker checker slice reports `30` live madge cycles
from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 16`; broad
  subagent/browser runtime chain, reserve for deliberate runtime extraction.
- `config/config.ts + agents/registry.ts` and
  `agents/generalist-agent.ts + config/agent-loop-context.ts`: known
  Generalist/registry loop; do not retry as a narrow type-only or lazy dynamic
  import seam.
- scheduler hook/tool-executor pairs: each `matchingCount: 2`; reserve for a
  deliberate scheduler-runtime slice.
- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`; MCP
  runtime surface, reserve for deliberate MCP extraction.

Selected probe:

- `services/loopDetectionService.ts + config/agent-loop-context.ts`:
  `matchingCount: 1`.
- `services/loopDetectionService.ts + core/client.ts`: `matchingCount: 1`,
  through the same
  `config/agent-loop-context.ts -> core/client.ts -> services/loopDetectionService.ts`
  path.

Cause:

- `services/loopDetectionService.ts` imports the concrete `AgentLoopContext`
  type.
- The service only needs a context object with:
  - `geminiClient.getHistory()`.
  - the config methods used for loop disabling, telemetry logger calls, model
    resolution, availability, debug mode, and LLM JSON generation.
- A local structural contract should remove the service-to-agent-loop-context
  type edge without changing runtime behavior or touching `core/client.ts`.

## Fix Plan

1. Add a local `LoopDetectionContext` contract in
   `services/loopDetectionService.ts`.
2. Replace the `AgentLoopContext` import and constructor field type with that
   local contract.
3. Keep telemetry calls, loop thresholds, loop prompt/schema text, model
   resolution, availability checks, and `generateJson(...)` options unchanged.
4. Update `loopDetectionService.test.ts` mocks only if TypeScript requires the
   new local contract shape.
5. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for
   `services/loopDetectionService.ts + config/agent-loop-context.ts`.

## Next Step

- Start this product slice and localize the `services/loopDetectionService.ts`
  context type surface. Do not edit `core/client.ts`, `core/geminiChat.ts`,
  `core/baseLlmClient.ts`, `packages/core/src/agents/generalist-agent.ts`,
  subagent/browser runtime, scheduler runtime, or MCP runtime.

## Validation

- validated for current loop detection context contract handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `30` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target services/loopDetectionService.ts+config/agent-loop-context.ts --target services/loopDetectionService.ts+core/client.ts --target services/loopDetectionService.ts --target tools/tool-registry.ts+config/config.ts --target core/baseLlmClient.ts+config/config.ts --target config/config.ts+agents/subagent-tool.ts --top 12`
    exited 0 and reported
    `services/loopDetectionService.ts + config/agent-loop-context.ts`
    `matchingCount: 1`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/services/loopDetectionService.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/services/loopDetectionService.ts src/services/loopDetectionService.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `services/loopDetectionService.ts`:
    skipped for handoff-only rerank; current candidate evidence is nonzero and
    expected before implementation.
  - target-cycle circular zero-match evidence for
    `services/loopDetectionService.ts + config/agent-loop-context.ts`: skipped
    for handoff-only rerank; next product slice must record
    `matchingCycles: []`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected `services/loopDetectionService.ts` local context contract
  extraction as the next bounded product slice.
- rationale: It is a small non-Generalist/non-subagent seam with one direct
  agent-loop-context target cycle and a dedicated focused test file.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- If the loop-detection change expands into `core/client.ts`,
  `core/geminiChat.ts`, `core/baseLlmClient.ts`, or scheduler runtime behavior
  changes, discard and rerank rather than widening this slice.
