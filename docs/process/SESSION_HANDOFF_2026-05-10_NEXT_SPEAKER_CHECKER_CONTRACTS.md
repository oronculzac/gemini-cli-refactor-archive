# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_GENERATE_CONTENT_RESPONSE_UTILS_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_GENERATE_CONTENT_RESPONSE_UTILS_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace direct type imports from
  `utils/nextSpeakerChecker.ts` to core chat/client classes with local
  structural contracts
- writable scope:
  - `packages/core/src/utils/nextSpeakerChecker.ts`
  - `packages/core/src/utils/nextSpeakerChecker.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_NEXT_SPEAKER_CHECKER_CONTRACTS.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused next-speaker checker tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`
    in a cycle
  - the slice changes next-speaker prompt text, response schema, immediate
    function-response/filler-message behavior, generateJson call options, or
    warning behavior
  - the slice edits `core/baseLlmClient.ts`, `core/geminiChat.ts`,
    `core/client.ts`, `config/config.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler runtime, or MCP runtime

## Candidate Analysis

Clean rerank after the generate-content-response utility slice reports `30` live
madge cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 15`; broad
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

- `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`: `matchingCount: 1`.
- `utils/nextSpeakerChecker.ts + core/geminiChat.ts`: `matchingCount: 0`, but
  `utils/nextSpeakerChecker.ts` still imports the concrete chat type directly.

Cause:

- `utils/nextSpeakerChecker.ts` imports concrete `GeminiChat` and
  `BaseLlmClient` types.
- The function only needs:
  - a chat-like object with `getHistory(curated?: boolean)`.
  - a base-LLM-like object with `generateJson(...)`.
- Local structural contracts should remove the utility-to-core class type edge
  without changing next-speaker behavior or touching `core/client.ts`.

## Fix Plan

1. Add local structural contracts in `utils/nextSpeakerChecker.ts` for the chat
   history reader and generateJson caller.
2. Replace the `GeminiChat` and `BaseLlmClient` type imports and update
   `checkNextSpeaker(...)` parameters to the local contracts.
3. Keep prompt text, response schema, immediate response rules, `generateJson`
   options, and warning behavior unchanged.
4. Update `nextSpeakerChecker.test.ts` only if TypeScript requires mock typing
   changes.
5. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`.

## Next Step

- Start this product slice and localize the `utils/nextSpeakerChecker.ts`
  chat/base-LLM type surface. Do not edit `core/baseLlmClient.ts`,
  `core/geminiChat.ts`, `core/client.ts`,
  `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
  scheduler runtime, or MCP runtime.

## Validation

- validated for current next speaker checker contract handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `30` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target utils/nextSpeakerChecker.ts+core/baseLlmClient.ts --target utils/nextSpeakerChecker.ts+core/geminiChat.ts --target utils/nextSpeakerChecker.ts --target core/baseLlmClient.ts+config/config.ts --target services/loopDetectionService.ts+config/agent-loop-context.ts --target tools/tool-registry.ts+config/config.ts --target config/config.ts+agents/subagent-tool.ts --top 12`
    exited 0 and reported `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`
    `matchingCount: 1`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/nextSpeakerChecker.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/nextSpeakerChecker.ts src/utils/nextSpeakerChecker.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `utils/nextSpeakerChecker.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`: skipped for
    handoff-only rerank; next product slice must record `matchingCycles: []`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected `utils/nextSpeakerChecker.ts` local contract extraction as
  the next bounded product slice.
- rationale: It is a small non-Generalist/non-subagent seam with one direct
  base-LMM target cycle and a direct focused test file.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- If the checker change expands into `core/baseLlmClient.ts`,
  `core/geminiChat.ts`, `core/client.ts`, or scheduler runtime behavior changes,
  discard and rerank rather than widening this slice.
