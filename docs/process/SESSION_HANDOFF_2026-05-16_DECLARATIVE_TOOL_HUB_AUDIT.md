# Session Handoff: DeclarativeTool Hub Audit

## Current Slice

Audit the `DeclarativeTool` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether any safe, narrow owner
extraction candidate exists before product edits.

## Status

Audit complete. DeclarativeTool runtime-hub extraction is deferred to a later,
separate slice pending import-shape reduction.

## Context

Recent audits rejected direct movement of `BaseToolInvocation` and `isTool` from
`tools.ts`. `DeclarativeTool` has a smaller direct import surface than the base
classes, but previous helper probes around `DeclarativeTool.clone()` still
produced cycles. This slice advances the Pi-aligned tool contract/runtime
boundary by mapping the current `DeclarativeTool` pressure before choosing any
product implementation.

## Goal

Record the current direct import surface, classify value-vs-type consumers, and
decide whether a future product slice should extract a contract/helper, migrate
type-only consumers, or defer `DeclarativeTool` movement.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/agents/browser/analyzeScreenshot.ts`
- `packages/core/src/agents/browser/mcpToolWrapper.ts`
- `packages/core/src/agents/subagent-tool.test.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/tools/tools.test.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not extract `DeclarativeTool`, move `clone()`, change runtime/type exports,
or alter any compatibility barrel.

Do not touch auth, policy, trust, sandbox, MCP behavior, config, `index.ts`,
package exports, browser/IDE behavior, CLI imports, or package split behavior.

## Required Implementation Notes

- Generate the current tools hub import map before making any decision.
- Record `DeclarativeTool` direct importers and whether each importer uses it as
  value or type.
- Define discard criteria before proposing any product slice.
- If the audit identifies only blocked or test-only opportunities, say so and
  choose the safest follow-up explicitly.

## Discard Criteria

Discard or stop any follow-up product extraction if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior
- movement requires broad simultaneous edits across browser agents,
  modifiable-tool runtime, and tools tests
- consumers rely on runtime class behavior rather than a pure contract/type
  boundary

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target agents/browser/analyzeScreenshot.ts --target agents/browser/mcpToolWrapper.ts --target agents/subagent-tool.test.ts --target tools/modifiable-tool.ts --target tools/tools.test.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit declarative tool hub
```

## What Changed

Recorded the current `tools.ts` runtime-hub import map and classified all
`DeclarativeTool` direct consumers by usage:

- value imports:
  - `packages/core/src/agents/browser/analyzeScreenshot.ts`
  - `packages/core/src/agents/browser/mcpToolWrapper.ts`
  - `packages/core/src/agents/subagent-tool.test.ts`
  - `packages/core/src/tools/tools.test.ts`
- type import:
  - `packages/core/src/tools/modifiable-tool.ts`

`node scripts/autoresearch/eval/map-tools-hub.js` also reported:

- `tools.ts` has 49 exports, with 37 direct importing files.
- `BaseToolInvocation` has 33 direct value consumers.
- `isTool` has 2 direct value consumers.

## Validation

- validated for current DeclarativeTool hub audit:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm run autoresearch:eval:circular` (`PASS: no circular imports found.`)
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target agents/browser/analyzeScreenshot.ts --target agents/browser/mcpToolWrapper.ts --target agents/subagent-tool.test.ts --target tools/modifiable-tool.ts --target tools/tools.test.ts --top 25`
    - `cycleCount: 0`
    - `tools/tools.ts: matchingCycles: []`
    - `agents/browser/analyzeScreenshot.ts: matchingCycles: []`
    - `agents/browser/mcpToolWrapper.ts: matchingCycles: []`
    - `agents/subagent-tool.test.ts: matchingCycles: []`
    - `tools/modifiable-tool.ts: matchingCycles: []`
    - `tools/tools.test.ts: matchingCycles: []`
    - `0 new cycles beyond baseline`
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/tools.test.ts --coverage.enabled=false`
  - `npx eslint packages/core/src/tools/tools.ts packages/core/src/agents/browser/analyzeScreenshot.ts packages/core/src/agents/browser/mcpToolWrapper.ts packages/core/src/agents/subagent-tool.test.ts packages/core/src/tools/modifiable-tool.ts packages/core/src/tools/tools.test.ts --max-warnings 0`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md`
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md`
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_HUB_AUDIT.md`

## Workflow Friction

No blockers beyond existing rules. The main friction is existing mixed runtime
usage across browser tool wrappers and tool-test coverage that would force broad
simultaneous edits if `DeclarativeTool` moved.

## Outcome

No safe narrow owner-extraction candidate is currently actionable:

- `DeclarativeTool` is still used as a runtime value in browser tool definitions
  (`analyzeScreenshot` and `mcpToolWrapper`) and in tool tests.
- `modifiable-tool.ts` already imports `DeclarativeTool` as type-only, but
  migrating that alone does not justify a safe extraction.
- `docs:rerank-circular` and `autoresearch:eval:circular` show `0 new cycles`
  after current state, so the slice can advance only once a concrete dependency
  split is defined that avoids broad browser/modifiable/test edits.

## Open Issues

`DeclarativeTool` still participates in mixed browser-agent, modifiable-tool,
and test import paths; no product extraction should start until the current
import map is recorded and discard criteria are applied. An explicit follow-up
should be scoped either to:

- a pure type-contract migration path (`tools.ts` runtime consumers unchanged),
  or
- a later runtime boundary slice after browser + modifiable-tool callers are
  independently stabilized.

## Next Step

Create/activate a follow-up handoff for the pure `DeclarativeTool` type-contract
migration path, keeping runtime value consumers unchanged.
