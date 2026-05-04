# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-03_TOOL_NAMES_MCP_UTILS_REDIRECT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-03_TOOL_NAMES_MCP_UTILS_REDIRECT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: extract `MCPServerStatus` enum and introduce
  `McpClientLike` interface into a new leaf file `tools/mcp-server-status.ts`
  and redirect `utils/events.ts` to import from that leaf instead of
  `tools/mcp-client.ts`.
- hypothesis: `utils/events.ts` imports `type { McpClient }` from
  `tools/mcp-client.ts` (for the `McpClientUpdate` event payload type), while
  `tools/mcp-client.ts` imports indirectly through `tool-registry.ts` and back
  to `utils/events.ts`. Breaking the `events.ts → mcp-client.ts` type-import
  back-edge eliminates 11 new cycles. A zero-import leaf (`mcp-server-status.ts`
  has no internal imports) guarantees no sub-ring revelation.
- writable scope:
  - `packages/core/src/tools/mcp-server-status.ts` (new leaf file)
  - `packages/core/src/tools/mcp-client.ts` (remove inline MCPServerStatus,
    re-export from leaf)
  - `packages/core/src/utils/events.ts` (redirect import to leaf)
  - `packages/core/src/index.ts` (add targeted `export type { McpClientLike }`)
  - `packages/cli/src/ui/components/ConfigInitDisplay.tsx` (update import type)
  - generated `docs/process/*`
  - this handoff
- discard criteria:
  - mcp-client tests fail
  - targeted eslint fails
  - core build fails
  - live madge still reports `utils/events.ts -> tools/mcp-client.ts` cycle

## Candidate Analysis (2026-05-04)

Live circular eval on 2026-05-04: 108 new cycles beyond baseline (from previous
slice result).

### Safe-target ranking

| Rank | Candidate                                                  | Hops | Expected Δ | Notes                                                                                        |
| ---- | ---------------------------------------------------------- | ---- | ---------- | -------------------------------------------------------------------------------------------- |
| 1    | `tools/mcp-client.ts → tool-registry.ts → utils/events.ts` | 3    | −11        | Back-edge: `utils/events.ts (type)→ mcp-client.ts`; zero-import leaf guarantees no sub-rings |
| 2    | `config/config.ts ↔ telemetry/startupProfiler.ts`         | 2    | −1         | Back-edge: `import type { Config }` in flush() only                                          |
| 3    | `code_assist/admin_controls.ts ↔ config/config.ts`        | 2    | −1         | Back-edge: `import type { Config }` in function sigs                                         |

Candidate 1 chosen: expected −11 new cycles; zero-import leaf guarantees safety.

### Cycle to break

`tools/mcp-client.ts -> tools/tool-registry.ts -> utils/events.ts` (3-node
cycle, canonical form may be rotated/reversed). The actual back-edge to remove:
`utils/events.ts` imports `type { McpClient }` from `tools/mcp-client.ts`.

Confirmed back-edge: `utils/events.ts` line 9:

```ts
import type { McpClient } from '../tools/mcp-client.js';
```

Used in `CoreEvents` interface line 229:

```ts
[CoreEvent.McpClientUpdate]: Array<Map<string, McpClient> | never>;
```

### Fix plan

1. Create `packages/core/src/tools/mcp-server-status.ts` (zero-import leaf):
   ```ts
   export enum MCPServerStatus { ... }
   export type McpClientLike = { getStatus(): MCPServerStatus };
   ```
2. In `packages/core/src/tools/mcp-client.ts`:
   - Remove inline `MCPServerStatus` enum definition
   - Add `import { MCPServerStatus } from './mcp-server-status.js'`
   - Add `export { MCPServerStatus }`
3. In `packages/core/src/utils/events.ts`:
   - Change `import type { McpClient } from '../tools/mcp-client.js'`
   - To `import type { McpClientLike } from '../tools/mcp-server-status.js'`
   - Update `CoreEvents` interface to use `McpClientLike` instead of `McpClient`
4. In `packages/core/src/index.ts`:
   - Add `export type { McpClientLike } from './tools/mcp-server-status.js'`
   - Use targeted export (not `export *`) to avoid MCPServerStatus duplicate
5. In `packages/cli/src/ui/components/ConfigInitDisplay.tsx`:
   - Update import type from `McpClient` to `McpClientLike`

## What Changed

- Created `packages/core/src/tools/mcp-server-status.ts` as a zero-import leaf
  containing `MCPServerStatus` enum and `McpClientLike` interface (only the
  structural surface needed by `events.ts`).
- Removed inline `MCPServerStatus` definition from `mcp-client.ts`; re-exported
  from the new leaf to preserve public API.
- Changed `utils/events.ts` to import `McpClientLike` from the leaf instead of
  `McpClient` from `mcp-client.ts`, removing the cycle back-edge.
- Added targeted `export type { McpClientLike }` to `index.ts` (not `export *`)
  to avoid a duplicate MCPServerStatus export conflict.
- Updated `ConfigInitDisplay.tsx` in `packages/cli` to use `McpClientLike` type
  instead of `McpClient`.

## Validation

- validated for current mcp-server-status leaf extraction:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/mcp-client.test.ts --coverage.enabled=false`:
    exit 0; 1 test file, 101 tests passed.
  - `npm exec -- eslint packages/core/src/tools/mcp-server-status.ts packages/core/src/tools/mcp-client.ts packages/core/src/utils/events.ts packages/core/src/index.ts packages/cli/src/ui/components/ConfigInitDisplay.tsx --max-warnings 0`:
    exit 0.
  - `npm run build --workspace @google/gemini-cli-core`: exit 0.
  - `npm run build --workspace @google/gemini-cli`: exit 0.
  - circular advisory with a new-cycle metric:
    - `npm run autoresearch:eval:circular` exit 1 with the known branch-level
      advisory count: 97 new circular import cycles beyond baseline (down from
      108; −11 eliminated).
  - helper-name circular zero-match evidence: live madge helper check returned
    `{"target":"tools/mcp-server-status.ts","cycleCount":134,"matchingCycles":[],"matchingCount":0}`.
  - back-edge circular zero-match evidence: the same live madge check returned
    `{"target":"utils/events.ts + tools/mcp-client.ts","cycleCount":134,"matchingCycles":[],"matchingCount":0}`.

## Outcome

- decision: keep
- rationale: the `utils/events.ts → tools/mcp-client.ts` type-import back-edge
  is eliminated. `mcp-server-status.ts` is a true zero-import leaf (no internal
  imports), so no new cycles were introduced. 11 new cycles eliminated (108→97).

## Open Issues

- 97 new circular import cycles remain beyond baseline; continue reducing in
  separate targeted slices.
- Next ranked candidates:
  - `config/config.ts ↔ telemetry/startupProfiler.ts` (2-node, expected −1)
  - `code_assist/admin_controls.ts ↔ config/config.ts` (2-node, expected −1)

## Next Step

- rerank the next circular-debt candidate from a clean tree.
