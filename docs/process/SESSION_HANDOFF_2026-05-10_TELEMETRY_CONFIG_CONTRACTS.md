# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_TOOL_OUTPUT_MASKING_TELEMETRY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_TOOL_OUTPUT_MASKING_TELEMETRY.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: remove concrete `Config` type imports from the
  telemetry logger/metrics layer so telemetry no longer points back at the
  config hub
- writable scope:
  - `packages/core/src/telemetry/types.ts`
  - `packages/core/src/telemetry/loggers.ts`
  - `packages/core/src/telemetry/metrics.ts`
  - `packages/core/src/telemetry/loggers.test.ts`
  - `packages/core/src/telemetry/metrics.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_TELEMETRY_CONFIG_CONTRACTS.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused telemetry tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `telemetry/loggers.ts + config/config.ts` or
    `telemetry/metrics.ts + config/config.ts` in a cycle
  - the slice changes telemetry event payloads, clearcut/OTLP emission behavior,
    metric names, metric attributes, buffering behavior, or runtime telemetry
    enablement
  - the slice edits `config/config.ts`, `core/contentGenerator.ts`,
    `core/loggingContentGenerator.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler, or MCP runtime

## Candidate Analysis

Clean rerank after the tool-output-masking telemetry slice reports `34` live
madge cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 15`; broad
  subagent/browser runtime chain, reserve for deliberate runtime extraction.
- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`; MCP
  runtime surface, reserve for deliberate MCP extraction.
- scheduler hook/tool-executor pairs: each `matchingCount: 2`; reserve for a
  deliberate scheduler-runtime slice.

Selected probe:

- `core/client.ts + core/contentGenerator.ts`: `matchingCount: 2`.
- `core/contentGenerator.ts + core/loggingContentGenerator.ts`:
  `matchingCount: 2`.
- `core/loggingContentGenerator.ts + telemetry/loggers.ts`: `matchingCount: 2`.

Cause:

- `telemetry/loggers.ts` and `telemetry/metrics.ts` still type-import concrete
  `Config` from `config/config.ts`.
- `telemetry/types.ts` already has a structural telemetry-facing config shape
  used by event attributes, but it is local-only.
- Exporting/reusing a telemetry config contract should remove the
  telemetry-to-config type edge without moving runtime ownership or changing
  logging behavior.

## Fix Plan

1. Export the existing telemetry-facing config shape from `telemetry/types.ts`
   as a named type, keeping its method surface unchanged unless build requires a
   strictly behavior-equivalent correction.
2. Replace `import type { Config } from '../config/config.js'` in
   `telemetry/loggers.ts` with the telemetry contract type.
3. Replace `import type { Config } from '../config/config.js'` in
   `telemetry/metrics.ts` with the telemetry contract type or a narrower local
   metrics contract if build proves the existing contract is too broad.
4. Keep all telemetry function names, event construction, metric names, clearcut
   calls, OTLP log records, and buffering behavior unchanged.
5. Update tests only if their type fixtures need to reference the exported
   contract.
6. Verify focused telemetry tests, build, eslint, circular advisory, and
   zero-match evidence for the direct telemetry/config targets and the
   content-generator/logging path.

## Next Step

- Start this product slice, replace telemetry concrete `Config` imports with a
  telemetry-local contract, and close it out. Do not edit
  `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
  scheduler, MCP runtime, `core/contentGenerator.ts`, or
  `core/loggingContentGenerator.ts`.

## Validation

- validated for current telemetry config contracts handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `34` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target core/client.ts+core/contentGenerator.ts --target core/contentGenerator.ts+core/loggingContentGenerator.ts --target core/loggingContentGenerator.ts+telemetry/loggers.ts --target core/client.ts+core/geminiChat.ts --target scheduler/scheduler.ts+scheduler/hook-utils.ts --target scheduler/scheduler.ts+scheduler/tool-executor.ts --target config/config.ts+tools/mcp-client-manager.ts --target config/config.ts+agents/subagent-tool.ts --top 12`
    exited 0 and reported
    `core/loggingContentGenerator.ts + telemetry/loggers.ts` `matchingCount: 2`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/telemetry/loggers.test.ts src/telemetry/metrics.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/telemetry/types.ts src/telemetry/loggers.ts src/telemetry/metrics.ts src/telemetry/loggers.test.ts src/telemetry/metrics.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `telemetry/loggers.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `telemetry/loggers.ts + config/config.ts`: skipped for handoff-only rerank;
    next product slice must record `matchingCycles: []`.
  - target-cycle circular zero-match evidence for
    `telemetry/metrics.ts + config/config.ts`: skipped for handoff-only rerank;
    next product slice must record `matchingCycles: []`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected telemetry config contract localization as the next bounded
  product slice.
- rationale: The current prompt still pointed at an already-committed slice.
  This handoff turns the post-commit rerank into a concrete next target and
  avoids broad subagent/browser, scheduler, MCP, and Generalist seams.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- If telemetry contract export starts to sprawl into behavior changes, discard
  and rerank rather than editing the config or content-generator hubs.
