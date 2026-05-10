# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_LOGGING_CONTENT_GENERATOR_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_LOGGING_CONTENT_GENERATOR_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `core/contentGenerator.ts + config/config.ts` cycle by replacing concrete
  `Config` type usage in `contentGenerator.ts` with local factory contracts
- writable scope:
  - `packages/core/src/core/contentGenerator.ts`
  - `packages/core/src/core/contentGenerator.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_CONTENT_GENERATOR_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused content generator tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `core/contentGenerator.ts + config/config.ts` in a
    cycle after the contract replacement
  - the slice changes auth selection, API key loading, endpoint/header
    construction, user-agent construction, model resolution behavior, fake
    response handling, recording wrapper behavior, or logging wrapper behavior
  - the slice edits `config/config.ts`, code-assist runtime behavior, telemetry
    logger/metrics implementations,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler, or MCP runtime

## Candidate Analysis

Clean rerank after the LoggingContentGenerator config slice reports `36` live
madge cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/agent-loop-context.ts + core/client.ts`: broad core runtime chain;
  avoid as a first cut unless a deliberate core-runtime extraction is selected.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.

Selected probe:

- `core/contentGenerator.ts + config/config.ts`: `matchingCount: 1`,
  `matchingCycles` contains the path
  `config/config.ts -> agents/registry.ts -> agents/generalist-agent.ts -> config/agent-loop-context.ts -> core/client.ts -> core/contentGenerator.ts`.

Cause:

- `contentGenerator.ts` type-imports concrete `Config` from `config/config.ts`
  for `createContentGeneratorConfig(...)` and `createContentGenerator(...)`.
- The module directly uses a smaller factory surface:
  - `getProxy()` for `createContentGeneratorConfig(...)`.
  - fake/recording response fields, model/client getters, Gemini 3.1 capability
    gates, usage-statistics flag, Code Assist config surface, model-capability
    surface, and the logging wrapper config surface for
    `createContentGenerator(...)`.
- A local factory config contract should remove the config hub type edge without
  changing behavior.

## Fix Plan

1. Add local config contracts in `contentGenerator.ts` for the two factory
   boundaries:
   - `createContentGeneratorConfig(...)` needs only `getProxy()`.
   - `createContentGenerator(...)` should compose the existing local surfaces
     needed by Code Assist, model resolution, and `LoggingContentGenerator`.
2. Replace the concrete `Config` import and parameter types with those local
   contracts.
3. Keep all factory logic unchanged: auth selection, API key loading,
   user-agent/header assembly, model resolution, fake/recording wrappers, and
   logging wrapper construction.
4. Update `contentGenerator.test.ts` mocks only as needed for the new local
   contracts.
5. Verify focused tests, build, eslint, circular advisory, and target zero-match
   evidence.

## Next Step

- Start this product slice, implement the local content generator factory config
  contracts, and close it out. Do not edit
  `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current content generator config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `36` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target core/contentGenerator.ts+config/config.ts --target context/chatCompressionService.ts+config/config.ts --target telemetry/loggers.ts+config/config.ts --target telemetry/metrics.ts+config/config.ts --target config/config.ts+tools/mcp-client-manager.ts --top 12`
    exited 0 and reported `core/contentGenerator.ts + config/config.ts`
    `matchingCount: 1`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/core/contentGenerator.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/core/contentGenerator.ts src/core/contentGenerator.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `core/contentGenerator.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `core/contentGenerator.ts + config/config.ts`: skipped for handoff-only
    rerank; current candidate evidence is nonzero and expected before
    implementation.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected the `contentGenerator.ts` local-config contract as the next
  small product slice.
- rationale: It is a single target-cycle candidate with clear direct tests and
  avoids the broad subagent/browser, Generalist/registry, scheduler, and MCP
  runtime chains.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- Do not edit telemetry logger or metrics implementations in this slice; this is
  a local factory type-boundary change only.
