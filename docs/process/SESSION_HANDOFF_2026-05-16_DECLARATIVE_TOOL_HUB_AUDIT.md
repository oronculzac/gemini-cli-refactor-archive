# Session Handoff: DeclarativeTool Hub Audit

## Current Slice

Audit the `DeclarativeTool` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether any safe, narrow owner
extraction candidate exists before product edits.

## Status

Active. Process setup only; runtime hub audit is pending.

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

Process setup only. Runtime hub audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

`DeclarativeTool` still participates in mixed browser-agent, modifiable-tool,
and test import paths; no product extraction should start until the current
import map is recorded and discard criteria are applied.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only `DeclarativeTool` runtime hub audit above.
