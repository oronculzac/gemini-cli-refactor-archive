# Session Handoff: ExecuteOptions Hub Compatibility Audit

## Current Slice

Audit the `ExecuteOptions` runtime-hub export from
`packages/core/src/tools/tools.ts` and decide whether it is currently a
compatibility-only export or still blocks runtime-boundary work.

## Status

Active. Audit completed; product edit deferred until runtime-hub graph changes.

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

Recorded a process-only `ExecuteOptions` compatibility audit of the `tools.ts`
runtime-hub export.

- `node scripts/autoresearch/eval/map-tools-hub.js` shows `49` exports and `36`
  direct importing files in `packages/core/src/tools/tools.ts`; the "Exports
  With Direct Consumers" section reports only `BaseToolInvocation` and `isTool`,
  which confirms `ExecuteOptions` has no direct in-repo value imports through
  the hub map.
- Source search across `packages/core/src` found no `ExecuteOptions` importers
  from `./tools.js`; local `ExecuteOptions` use remains in `tools/shell.ts` as a
  file-local alias.
- Package-public compatibility usage exists via
  `packages/a2a-server/src/utils/testing_utils.ts`, which imports
  `type ExecuteOptions` from `@google/gemini-cli-core`.
- No product files were modified; this slice is now a compatibility decision
  only.

## Validation

- validated for current ExecuteOptions hub compatibility audit:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - Export count: `49`.
    - Direct importers list did not include `ExecuteOptions` as a consumer.
  - `rg -n "ExecuteOptions" packages/core/src packages/a2a-server/src packages/cli/src`
    - no core importer from `./tools.js`; package-public type usage remains in
      `packages/a2a-server/src/utils/testing_utils.ts`.
  - `npm run build --workspace @google/gemini-cli-core`
    - build completed.
  - `npm run autoresearch:eval:circular`
    - `PASS: no circular imports found`.
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/shell.ts --target services/shellExecutionService.ts --top 25`
    - `0 new cycles beyond baseline` (`cycleCount: 0`).
    - target `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`.
    - target `tools/shell.ts`: `matchingCount: 0`, `matchingCycles: []`.
    - target `services/shellExecutionService.ts`: `matchingCount: 0`,
      `matchingCycles: []`.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md`
    - verified bootstrap docs are up to date.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md`
    - includes audit note and next-step fields for this slice.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_EXECUTE_OPTIONS_HUB_COMPAT_AUDIT.md`
    - `Slice pre-commit check passed using staged files.`

## Workflow Friction

Low:

- The export remains part of package-public compatibility, and `a2a-server`
  consumes it, so a narrow move is not currently safe without broader runtime
  hub redesign.

## Outcome

No safe product slice is identified for `ExecuteOptions` in this cycle.

- `ExecuteOptions` appears lower-pressure in direct hub consumers but is still a
  compatibility-exported API surface needed by `@google/gemini-cli-core` users.
- Any move of the type now would either preserve package-public contract risk or
  risk cycle regressions through shell/tooling paths, so the type is left
  untouched.

## Open Issues

`ExecuteOptions` is compatibility-safe to keep for now, but it is not a safe
product move target while `tools.ts` ownership remains unchanged.

- Next follow-up should target module-level runtime-hub pressure points (not
  this type alone), especially the `tools.ts` ownership boundary and its
  shell/tooling coupling, before revisiting `ExecuteOptions` migration.

## Next Step

Create/activate a process-only shell tooling coupling audit before considering
any product edit to the remaining runtime-hub compatibility exports.
