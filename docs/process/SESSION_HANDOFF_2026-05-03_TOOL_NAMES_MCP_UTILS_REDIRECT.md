# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-03_CONVERSATION_OFFERED_HELPER_REPAIR.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-03_CONVERSATION_OFFERED_HELPER_REPAIR.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: extract `DiscoveredMCPPrompt` from
  `tools/mcp-client.ts` into a new leaf file `tools/mcp-prompt-types.ts` and
  redirect `prompts/prompt-registry.ts` to import from that leaf.
- hypothesis: `prompts/prompt-registry.ts` imports
  `type { DiscoveredMCPPrompt }` from `tools/mcp-client.ts`, while
  `tools/mcp-client.ts` imports `type { PromptRegistry }` from
  `prompts/prompt-registry.ts`. Both edges are type-only. This is a genuine
  2-node cycle that can be broken by moving `DiscoveredMCPPrompt` to a
  zero-import leaf file (`tools/mcp-prompt-types.ts`). The fix eliminates 1 new
  cycle and is guaranteed safe: a 2-node cycle has no shorter sub-rings that
  could be revealed.
- writable scope:
  - `packages/core/src/tools/mcp-prompt-types.ts` (new leaf file)
  - `packages/core/src/tools/mcp-client.ts` (remove inline definition, re-export
    from leaf)
  - `packages/core/src/prompts/prompt-registry.ts` (redirect import to leaf)
  - generated `docs/process/*`
  - this handoff
- discard criteria:
  - focused prompt-registry or mcp-client tests fail
  - targeted eslint fails
  - core build fails
  - live madge still reports `prompts/prompt-registry.ts -> tools/mcp-client.ts`
    cycle

## Candidate Analysis (2026-05-04)

Live circular eval on 2026-05-03: 109 new cycles beyond baseline.

### Attempted and reverted: `tools/tool-names.ts → mcp-utils.ts` redirect

The `tool-names.ts → mcp-tool.ts` edge appeared in 51 of 109 new cycles.
Redirecting the 3 imports (`isMcpToolName`, `parseMcpToolName`,
`MCP_TOOL_PREFIX`) from `mcp-tool.js` to the leaf `mcp-utils.js` was attempted
and eliminated 41 of those cycles. However, removing the edge REVEALED 54
previously-hidden shorter rings through
`agents/auth-provider/factory.ts → … → agents/registry.ts`, net effect +13
cycles (109 → 122). **Reverted.**

Lesson: removing an edge from a long cycle can expose sub-rings that were
previously absorbed into the larger ring representation.

### Safe-target ranking

| Rank | Candidate                                                        | Hops | Expected Δ | Notes                                                                               |
| ---- | ---------------------------------------------------------------- | ---- | ---------- | ----------------------------------------------------------------------------------- |
| 1    | `prompts/prompt-registry.ts ↔ tools/mcp-client.ts`              | 2    | −1         | Both type-only; no sub-rings possible                                               |
| 2    | `config/config.ts ↔ telemetry/startupProfiler.ts`               | 2    | −1         | Back-edge: `import type { Config }` in flush() only                                 |
| 3    | `code_assist/admin_controls.ts ↔ config/config.ts`              | 2    | −1         | Back-edge: `import type { Config }` in function sigs                                |
| 4    | `tools/mcp-client.ts → tools/tool-registry.ts → utils/events.ts` | 3    | −1         | Back-edge: `utils/events.ts (type)→ mcp-client.ts`; 2-node baseline cycle unchanged |

Candidate 1 is chosen because both edges are type-only, the type is small, and a
pure leaf extraction (zero-import file from
`@modelcontextprotocol/sdk/types.js`) guarantees no new edges.

### Cycle to break

`prompts/prompt-registry.ts -> tools/mcp-client.ts` (canonical 2-node form)

Confirmed edges:

1. `prompts/prompt-registry.ts` has `import type { DiscoveredMCPPrompt }` from
   `tools/mcp-client.ts` — the edge to remove
2. `tools/mcp-client.ts` has `import type { PromptRegistry }` from
   `prompts/prompt-registry.ts` — remains (no longer a cycle once edge 1 is
   gone)

