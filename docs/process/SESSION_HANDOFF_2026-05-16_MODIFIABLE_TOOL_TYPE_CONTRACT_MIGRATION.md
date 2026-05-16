# Session Handoff: Modifiable Tool Type Contract Migration

## Current Slice

Migrate `packages/core/src/tools/modifiable-tool.ts` to use protocol-side
declarative tool contracts for its type-only dependencies, avoiding runtime
import of `DeclarativeTool` from `tools.ts`.

## Status

Active. Implementation and focused validation are complete.

## Context

The previous audit slice identified that
`packages/core/src/tools/modifiable-tool.ts` imports `DeclarativeTool` as a type
only, while runtime `DeclarativeTool` value consumers remain in other modules.
This creates a narrow low-risk seam to keep type shape in
`protocol/tool-declarative-contract.ts` and keep runtime dependency links
untouched.

## Goal

Keep `modifiable-tool.ts` behavior stable while removing the type dependency on
`tools.ts` runtime ownership by switching its public interface to:

- `AnyDeclarativeTool` for `isModifiableDeclarativeTool` input
- `DeclarativeToolContract` for the modifiable tool contract interface

## Allowed Product Scope

Only edit:

- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/tools/modifiable-tool.test.ts` (if direct test updates are
  needed)

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md`

## Explicit Non-Scope

- Do not change runtime `tools.ts` exports, implementation, or public APIs.
- Do not alter runtime `DeclarativeTool` consumers outside this file.
- Do not edit auth, policy, trust, sandbox, MCP, browser, session, or CLI
  behavior.
- Do not edit protected surfaces:
  - `program.md`
  - `results.tsv`
  - `baseline/**`
  - `harness/**`
  - `scripts/autoresearch/**`
  - `docs/refactor/**`

## Required Implementation Notes

- Replace `import type { DeclarativeTool } from './tools.js'` with protocol-side
  contract types from `tool-declarative-contract.ts`.
- Update `ModifiableDeclarativeTool` to extend
  `DeclarativeToolContract<TParams, ToolResult>` instead of
  `DeclarativeTool<TParams, ToolResult>`.
- Keep exported signatures and behavior in `modifiable-tool.ts` unchanged.

## Discard Criteria

Abort this slice if any of the following appear:

- circular imports increase above baseline
- the patch introduces new runtime dependencies through `config.ts` or
  `index.ts`
- the change requires moving runtime `DeclarativeTool` value consumers
- type changes alter public behavior in `modifiable-tool.ts`
- the slice drifts into auth, policy, trust, sandbox, MCP, or browser flow

## Required Validation

Run after implementation:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/modifiable-tool.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/modifiable-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
```

Include the circular evidence with the exact metric and helper-name evidence. If
a focused check is skipped, record a concrete rationale.

## Process Closeout

After implementation update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then run:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
```

Stage only scoped files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md
```

Suggested commit message:

```bash
git commit -m "refactor(core): migrate modifiable tool type contract"
```

## What Changed

Updated `packages/core/src/tools/modifiable-tool.ts` to use protocol-side
contract types:

- Removed type import of `DeclarativeTool` from `./tools.js`.
- Added protocol-side type import of `AnyDeclarativeTool` and
  `DeclarativeToolContract` from `../protocol/tool-declarative-contract.js`.
- Switched `ModifiableDeclarativeTool` to extend
  `DeclarativeToolContract<TParams, ToolResult>`.

Public exports, signatures, and `modifiable` behavior remain unchanged.

## Validation

- validated for current modifiable-tool type-contract migration:
  - `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md`
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md`
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/modifiable-tool.test.ts --coverage.enabled=false`
    - passed: 1 test file passed, 12 tests passed
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm run autoresearch:eval:circular` (`PASS: no circular imports found.`)
  - `npm run docs:rerank-circular -- --target tools/modifiable-tool.ts --top 25`
    - `cycleCount: 0`
    - target `tools/modifiable-tool.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `0 new cycles beyond baseline`
  - `helper-name circular evidence skipped: no new helper/source file was added`
  - `npx eslint packages/core/src/tools/modifiable-tool.ts --max-warnings 0`
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MODIFIABLE_TOOL_TYPE_CONTRACT_MIGRATION.md`

## Workflow Friction

No behavioral or import-cycle friction was observed.

## Outcome

Type-only migration landed for the narrow `modifiable-tool.ts` seam:

- Runtime `DeclarativeTool` remains untouched in `tools.ts` and runtime callers.
- `modifiable-tool.ts` no longer imports `DeclarativeTool` from `tools.ts`.
- Circular-import checks remain at `0 new cycles beyond baseline`.

## Open Issues

No open issues remain for this slice.

## Next Step

Create/activate the next bounded follow-up handoff from the remaining runtime
hub or graph-pressure candidates, then run
`docs/process/NEXT_SESSION_PROMPT.md continue` from that new active handoff.
