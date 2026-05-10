# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_CHAT_RECORDING_CONTEXT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_CHAT_RECORDING_CONTEXT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `utils/environmentContext.ts + config/config.ts` cycle by replacing the
  concrete `Config` helper parameter type with a narrow local environment
  context contract
- writable scope:
  - `packages/core/src/utils/environmentContext.ts`
  - `packages/core/src/utils/environmentContext.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_ENVIRONMENT_CONTEXT_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused environment context tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/environmentContext.ts + config/config.ts` in a
    cycle
  - live madge still shows
    `context/chatCompressionService.ts + utils/environmentContext.ts` in a cycle
    after the local context replacement
  - the slice changes initial chat history ordering, directory tree inclusion,
    JIT-vs-environment memory selection, temp-dir rendering, platform/date text,
    or folder-structure collection behavior
  - the slice weakens `utils/environmentContext.ts` to `any`
  - the slice edits `context/chatCompressionService.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler, MCP, core client runtime code, or telemetry logger behavior

## Candidate Analysis

Clean rerank after the ChatRecordingContext slice reports `41` live madge cycles
from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `core/client.ts + context/chatCompressionService.ts`: broad core/chat
  compression seam; do not repeat the bad config weakening approach.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.
- telemetry logger/config seams are broader shared surfaces; use this local
  environment context seam first.

Selected probes:

- `utils/environmentContext.ts + config/config.ts`: `matchingCount: 1`
- `context/chatCompressionService.ts + utils/environmentContext.ts`:
  `matchingCount: 1`, same cycle surface

Cause:

- `environmentContext.ts` imports concrete `Config` only for helper parameter
  types, but it uses a smaller surface:
  - workspace directory list
  - file service for folder structure
  - include-directory-tree flag
  - storage project temp dir
  - JIT context flag
  - session/environment memory getters
- A local `EnvironmentContextConfig` contract should remove the
  `utils/environmentContext.ts -> config/config.ts` type edge without changing
  environment prompt content.

## Fix Plan

1. Add/export local environment context contracts in `environmentContext.ts` for
   only the config surface used by `getDirectoryContextString(...)`,
   `getEnvironmentContext(...)`, and `getInitialChatHistory(...)`.
2. Replace concrete `Config` parameter types with those local contracts.
3. Update `environmentContext.test.ts` to use the local contract instead of
   concrete `Config` casts.
4. Keep behavior unchanged; this is a type boundary slice only.
5. Verify focused environment context tests, chat-compression focused coverage,
   build, eslint, autoresearch circular advisory, and live target zero-match
   evidence.

## Next Step

- Start this product slice, implement the local environment context contract,
  and close it out. Do not edit `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current environment context config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `41` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target utils/environmentContext.ts+config/config.ts --target context/chatCompressionService.ts+utils/environmentContext.ts --target context/toolOutputMaskingService.ts+config/config.ts --target core/client.ts+context/toolOutputMaskingService.ts --target telemetry/metrics.ts+config/config.ts --target telemetry/loggers.ts+telemetry/metrics.ts --target telemetry/loggers.ts+config/config.ts --target core/client.ts+core/fakeContentGenerator.ts --target core/client.ts+core/recordingContentGenerator.ts --target config/config.ts+tools/mcp-client-manager.ts --top 12`
    exited 0 and reported `matchingCount: 1` for
    `utils/environmentContext.ts + config/config.ts` and
    `context/chatCompressionService.ts + utils/environmentContext.ts`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/environmentContext.test.ts src/context/chatCompressionService.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/utils/environmentContext.ts src/utils/environmentContext.test.ts src/context/chatCompressionService.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `utils/environmentContext.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `utils/environmentContext.ts + config/config.ts`: skipped for handoff-only
    rerank; current candidate evidence is nonzero and expected before
    implementation.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected `utils/environmentContext.ts` local-contract extraction as
  the next small product slice.
- rationale: It is a narrow helper type boundary with clear behavioral tests and
  avoids the previous bad approach of weakening this file to `any`.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; this slice must
  use a concrete local contract.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
