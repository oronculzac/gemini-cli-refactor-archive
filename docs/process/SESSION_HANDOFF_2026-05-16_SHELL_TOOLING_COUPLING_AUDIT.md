# Session Handoff: Shell Tooling Coupling Audit

## Current Slice

Audit shell/tooling coupling around `tools.ts`, `tools/shell.ts`,
`tools/base-tool-invocation.ts`, and `services/shellExecutionService.ts` before
considering any product edit to remaining runtime-hub compatibility exports.

## Status

Active. Coupling audit is complete (process only); no safe product-follow-up was
identified in this slice.

## Context

The `ExecuteOptions` compatibility audit found no direct in-repo value consumers
from the `tools.ts` hub, but package-public compatibility and previous failed
moves mean the type should stay in place for now. The next useful step is a
process-only audit of the surrounding shell/tooling path to identify whether
there is a lower-risk module-level coupling reduction slice.

## Goal

Decide whether any follow-up product slice can reduce shell/tooling graph
pressure without moving runtime-owned `tools.ts` exports or changing shell
execution behavior.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/shell.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/services/shellExecutionService.ts`
- adjacent shell/tool invocation type consumers found during the audit

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not move `ExecuteOptions`, `BaseToolInvocation`, shell runtime behavior,
confirmation behavior, sandbox behavior, policy/trust behavior, MCP behavior, or
package-public exports.

Do not touch auth, config, `index.ts`, browser/IDE behavior, CLI imports, or
package split behavior.

## Required Implementation Notes

- Inspect the shell/tooling import paths and record the relevant ownership
  boundaries.
- Identify whether any narrow follow-up product slice can reduce graph pressure
  without moving runtime hub exports.
- Define discard criteria before proposing any product slice.
- If no safe product slice exists, say so and choose another bounded process or
  product follow-up explicitly.

## Discard Criteria

Discard or stop any follow-up product edit if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- shell execution behavior, sandbox behavior, confirmation behavior, policy, or
  trust behavior would change
- package-public compatibility cannot be preserved
- the slice expands into MCP, browser/IDE, CLI, or package split behavior

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/shell.ts --target tools/base-tool-invocation.ts --target services/shellExecutionService.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit shell tooling coupling
```

## What Changed

Ownership map captured for the shell/tooling path:

- `tools.ts` remains the runtime hub boundary exporting:
  - `BaseToolInvocation`, `ToolInvocation`, `ToolInvocationMessageBus`,
    `ExecuteOptions`, and shared declarative tool contracts.
- `tools/base-tool-invocation.ts` owns the canonical runtime `ExecuteOptions`
  shape and message-bus/approval/policy hooks used by runtime invocations.
- `tools/shell.ts` still keeps a local `ExecuteOptions` type
  (`shellExecutionConfig`, `setExecutionIdCallback`) and invokes
  `ShellExecutionService` directly for command execution, backgrounding,
  sanitization, and pagination/output plumbing.
- `services/shellExecutionService.ts` owns execution engine +
  `ShellExecutionConfig`; callers include tools/shell and config/hook surfaces.
- `core/coreToolHookTriggers.ts` and `test-utils/mock-tool.ts` each carry local
  option shapes equivalent to the shell execution options envelope.
- `node scripts/autoresearch/eval/map-tools-hub.js` confirmed no direct
  `tools.ts` hub consumers for `ExecuteOptions`; only `BaseToolInvocation`
  remains a high fan-in runtime export (33 direct importer files).

No product files were edited in this slice; the audit outcome is to defer
further extraction until a higher-level type-contract slice can safely absorb
runtime/tool execution options without pulling policy/sandbox/auth/confirmation
behavior.

## Validation

- validated for current `Shell Tooling Coupling Audit`:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - Hub: `packages/core/src/tools/tools.ts`
    - Export count: 49
    - Direct importing files: 36
    - Direct consumers with hub importers: `BaseToolInvocation` (`value` 33,
      `files=33`) and `isTool` (`value` 2). No direct `ExecuteOptions` consumers
      were reported.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm run autoresearch:eval:circular` passed
    (`PASS: no circular imports found`).
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/shell.ts --target tools/base-tool-invocation.ts --target services/shellExecutionService.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `tools/tools.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `tools/shell.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `tools/base-tool-invocation.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `services/shellExecutionService.ts` → `matchingCount: 0`,
      `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md`
    - verified `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and
      `GIT_PREFLIGHT.md` are in sync.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md`
    - source mode `dirty`, `branch` `codex/refactor/main`, and `groups`
      containing the scoped process-workflow path set.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_SHELL_TOOLING_COUPLING_AUDIT.md`
    - slice pre-commit check passed using staged scoped process files.
- targeted eslint was not applicable: process-only docs audit, no
  product/package edits.
- per-target helper-cycle evidence is explicitly in the JSON from
  `docs:rerank-circular`.

## Workflow Friction

No new friction beyond required scope checks. The remaining constraint is
behavioral scope: shell execution, sandbox, policy/confirmation, MCP, and config
entry points must not move in this audit slice.

## Outcome

Decision: stop with process-only audit. Do not start a product slice from this
seam yet.

- The shell/tooling seam is still a runtime-owned integration zone crossing
  message-bus/confirmation/policy/sandbox responsibilities.
- Any low-risk follow-up would still require a contract rework that touches
  runtime options across `tools/base-tool-invocation.ts`,
  `core/coreToolHookTriggers.ts`, `test-utils/mock-tool.ts`, and config
  surfaces.

Next follow-up is to open a dedicated runtime-contract slice only after broader
ownership for tool execution options is planned.

## Open Issues

Shell/tooling paths remain a module-level runtime-hub pressure area. Current
open issue:

- no immediate narrow product-safe extraction is identified without changing
  behavior or contract ownership boundaries.

## Next Step

Create the next handoff describing a separate runtime-contract slice if/when we
can safely split `ToolExecutionOptions`/`ExecuteOptions` ownership without
violating scope constraints.
