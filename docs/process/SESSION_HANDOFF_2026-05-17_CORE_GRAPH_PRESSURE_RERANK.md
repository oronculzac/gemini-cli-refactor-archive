# Session Handoff: Core Graph Pressure Rerank

## Current Slice

Run a process-only core graph-pressure rerank after parking the terminal
lifecycle lane. Refresh the current runtime-hub evidence, classify the remaining
high-risk core seams, and select the next grouped product candidate only if the
evidence shows a safe owner boundary.

## Status

Completed.

## Context

The terminal lifecycle lane is parked. The next work should return to the main
Phase 2/3 objective: reducing graph pressure around `packages/core`, especially
runtime/tool boundaries that still route through broad owners such as
`tools.ts`, `memoryTool.ts`, `modifiable-tool.ts`, `tool-registry.ts`, and
adjacent scheduler/runtime files.

Prior attempts showed that small helper moves can look safe but still create
cycles through `config.ts`, `index.ts`, scheduler paths, or tool runtime
barrels. This pass should therefore rerank the current graph before starting any
product edit, and it should group related core seams instead of selecting
another tiny one-off helper by convenience.

## Goal

- Generate fresh runtime-hub and circular evidence for the current core graph.
- Classify the top remaining pressure around `tools.ts`, `memoryTool.ts`,
  `modifiable-tool.ts`, `tool-registry.ts`, and scheduler/tool-runtime edges.
- Decide whether a grouped, behavior-preserving core product slice is safe.
- If no safe product slice is clear, close this as process-only with a concrete
  parked/next-candidate rationale.

## Allowed Product Scope

Read-only for this audit:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/tools/tool-registry.ts`
- `packages/core/src/tools/memory-public.ts`
- `packages/core/src/tools/memory-file-config.ts`
- `packages/core/src/tools/memory-paths.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/tools/tool-execution-options.ts`
- `packages/core/src/scheduler/tool-executor.ts`
- `packages/core/src/scheduler/tool-modifier.ts`
- `packages/core/src/core/coreToolHookTriggers.ts`
- `packages/core/src/test-utils/mock-tool.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`

## Explicit Non-Scope

- Do not edit product code in this slice.
- Do not touch CLI terminal rendering/lifecycle files.
- Do not edit auth, policy, sandbox, trust, MCP behavior, browser agents,
  package-management files, VSCode companion files, protected surfaces, or
  `docs/refactor/**`.
- Do not retry previously blocked seams unchanged.

## Required Implementation Notes

- Start from `node scripts/autoresearch/eval/map-tools-hub.js` and live circular
  rerank evidence, not memory of old maps.
- Define discard criteria before recommending any product follow-up.
- Prefer grouped candidates that reduce an ownership boundary, not single-helper
  moves that only relocate code.
- If a product follow-up is selected, create a new handoff with explicit product
  writable scope; do not implement it in this audit slice.

## Discard Criteria

Discard any product follow-up candidate if it would:

- add new cycles beyond baseline;
- require new dependencies through `config.ts` or `index.ts`;
- expand into auth, policy, sandbox, trust, MCP, browser, VSCode, or package
  management behavior;
- require changing package-public compatibility exports before an explicit
  breaking-change lane;
- repeat a seam already recorded as blocked without a changed graph condition.

## Required Validation

- `node scripts/autoresearch/eval/map-tools-hub.js`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --target tools/tool-registry.ts --target scheduler/tool-executor.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`

If a follow-up product handoff is created, validate and commit that setup in a
separate process-only commit.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only audit results as
  `docs(process): rerank core graph pressure`.

## What Changed

Core graph-pressure rerank completed as process-only classification.

- Refreshed tools-hub import evidence with
  `node scripts/autoresearch/eval/map-tools-hub.js` (current hub import map:
  `tools.ts` has 49 exports and 36 direct importing files).
- `tools.ts` runtime-hub concentration remains high: the live map shows broad
  direct consumers of runtime-owned exports, with `BaseToolInvocation`
  (value=33) and `isTool` (value=2) as the principal fan-in signals.
- No product files were edited because this pass was process-only.

## Validation

- validated for current core graph-pressure rerank:
  - `node scripts/autoresearch/eval/map-tools-hub.js`:
    - Hub: `packages/core/src/tools/tools.ts`
    - Export count: 49
    - Direct importing files: 36
    - Direct consumer summary: `BaseToolInvocation` value=33, `isTool` value=2.
  - `npm run build --workspace @google/gemini-cli-core`: PASS.
  - `npm run autoresearch:eval:circular`: PASS, no circular imports found; 0 new
    circular import cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --target tools/tool-registry.ts --target scheduler/tool-executor.ts --top 25`:
    PASS, cycleCount: 0.
    - `tools/tools.ts`: matchingCount: 0, matchingCycles: [].
    - `tools/memoryTool.ts`: matchingCount: 0, matchingCycles: [].
    - `tools/modifiable-tool.ts`: matchingCount: 0, matchingCycles: [].
    - `tools/tool-registry.ts`: matchingCount: 0, matchingCycles: [].
    - `scheduler/tool-executor.ts`: matchingCount: 0, matchingCycles: [].
  - helper-name circular evidence skipped: no new helper/source file was added.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`:
    PASS.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`:
    PASS, sourceMode: dirty, Process Workflow group only, no product scope
    drift.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_CORE_GRAPH_PRESSURE_RERANK.md`:
    PASS using staged files.

## Workflow Friction

High fan-in remains on `tools.ts` exports and the remaining pressure is
entangled with clusters that require broader ownership to separate safely (tool
registration, agent/subagent wrappers, MCP/tool discovery behavior, and
scheduler/tool-runtime hooks), which are all out of bounds for this process-only
lane.

## Outcome

Parked. No grouped core product follow-up is identified in this pass.

## Open Issues

- The highest-risk seams remain coupled across `tools.ts`, `tool-registry.ts`,
  and agent/subagent/browser/MCP runtime clusters; this requires a broader seam
  redesign to isolate any coherent extraction safely.

## Next Step

Keep core graph-pressure work parked pending a broader ownership redesign;
continue to the next lane in the active handoff sequence using
`docs/process/NEXT_SESSION_PROMPT.md`.
