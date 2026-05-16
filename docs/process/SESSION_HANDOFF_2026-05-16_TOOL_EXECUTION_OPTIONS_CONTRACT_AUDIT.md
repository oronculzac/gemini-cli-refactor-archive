# Session Handoff: Tool Execution Options Contract Audit

## Current Slice

Audit whether the tool execution option shapes around `BaseToolInvocation`,
shell execution, hook triggers, and mock tools can share a narrow contract owner
without moving runtime-owned `tools.ts` exports or changing behavior.

## Status

Active. Process-only audit selected; no product files are writable in this
slice.

## Context

The `ExecuteOptions` and shell/tooling audits found that direct `tools.ts` hub
consumers of `ExecuteOptions` are gone, but runtime execution option shapes
remain spread across shell, invocation, hook-trigger, and mock-tool paths.
Previous direct `ExecuteOptions` extraction attempts introduced new circular
imports, so this slice must audit ownership before proposing any product edit.

This slice advances the Pi-aligned tool contract/runtime boundary by mapping the
execution-options contract surface without touching shell, sandbox, policy,
trust, MCP, config, or package-public behavior.

## Goal

Decide whether a future product slice can introduce or reuse a narrow
`ToolExecutionOptions`-style contract owner for the shared execution-option
envelope, and record discard criteria for any follow-up implementation.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/tools/shell.ts`
- `packages/core/src/core/coreToolHookTriggers.ts`
- `packages/core/src/test-utils/mock-tool.ts`
- `packages/core/src/services/shellExecutionService.ts`
- `packages/core/src/tools/tools.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not move `ExecuteOptions`, `BaseToolInvocation`, shell runtime behavior, hook
behavior, confirmation behavior, sandbox behavior, policy/trust behavior, MCP
behavior, or package-public exports.

Do not add dependencies through `config.ts` or `index.ts`, and do not touch
auth, browser/IDE, CLI, package-management, or package-split behavior.

## Required Implementation Notes

- Inspect the option shapes currently owned by `base-tool-invocation.ts`,
  `shell.ts`, `coreToolHookTriggers.ts`, and `mock-tool.ts`.
- Distinguish package-public compatibility needs from internal contract
  ownership.
- Identify the minimal owner candidate for any future contract, or explicitly
  reject the move if ownership still crosses runtime boundaries.
- Define discard criteria before recommending any product implementation slice.
- If a product-safe follow-up does not exist, close as process-only and choose a
  different bounded graph-pressure follow-up.

## Discard Criteria

Discard or stop any follow-up product edit if:

- circular imports increase above baseline
- the slice requires a new dependency through `config.ts` or `index.ts`
- shell execution, hook trigger, confirmation, sandbox, policy, trust, MCP, or
  package-public behavior would change
- package-public compatibility for `ExecuteOptions` cannot be preserved
- the change requires touching product files outside the audited option-shape
  surface

## Required Validation

Run after recording the audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit tool execution options contract
```

## What Changed

Not started.

## Validation

Not run yet for this slice.

## Workflow Friction

Not started.

## Outcome

Not started.

## Open Issues

Execution option ownership is still unresolved after the `ExecuteOptions` and
shell/tooling audits. Direct extraction remains blocked unless this audit
identifies a contract owner that avoids the known circular paths.

## Next Step

Run the process-only tool execution options contract audit from
`docs/process/NEXT_SESSION_PROMPT.md continue`, then record whether a future
product slice is safe or should be discarded.
