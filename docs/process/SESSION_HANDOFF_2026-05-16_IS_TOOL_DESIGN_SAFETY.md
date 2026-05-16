# Session Handoff: isTool Design Safety

## Status

Active. Process setup only; design safety audit is pending.

## Current Slice

Inspect the direct `isTool` call-site behavior in
`packages/core/src/utils/tool-utils.ts` and
`packages/core/src/agents/subagent-tool.ts` before choosing any product
extraction or replacement.

## Context

The prior runtime-hub audit confirmed `isTool` has only 2 direct value importers
from `packages/core/src/tools/tools.ts`, but low import count is not sufficient
for a safe move. Previous `isTool` extraction/replacement attempts produced new
cycles through agent/config/index paths. This slice advances the Pi-aligned tool
contract/runtime boundary by documenting whether the helper semantics are pure
contract logic or still runtime-hub-owned.

## Goal

Decide whether a follow-up product slice should extract `isTool`, replace either
consumer locally, or keep `isTool` anchored in `tools.ts` until broader runtime
cycles are reduced.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/utils/tool-utils.ts`
- `packages/core/src/agents/subagent-tool.ts`
- direct tests for those call sites if needed

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not extract `isTool`, replace call sites, or alter runtime/type exports.

Do not touch auth, policy, trust, sandbox, MCP, config, `index.ts`, package
exports, browser/IDE, CLI imports, or package split behavior.

## Required Implementation Notes

- Inspect the direct `isTool` call sites and record their runtime expectations.
- Decide whether either call site can safely use a local structural predicate or
  a future extracted contract helper without changing behavior.
- Record discard criteria for any follow-up product slice before proposing one.
- If no safe product slice exists, say so explicitly and choose another narrow
  graph-pressure candidate.

## Discard Criteria

Discard or stop any follow-up product extraction if:

- circular imports increase above baseline
- a product change forces new dependencies through `config.ts` or `index.ts`
- call-site behavior depends on runtime class identity or module initialization
  from `tools.ts`
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior
- the extraction requires broad simultaneous edits across unrelated tool or
  agent families

## Required Validation

Run after recording the design decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target agents/subagent-tool.ts --target utils/tool-utils.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs.

## Process Closeout

After the design decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_IS_TOOL_DESIGN_SAFETY.md
```

Suggested commit message if validated:

```bash
docs(process): audit isTool design safety
```

## What Changed

Process setup only. Design safety audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

`isTool` currently crosses utility and agent runtime paths, and previous direct
extraction attempts produced circular import growth. Product extraction remains
blocked until call-site semantics are documented.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only `isTool` design safety audit above.
