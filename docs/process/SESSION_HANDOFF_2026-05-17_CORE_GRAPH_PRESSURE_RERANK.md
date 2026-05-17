# Session Handoff: Core Graph Pressure Rerank

## Current Slice

Run a process-only core graph-pressure rerank after parking the terminal
lifecycle lane. Refresh the current runtime-hub evidence, classify the remaining
high-risk core seams, and select the next grouped product candidate only if the
evidence shows a safe owner boundary.

## Status

Ready.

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

Not started.

## Validation

Not run.

## Workflow Friction

None yet.

## Outcome

Pending.

## Open Issues

- The current safest grouped core product seam is unknown until fresh graph
  evidence is collected.

## Next Step

Run the process-only core graph-pressure rerank from
`docs/process/NEXT_SESSION_PROMPT.md`, classify the current runtime/tool graph,
and either create one explicit grouped product handoff or park blocked seams
with recorded evidence.
