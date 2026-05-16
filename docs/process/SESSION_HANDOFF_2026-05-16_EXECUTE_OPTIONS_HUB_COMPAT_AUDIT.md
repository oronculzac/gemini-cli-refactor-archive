# Session Handoff: ExecuteOptions Hub Compatibility Audit

## Current Slice

Audit the `ExecuteOptions` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether it is currently a
compatibility-only export or still blocks runtime-boundary work.

## Status

Active. Process setup only; compatibility audit is pending.

## Context

Recent runtime-hub work audited or narrowed `BaseToolInvocation`, `isTool`,
`DeclarativeTool`, and `BaseDeclarativeTool`. The runtime map notes that
`ExecuteOptions` currently has no direct consumers after prior shell-local type
work, but previous extraction attempts still produced circular paths. This slice
advances the Pi-aligned tool contract/runtime boundary by confirming the current
import state before any product edit.

## Goal

Record whether `ExecuteOptions` has direct in-repo consumers, whether it remains
part of the package-public compatibility surface, and whether a future product
slice should leave it untouched, move it to a protocol contract, or defer until
a broader runtime-hub phase.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/shell.ts`
- `packages/core/src/services/shellExecutionService.ts`
- any direct `ExecuteOptions` importers reported by search or
  `node scripts/autoresearch/eval/map-tools-hub.js`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not remove or move `ExecuteOptions`, change shell execution behavior, alter
runtime/type exports, or change package-public compatibility barrels.

Do not touch auth, policy, trust, sandbox, MCP behavior, config, `index.ts`,
package exports, browser/IDE behavior, CLI imports, or package split behavior.

## Required Implementation Notes

- Generate the current tools hub import map before making any decision.
- Search for direct `ExecuteOptions` imports/usages in core and package-public
  exports.
- Record whether the export has in-repo direct consumers and whether it remains
  compatibility surface only.
- Define discard criteria before proposing any product slice.
- If no safe product slice exists, say so and choose the safest follow-up
  explicitly.

## Discard Criteria

Discard or stop any follow-up product edit if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice expands into auth, policy, sandbox, trust, MCP, browser/IDE, CLI, or
  package split behavior
- moving the type requires touching shell execution runtime behavior
- package-public compatibility cannot be preserved cleanly

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/shell.ts --target services/shellExecutionService.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit execute options hub compatibility
```

## What Changed

Process setup only. Compatibility audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

`ExecuteOptions` appears lower-pressure than the runtime base classes, but prior
attempts still produced circular paths; the current compatibility/import state
must be recorded before any product change.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only `ExecuteOptions` runtime-hub compatibility audit above.
