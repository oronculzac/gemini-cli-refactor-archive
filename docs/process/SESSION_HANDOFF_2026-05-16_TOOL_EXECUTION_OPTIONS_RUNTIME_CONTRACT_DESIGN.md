# Session Handoff: Tool Execution Options Runtime Contract Design

## Current Slice

Design the broader runtime-contract boundary for tool execution options across
invocation, shell execution, hook triggers, and test/mock call paths before any
product extraction is attempted.

## Status

Active. Process-only design-safety slice selected; no product files are writable
in this slice.

## Context

The `ExecuteOptions`, shell/tooling coupling, and tool execution options
contract audits all ended process-only. Direct extraction is still blocked
because option typing crosses runtime-owned invocation behavior, shell execution
configuration, hook trigger flow, and mock/test utilities.

The next useful step is not another thin helper move. This slice should define
the smallest possible runtime-contract boundary that could later preserve
behavior while reducing duplicate option aliases, or explicitly reject the idea
until surrounding runtime graph pressure is reduced.

This advances the Pi-aligned tool contract/runtime boundary while preserving
shell, hook, confirmation, sandbox, policy, trust, MCP, config, and
package-public behavior.

## Goal

Produce a design decision for whether a future product slice can safely
introduce a shared execution-options contract owner, and define the exact
allowed write surface for that future slice if it is safe.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/protocol/tool-invocation.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/shell.ts`
- `packages/core/src/core/coreToolHookTriggers.ts`
- `packages/core/src/test-utils/mock-tool.ts`
- `packages/core/src/services/shellExecutionService.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not move or rename `ExecuteOptions`, `BaseToolInvocation`, `ToolInvocation`,
shell execution config, hook trigger behavior, confirmation behavior, sandbox
behavior, policy/trust behavior, MCP behavior, package-public exports, or
protocol exports.

Do not add dependencies through `config.ts` or `index.ts`, and do not touch
auth, browser/IDE, CLI, package-management, or package-split behavior.

## Required Implementation Notes

- Read the option flow from protocol invocation shape through
  `base-tool-invocation.ts`, shell, hook trigger, and mock utility paths.
- Identify whether the contract belongs in protocol, tools, services, or a new
  leaf module; record why each option is accepted or rejected.
- Preserve package-public compatibility as a hard constraint.
- Define a future product slice only if the owner can be a leaf contract module
  with no runtime dependency on shell, config, index, MCP, policy, trust, or UI
  behavior.
- If no safe owner exists, close as process-only and select a different
  graph-pressure follow-up rather than retrying `ExecuteOptions` unchanged.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the proposed owner imports `config.ts`, `index.ts`, shell runtime
  implementation, MCP, policy, trust, sandbox, browser/IDE, or CLI modules
- shell execution, hook trigger, confirmation, sandbox, policy, trust, MCP, or
  package-public behavior would change
- the future slice cannot keep package-public `ExecuteOptions` compatibility
- the future slice requires broad call-site churn outside the listed runtime
  contract paths

## Required Validation

Run after recording the design decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target protocol/tool-invocation.ts --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence.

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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md
```

Suggested commit message if validated:

```bash
docs(process): design tool execution options runtime contract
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

Previous direct `ExecuteOptions` and local option-alias slices are blocked. This
design slice must either identify a safe leaf contract owner or explicitly stop
and pick another graph-pressure route.

## Next Step

Run the process-only tool execution options runtime contract design from
`docs/process/NEXT_SESSION_PROMPT.md continue`, then record whether a future
product implementation slice is safe.
