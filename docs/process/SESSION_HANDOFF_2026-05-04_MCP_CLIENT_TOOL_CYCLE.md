# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-04_EVENTS_MCP_CLIENT_LEAF.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-04_EVENTS_MCP_CLIENT_LEAF.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: extract `McpContext` from `mcp-client.ts` into a
  new leaf file `tools/mcp-context.ts` and redirect `mcp-tool.ts` and
  `config/config.ts` imports to that leaf.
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
- Created `packages/core/src/tools/mcp-context.ts` as a leaf file containing the
  `McpContext` interface (imports only `EnvironmentSanitizationConfig` from
  `services/environmentSanitization.ts`, which is itself a zero-import leaf).
- Removed inline `McpContext` definition from `mcp-client.ts`; added import and
  re-export from the leaf to preserve public API.
- Updated `mcp-tool.ts` to import `McpContext` from the leaf instead of
  `mcp-client.ts`, removing the `mcp-tool.ts → mcp-client.ts` back-edge.
- Updated `config/config.ts` to import `McpContext` from the leaf.

## Validation

- validated for current mcp-context leaf extraction:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/mcp-client.test.ts src/tools/mcp-tool.test.ts --coverage.enabled=false`:
    exit 0; 2 test files, 128 tests passed.
  - `npm exec -- eslint packages/core/src/tools/mcp-context.ts packages/core/src/tools/mcp-client.ts packages/core/src/tools/mcp-tool.ts packages/core/src/config/config.ts --max-warnings 0`:
    exit 0.
  - `npm run build --workspace @google/gemini-cli-core`: exit 0.
  - circular advisory with a new-cycle metric:
    - `npm run autoresearch:eval:circular` exit 1 with updated count:
    - 93 new cycles beyond baseline (down from 97; −4 eliminated)
  - helper-name circular zero-match evidence: live madge helper check returned
    `{"target":"tools/mcp-context.ts","cycleCount":130,"matchingCycles":[],"matchingCount":0}`.
  - back-edge circular zero-match evidence: the same live madge check returned
    `{"target":"tools/mcp-client.ts + tools/mcp-tool.ts","cycleCount":130,"matchingCycles":[],"matchingCount":0}`.

## Outcome

- decision: keep
- rationale: the `mcp-tool.ts → mcp-client.ts` type-import back-edge is
  eliminated. `mcp-context.ts` imports only from
  `services/environmentSanitization.ts` (itself a zero-import leaf), so no new
  cycles are introduced. 4 new cycles eliminated (97→93).

## Open Issues

- 93 new circular import cycles remain beyond baseline; continue reducing.
- Next ranked candidates:
  - `config/config.ts ↔ telemetry/startupProfiler.ts` (2-node, expected −1)
  - `code_assist/admin_controls.ts ↔ config/config.ts` (2-node, expected −1)

## Next Step

- rerank the next circular-debt candidate from a clean tree.
