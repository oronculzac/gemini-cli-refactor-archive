# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-12_BASE_LLM_CLIENT_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-12_BASE_LLM_CLIENT_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type dependency in
  `core/localLiteRtLmClient.ts` with a local LiteRT config contract
- writable scope:
  - `packages/core/src/core/localLiteRtLmClient.ts`
  - `packages/core/src/core/localLiteRtLmClient.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-12_LOCAL_LITERT_LM_CLIENT_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused `localLiteRtLmClient` tests fail for slice-introduced reasons
  - touched package build or targeted eslint fails for slice-introduced reasons
  - live madge still shows `config/config.ts + core/localLiteRtLmClient.ts` in a
    cycle after the slice
  - the slice edits `core/client.ts`, MCP runtime files, `config/config.ts`, or
    `packages/core/src/agents/generalist-agent.ts`
  - the slice changes LiteRT host/model resolution, GoogleGenAI construction,
    JSON parsing, reminder insertion, abort-signal forwarding, or error behavior

## Candidate Analysis

Fresh clean-tree target probe after the base-LLM client config slice:

- command:
  `npm run docs:rerank-circular -- --target config/config.ts+core/localLiteRtLmClient.ts --target core/localLiteRtLmClient.ts --top 25`
- result: `3` live madge cycles.
- `config/config.ts + core/localLiteRtLmClient.ts`: `matchingCount: 1`.
- `core/localLiteRtLmClient.ts`: `matchingCount: 1`.

Rationale:

- `core/localLiteRtLmClient.ts` imports concrete `Config` only for constructor
  typing.
- The implementation only needs `getGemmaModelRouterSettings()` to read the
  classifier host/model.
- A local structural contract should remove the direct type edge without
  changing LiteRT runtime behavior.

## Fix Plan

1. Add a local `LocalLiteRtLmClientConfig` contract in
   `core/localLiteRtLmClient.ts` with only `getGemmaModelRouterSettings()`.
2. Replace the concrete `Config` constructor type with the local contract.
3. Update `localLiteRtLmClient.test.ts` mock typing to use the local contract.
4. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `config/config.ts + core/localLiteRtLmClient.ts`.

## Next Step

- Implement and validate the `LocalLiteRtLmClientConfig` slice, then commit and
  rerank from a clean tree.

## Validation

- pending for current local litert lm client config handoff.

## What Changed

- Created this handoff and scoped the next one-cycle config/core seam.
- No product files have been edited yet in this handoff.

## Outcome

- pending.

## Open Issues

- `config/config.ts` remains involved in `3` live cycles before this slice.
- Remaining cycle candidates after this slice are expected to include
  `core/client.ts` and the MCP/tool-registry chain.
