# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-04_EVENTS_MCP_CLIENT_LEAF.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-04_EVENTS_MCP_CLIENT_LEAF.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: none (preparing to extract `McpContext` to break
  `mcp-client.ts ↔ mcp-tool.ts` cycle)
- writable scope:
  - `packages/core/src/config/config.ts`
  - `packages/core/src/tools/mcp-client.ts`
  - `packages/core/src/tools/mcp-client.test.ts`
  - `packages/core/src/tools/mcp-context.ts` (new leaf)
  - `packages/core/src/tools/mcp-tool.ts`
  - `packages/core/src/tools/mcp-tool.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-04_MCP_CLIENT_TOOL_CYCLE.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - tests fail
  - build fails
  - eslint fails

## Candidate Analysis (2026-05-04 Rerank)

Live circular eval on 2026-05-04: 97 new cycles beyond baseline.

Rerank evidence:

- `npm run autoresearch:eval:circular`: exit 1 with the known branch-level
  advisory count: 97 new circular import cycles beyond baseline.
- Live madge strict check (`skipTypeImports:false`) returned
  `{"cycleCount":134}` and these target counts:
  - `tools/mcp-client.ts + tools/mcp-tool.ts`: 5 matching cycles.
  - `config/config.ts + telemetry/startupProfiler.ts`: 1 matching cycle.
  - `code_assist/admin/admin_controls.ts + config/config.ts`: 1 matching cycle.

### Safe-target ranking

| Rank | Candidate                                           | Hops | Expected Δ | Notes                                                                        |
| ---- | --------------------------------------------------- | ---- | ---------- | ---------------------------------------------------------------------------- |
| 1    | `tools/mcp-client.ts ↔ tools/mcp-tool.ts`          | 2    | −5         | Back-edge: `mcp-tool.ts` imports `type { McpContext }` from `mcp-client.ts`. |
| 2    | `config/config.ts ↔ telemetry/startupProfiler.ts`  | 2    | −1         | Back-edge: `import type { Config }` in flush() only.                         |
| 3    | `code_assist/admin_controls.ts ↔ config/config.ts` | 2    | −1         | Back-edge: `import type { Config }` in function sigs.                        |

Candidate 1 chosen: expected −5 new cycles; safe 2-node cycle.

### Cycle to break

`tools/mcp-client.ts ↔ tools/mcp-tool.ts` (2-node cycle). The actual back-edge
to remove: `tools/mcp-tool.ts` imports `type { McpContext }` from
`tools/mcp-client.ts`.

### Fix plan

1. Extract `McpContext` interface into a new file
   `packages/core/src/tools/mcp-context.ts`.
2. Update `packages/core/src/tools/mcp-client.ts` to import and re-export the
   interface from the extracted file, preserving existing public imports.
3. Update `packages/core/src/tools/mcp-tool.ts` to import `McpContext` from the
   new leaf file instead of `mcp-client.ts`.
4. Update `packages/core/src/config/config.ts` and direct tests if needed so
   type-only consumers that do not need the full MCP client runtime can import
   from the leaf file.
5. Validate with focused MCP client/tool tests, targeted eslint, core build,
   `npm run autoresearch:eval:circular`, and a live madge helper check proving
   `mcp-context.ts` has `matchingCycles: []`.

## What Changed

- Reranked the remaining circular-debt candidates from the clean tree after the
  MCP server status leaf extraction.
- Created this handoff for the next product slice: extracting `McpContext` from
  `mcp-client.ts` into a new leaf file.
- Recorded exact active scopes with `docs:start-slice` so the next agent does
  not need to reconstruct the writable set from prose.
- Moved scratch rerank outputs (`current_eval.txt`, `new_cycles.txt`) out of the
  worktree to `/tmp/gem-cli-rerank-scratch/`.

## Validation

- validated for current mcp-client/tool rerank handoff slice:
  - `npm run autoresearch:eval:circular`: exit 1 with the known branch-level
    advisory count: 97 new circular import cycles beyond baseline.
  - live madge strict candidate count check: exit 0; returned
    `{"cycleCount":134}` with `tools/mcp-client.ts + tools/mcp-tool.ts` at 5
    matching cycles, `config/config.ts + telemetry/startupProfiler.ts` at 1
    matching cycle, and `code_assist/admin/admin_controls.ts + config/config.ts`
    at 1 matching cycle.
  - `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-04_MCP_CLIENT_TOOL_CYCLE.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-04_MCP_CLIENT_TOOL_CYCLE.md --scope packages/core/src/config/config.ts --scope packages/core/src/tools/mcp-client.test.ts --scope packages/core/src/tools/mcp-client.ts --scope packages/core/src/tools/mcp-context.ts --scope packages/core/src/tools/mcp-tool.test.ts --scope packages/core/src/tools/mcp-tool.ts`:
    exit 0; refreshed generated process docs and recorded active slice scope.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-04_MCP_CLIENT_TOOL_CYCLE.md`:
    exit 0.

## Outcome

- decision: keep
- rationale: the selected `mcp-client.ts ↔ mcp-tool.ts` seam has the highest
  local expected impact among the cheap candidates and has a straightforward
  type-only leaf extraction path.

## Open Issues

- 97 new circular import cycles remain beyond baseline.
- The next product slice still needs to implement and validate the `McpContext`
  extraction.

## Next Step

- extract `McpContext` into a leaf file to break the
  `mcp-client.ts ↔ mcp-tool.ts` cycle.
