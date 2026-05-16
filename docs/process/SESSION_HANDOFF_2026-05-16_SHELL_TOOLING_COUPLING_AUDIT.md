# Session Handoff: Shell Tooling Coupling Audit

## Current Slice

Audit shell/tooling coupling around `tools.ts`, `tools/shell.ts`,
`tools/base-tool-invocation.ts`, and `services/shellExecutionService.ts` before
considering any product edit to remaining runtime-hub compatibility exports.

## Status

Active. Process setup only; coupling audit is pending.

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

Process setup only. Coupling audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

Shell/tooling paths remain a likely module-level runtime-hub pressure area, but
no product edit should start until ownership boundaries and discard criteria are
recorded.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only shell/tooling coupling audit above.
