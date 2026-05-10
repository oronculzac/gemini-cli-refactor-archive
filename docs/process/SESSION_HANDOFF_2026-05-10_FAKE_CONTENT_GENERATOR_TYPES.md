# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_TOOL_OUTPUT_MASKING_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_TOOL_OUTPUT_MASKING_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the 2-node
  `core/contentGenerator.ts + core/fakeContentGenerator.ts` cycle by retargeting
  `FakeContentGenerator`'s type-only `ContentGenerator` import to the existing
  leaf contract module
- writable scope:
  - `packages/core/src/core/fakeContentGenerator.ts`
  - `packages/core/src/core/fakeContentGenerator.test.ts`
  - `packages/core/src/core/contentGenerator.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_FAKE_CONTENT_GENERATOR_TYPES.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused fake/content generator tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `core/contentGenerator.ts + core/fakeContentGenerator.ts` in a cycle
  - live madge still shows `core/fakeContentGenerator.ts` in a cycle after the
    import retarget
  - the slice changes fake response parsing, response sequencing, response
    prototype restoration, or any runtime content-generator factory behavior
  - the slice edits `packages/core/src/agents/generalist-agent.ts`,
    subagent/browser runtime, scheduler, MCP, config runtime, or telemetry
    behavior

## Candidate Analysis

Clean rerank after the ToolOutputMaskingConfig slice reports `39` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: broad subagent/browser runtime
  chain; reserve for a deliberate runtime extraction slice.
- `config/config.ts + agents/registry.ts`: known Generalist/registry loop; do
  not retry as a narrow type-only or lazy dynamic-import seam.
- `config/agent-loop-context.ts + core/client.ts`: broad core runtime chain;
  avoid as a first cut unless a deliberate core-runtime extraction is selected.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface; reserve
  for a deliberate MCP extraction slice.
- telemetry logger/metrics seams remain shared telemetry surfaces; use the
  cheaper 2-node core type cycle first.

Selected probes:

- `core/contentGenerator.ts + core/fakeContentGenerator.ts`: `matchingCount: 1`
- `core/fakeContentGenerator.ts + core/contentGenerator.ts`: `matchingCount: 1`

Cause:

- `contentGenerator.ts` value-imports `FakeContentGenerator`.
- `fakeContentGenerator.ts` type-imports `ContentGenerator` from
  `contentGenerator.ts`, even though `ContentGenerator` already lives in the
  leaf module `contentGeneratorTypes.ts`.
- Retargeting the type import to `contentGeneratorTypes.ts` should remove the
  back edge without touching runtime behavior.

## Fix Plan

1. In `fakeContentGenerator.ts`, replace
   `import type { ContentGenerator } from './contentGenerator.js'` with an
   import from `./contentGeneratorTypes.js`.
2. Keep `FakeContentGenerator` runtime logic unchanged.
3. Run focused fake/content generator tests, build, eslint, autoresearch
   circular advisory, and live target zero-match evidence.

## Next Step

- Start this product slice, retarget the `ContentGenerator` type import in
  `fakeContentGenerator.ts`, and close it out. Do not edit
  `packages/core/src/agents/generalist-agent.ts`.

## Validation

- validated for current fake content generator type handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main`.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `39` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target telemetry/metrics.ts+config/config.ts --target telemetry/loggers.ts+telemetry/metrics.ts --target telemetry/loggers.ts+config/config.ts --target core/contentGenerator.ts+config/config.ts --target core/client.ts+core/contentGenerator.ts --target core/contentGenerator.ts+core/fakeContentGenerator.ts --target core/fakeContentGenerator.ts+core/contentGenerator.ts --target core/contentGenerator.ts+core/loggingContentGenerator.ts --target config/config.ts+tools/mcp-client-manager.ts --top 12`
    exited 0 and reported `matchingCount: 1` for
    `core/contentGenerator.ts + core/fakeContentGenerator.ts` and
    `core/fakeContentGenerator.ts + core/contentGenerator.ts`.
  - focused test command/result: skipped for handoff-only rerank; next product
    slice must run
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/core/fakeContentGenerator.test.ts src/core/contentGenerator.test.ts --coverage.enabled=false`.
  - touched package build command/result: skipped for handoff-only rerank; next
    product slice must run `npm run build --workspace @google/gemini-cli-core`.
  - targeted eslint command/result: skipped for handoff-only rerank; next
    product slice must run
    `npm --workspace @google/gemini-cli-core exec -- eslint src/core/fakeContentGenerator.ts src/core/fakeContentGenerator.test.ts src/core/contentGenerator.test.ts --max-warnings 0`.
  - circular advisory command/result: skipped for handoff-only rerank; next
    product slice must run `npm run autoresearch:eval:circular` and record the
    exact `new circular import cycle(s) detected beyond baseline` result.
  - helper-name circular evidence for `core/fakeContentGenerator.ts`: skipped
    for handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.
  - target-cycle circular zero-match evidence for
    `core/contentGenerator.ts + core/fakeContentGenerator.ts`: skipped for
    handoff-only rerank; current candidate evidence is nonzero and expected
    before implementation.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited yet.

## Outcome

- decision: Selected the `fakeContentGenerator.ts` type-import retarget as the
  next small product slice.
- rationale: It is a one-edge, behavior-preserving import retarget to an
  existing leaf type module and avoids broad runtime chains.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, and MCP
  manager seam for deliberate runtime extraction slices.
- Do not expand this slice into `contentGenerator.ts` factory behavior; only the
  `fakeContentGenerator.ts` type import should move.
