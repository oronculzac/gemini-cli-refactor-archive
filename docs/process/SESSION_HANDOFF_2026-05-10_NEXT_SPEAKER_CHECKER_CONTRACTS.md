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

- Commit this validated next-speaker checker contract slice, then rerank the
  next candidate from a clean tree. Do not edit `core/baseLlmClient.ts`,
  `core/geminiChat.ts`, `core/client.ts`,
  `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
  scheduler runtime, or MCP runtime as part of this slice.

## Validation

- validated for current next speaker checker contract handoff:
  - command: `git status --short --branch` exited 0 with only
    `packages/core/src/utils/nextSpeakerChecker.ts` dirty on
    `codex/refactor/main`.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/nextSpeakerChecker.test.ts --coverage.enabled=false`
    exited 0; `12` tests passed.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/nextSpeakerChecker.ts src/utils/nextSpeakerChecker.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `39 new circular import cycle(s) detected beyond baseline`
    from existing broad runtime/config debt outside this slice.
  - helper-name circular evidence for `utils/nextSpeakerChecker.ts`: live madge
    helper check returned
    `{"target":"utils/nextSpeakerChecker.ts","cycleCount":30,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`: live madge helper
    check returned
    `{"target":"utils/nextSpeakerChecker.ts + core/baseLlmClient.ts","cycleCount":30,"matchingCount":0,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `utils/nextSpeakerChecker.ts + core/geminiChat.ts`: live madge helper check
    returned
    `{"target":"utils/nextSpeakerChecker.ts + core/geminiChat.ts","cycleCount":30,"matchingCount":0,"matchingCycles":[]}`.

## What Changed

- Updated `packages/core/src/utils/nextSpeakerChecker.ts`.
- Removed direct type imports of `GeminiChat` from `core/geminiChat.js` and
  `BaseLlmClient` from `core/baseLlmClient.js`.
- Added local `ChatHistoryProvider` and `BaseLlmClientContract` structural
  contracts for the exact surfaces used by `checkNextSpeaker(...)`.
- Retyped `checkNextSpeaker(...)` parameters to the local contracts.
- Kept prompt text, response schema, immediate function-response/filler-message
  behavior, `generateJson(...)` options, and warning behavior unchanged.

## Outcome

- decision: Keep and commit the next-speaker checker contract slice.
- rationale: The concrete chat/base-LLM type edges are gone, focused
  tests/build/lint pass, and scoped circular evidence shows zero remaining
  matches for `utils/nextSpeakerChecker.ts + core/baseLlmClient.ts`.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- `npm run autoresearch:eval:circular` still reports
  `39 new circular import cycle(s) detected beyond baseline`; treat that as
  existing branch-level debt and keep using scoped target checks for these
  narrow contract slices.
- Workflow friction observed in this slice:
  - `GeminiChat.getHistory(...)` returns a readonly history array, so the local
    `ChatHistoryProvider` contract must return `readonly Content[]`.
  - Staging failed in the external session because the environment could not
    create `.git/index.lock`; staged closeout needs a normal or escalated
    `git add`.
  - The live madge total stayed at `30` cycles even after the scoped target
    cycle was eliminated; the useful proof for this slice is the target
    `matchingCycles: []` evidence.
