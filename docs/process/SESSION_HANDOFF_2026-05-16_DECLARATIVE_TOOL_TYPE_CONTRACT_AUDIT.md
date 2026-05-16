# Session Handoff: DeclarativeTool Type Contract Audit

## Current Slice

Audit whether the sole type-only `DeclarativeTool` importer,
`packages/core/src/tools/modifiable-tool.ts`, can move to a narrower type
contract without moving runtime `DeclarativeTool` value consumers.

## Status

Active. Process setup only; type-contract audit is pending.

## Context

The `DeclarativeTool` hub audit found mixed runtime/type usage from `tools.ts`:
browser agent modules and tests import it as a runtime value, while
`modifiable-tool.ts` imports it type-only. Runtime extraction is deferred, but a
pure type-contract path may still reduce graph pressure if it can be scoped
without touching value consumers.

## Goal

Decide whether a follow-up product slice should migrate the type-only
`DeclarativeTool` usage in `modifiable-tool.ts` to an existing or new narrow
type contract, or defer all `DeclarativeTool` movement until runtime consumers
are stabilized.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- nearby existing tool contract/type modules, if needed

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not extract `DeclarativeTool`, move runtime value consumers, alter browser
agent behavior, change `modifiable-tool` runtime behavior, or change public
exports.

Do not touch auth, policy, trust, sandbox, MCP behavior, config, `index.ts`,
package exports, browser/IDE behavior, CLI imports, or package split behavior.

## Required Implementation Notes

- Inspect the type-only `DeclarativeTool` usage in `modifiable-tool.ts`.
- Identify whether an existing type contract already covers the needed shape.
- If a new type contract would be required, record its minimum shape and discard
  criteria before proposing a product slice.
- Do not propose a product slice unless it can avoid runtime value consumer
  movement and keep circular imports flat.

## Discard Criteria

Discard or stop any follow-up product slice if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice requires moving runtime value consumers of `DeclarativeTool`
- the type contract must import runtime implementation modules
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/modifiable-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_DECLARATIVE_TOOL_TYPE_CONTRACT_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit declarative tool type contract
```

## What Changed

Process setup only. Type-contract audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

Only the type-only `modifiable-tool.ts` import is a possible narrow follow-up;
runtime `DeclarativeTool` value consumers remain out of scope.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only `DeclarativeTool` type-contract audit above.