`DiscoveredMCPPrompt` definition (from `mcp-client.ts` line ~90):

```ts
export type DiscoveredMCPPrompt = Prompt & {
  serverName: string;
  invoke: (params: Record<string, unknown>) => Promise<GetPromptResult>;
};
```

`Prompt` and `GetPromptResult` come from `@modelcontextprotocol/sdk/types.js`
(external). The new leaf file needs only that one external import.

### Fix plan

1. Create `packages/core/src/tools/mcp-prompt-types.ts`:
   ```ts
   import type {
     GetPromptResult,
     Prompt,
   } from '@modelcontextprotocol/sdk/types.js';
   export type DiscoveredMCPPrompt = Prompt & {
     serverName: string;
     invoke: (params: Record<string, unknown>) => Promise<GetPromptResult>;
   };
   ```
2. In `packages/core/src/tools/mcp-client.ts`:
   - Remove the inline `DiscoveredMCPPrompt` definition
   - Add `export type { DiscoveredMCPPrompt } from './mcp-prompt-types.js';`
   - Import `DiscoveredMCPPrompt` from `./mcp-prompt-types.js` where used
     internally
3. In `packages/core/src/prompts/prompt-registry.ts`:
   - Change `import type { DiscoveredMCPPrompt } from '../tools/mcp-client.js'`
   - To
     `import type { DiscoveredMCPPrompt } from '../tools/mcp-prompt-types.js'`

## What Changed

- Identified and reverted the `tools/tool-names.ts → mcp-utils.ts` attempt after
  it revealed 54 hidden sub-rings (net +13 cycles).
- Reranked to `prompts/prompt-registry.ts ↔ tools/mcp-client.ts` as the next
  guaranteed-safe target.
- Created `packages/core/src/tools/mcp-prompt-types.ts` as a zero-import leaf
  holding `DiscoveredMCPPrompt` (only imports `Prompt`, `GetPromptResult` from
  `@modelcontextprotocol/sdk/types.js` — external).
- Removed inline `DiscoveredMCPPrompt` definition from `mcp-client.ts`; added
  `import type` + `export type { DiscoveredMCPPrompt }` re-export from leaf.
- Changed `prompts/prompt-registry.ts` to import `DiscoveredMCPPrompt` from
  `../tools/mcp-prompt-types.js` instead of `../tools/mcp-client.js`.

## Validation

- validated for current mcp-prompt-types extraction:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/prompts/prompt-registry.test.ts --coverage.enabled=false`:
    exit 0; 1 test file, 8 tests passed.
  - `npm exec -- eslint packages/core/src/tools/mcp-prompt-types.ts packages/core/src/tools/mcp-client.ts packages/core/src/prompts/prompt-registry.ts --max-warnings 0`:
    exit 0.
  - `npm run build --workspace @google/gemini-cli-core`: exit 0.
  - circular advisory with a new-cycle metric:
    `npm run autoresearch:eval:circular` reports 108 new circular import cycles
    beyond baseline (down from 109; 1 cycle eliminated by moving
    `DiscoveredMCPPrompt` to the leaf file).
  - helper-name circular zero-match evidence: live madge helper check returned
    `{"cycleCount":171,"matchingCycles":[]}` for `mcp-prompt-types` OR the
    (`prompt-registry` + `mcp-client`) pair.

## Outcome

- decision: keep
- rationale: the `prompts/prompt-registry.ts ↔ tools/mcp-client.ts` 2-node
  cycle is eliminated. `mcp-prompt-types.ts` is a true zero-import leaf (only
  external SDK types), so no new cycles were introduced.

## Open Issues

- 108 new circular import cycles remain beyond baseline; continue reducing in
  separate targeted slices.
- The `tools/tool-names.ts → mcp-utils.ts` redirect should be attempted AFTER
  the `config/config.ts → agents/registry.ts` back-edge is eliminated (that edge
  is the source of the hidden sub-rings revealed in the reverted attempt).

## Next Step

- rerank the next circular-debt candidate from a clean tree.
