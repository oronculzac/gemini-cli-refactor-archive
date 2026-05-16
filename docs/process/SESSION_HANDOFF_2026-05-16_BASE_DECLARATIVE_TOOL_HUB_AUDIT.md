# Session Handoff: BaseDeclarativeTool Hub Audit

## Current Slice

Audit the `BaseDeclarativeTool` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether any validation-only or
contract-only seam is safe before product edits.

## Status

Active. Runtime-hub audit complete; no safe narrow product slice identified in
this pass.

## Context

Recent runtime-hub work rejected direct `BaseToolInvocation` and `isTool` moves,
audited `DeclarativeTool`, and landed a type-only `modifiable-tool.ts` migration
away from the runtime-owned `DeclarativeTool` type. `BaseDeclarativeTool` is
still a high-pressure runtime export used by built-in tools, subagent flow, test
utilities, and tool registry paths. The runtime map recommends a deliberate
dependency audit before movement.

## Goal

Record the current direct import surface and decide whether there is a safe
follow-up product slice that separates validation-only or contract-only behavior
from `BaseDeclarativeTool` without moving the runtime class itself.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- direct `BaseDeclarativeTool` importers reported by
  `node scripts/autoresearch/eval/map-tools-hub.js`
- likely high-pressure consumers such as
  `packages/core/src/tools/tool-registry.ts`,
  `packages/core/src/test-utils/mock-tool.ts`, and
  `packages/core/src/agents/subagent-tool.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not extract `BaseDeclarativeTool`, move `build()` logic, change runtime/type
exports, or alter compatibility barrels.

Do not touch auth, policy, trust, sandbox, MCP behavior, config, `index.ts`,
package exports, browser/IDE behavior, CLI imports, or package split behavior.

## Required Implementation Notes

- Generate the current tools hub import map before making any decision.
- Record `BaseDeclarativeTool` direct importers and classify broad groups.
- Compare against the known failed `BaseDeclarativeTool.build()` helper split
  and explain whether the new `modifiable-tool` type-contract migration changes
  the risk profile.
- Define discard criteria before proposing any product slice.
- If no safe product slice exists, say so and choose the safest follow-up
  explicitly.

## Discard Criteria

Discard or stop any follow-up product extraction if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior
- movement requires broad simultaneous edits across built-in tools,
  tool-registry, agents, and test utilities
- consumers rely on runtime class behavior rather than a pure contract or
  validation helper boundary

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target agents/subagent-tool.ts --target test-utils/mock-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCycles: []` evidence.

## Process Closeout

After the audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit base declarative tool hub
```

## What Changed

`node scripts/autoresearch/eval/map-tools-hub.js` was run to capture the current
direct import surface for the `tools.ts` runtime hub.

The hub currently has 49 exports and 36 direct importing files.

`BaseDeclarativeTool` is currently imported as a runtime value in a broad set of
high-pressure core paths, including:

- `packages/core/src/tools/*.ts` built-in tools (e.g. `ask-user.ts`, `edit.ts`,
  `read-file.ts`, `write-file.ts`, `web-search.ts`, `mcp-tool.ts`, etc.)
- `packages/core/src/tools/tool-registry.ts`
- `packages/core/src/agents/subagent-tool.ts` and
  `agents/subagent-tool-wrapper.ts`
- `packages/core/src/test-utils/mock-tool.ts`
- `packages/core/src/tools/tools.test.ts`

The import map also shows many direct `BaseDeclarativeTool` /
`BaseToolInvocation` and mixed `tools.ts` contract/value consumers, so moving
this seam now would expand into validation/build/runtime coupling rather than
isolating a narrow contract-only behavior.

## Validation

- validated for current `BaseDeclarativeTool` runtime-hub audit:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm run autoresearch:eval:circular` (`PASS: no circular imports found.`)
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target agents/subagent-tool.ts --target test-utils/mock-tool.ts --top 25`
    - `cycleCount: 0`
    - target `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - target `tools/tool-registry.ts`: `matchingCount: 0`, `matchingCycles: []`
    - target `agents/subagent-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - target `test-utils/mock-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `0 new cycles beyond baseline`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md`
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md`
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_TOOL_HUB_AUDIT.md`

## Workflow Friction

No additional friction beyond breadth of runtime coupling was found:

- No new circular imports were introduced.
- No focused seam can move to a contract-only/validation-only extraction without
  broad runtime-class migration first.

## Outcome

No safe, narrow `BaseDeclarativeTool`-adjacent product slice is identified in
this pass.

- `BaseDeclarativeTool` remains a broad runtime-hub owner with direct value
  import pressure across tool implementations, tool registry, subagent flow, and
  test utilities.
- `modifiable-tool.ts` type-contract migration did not materially reduce
  `BaseDeclarativeTool` hub coupling.
- Defer extraction to a later slice when a broader runtime-hub strategy has been
  established and scoped.

## Open Issues

`BaseDeclarativeTool` needs a future explicit seam strategy before any product
extraction:

- Any extraction must first reduce direct `BaseDeclarativeTool` value coupling
  in core tool constructors and tool-registry/subagent/test consumers.
- Candidate future seam only after a broader runtime-hub phase and broader
  import map reduction.

## Next Step

Create/activate a process-only `ExecuteOptions` runtime-hub compatibility audit
before considering any product edit to the remaining `tools.ts` runtime-owned
exports.
