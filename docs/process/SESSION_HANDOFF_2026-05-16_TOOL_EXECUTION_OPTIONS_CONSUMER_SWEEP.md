# Session Handoff: Tool Execution Options Consumer Sweep

## Current Slice

Audit the remaining execution-options consumers as one grouped sweep across core
scheduler/config paths and the a2a testing utility after the protocol contract
landed.

## Status

Active. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The protocol contract slice added
`ToolExecutionOptions<TShellExecutionConfig = unknown>` and migrated the
immediate core aliases in base invocation, shell, hook triggers, and mock tools.
Remaining related pressure is no longer a one-file seam. Search now shows
related execution-options usage in scheduler execution flow, config shell
execution settings, core tests, and the a2a test utility that imports
package-public `ExecuteOptions` from `@google/gemini-cli-core`.

Per the current direction, group these related consumers into one decision pass
rather than creating several tiny handoffs. The audit must distinguish true
tool-execution option consumers from config-owned shell execution settings and
package-public compatibility use.

This advances the Pi-aligned tool contract/runtime boundary while preserving
shell, hook, confirmation, sandbox, policy, trust, MCP, config, package-public,
and a2a behavior.

## Goal

Decide whether a single grouped product sweep can safely migrate any remaining
internal consumers to the protocol contract, and define one follow-up
implementation scope if safe. If the remaining uses are
compatibility/config-owned and should stay put, record that decision and choose
a different graph-pressure route.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/protocol/tool-execution-options.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/tools/tools.ts`
- `packages/core/src/index.ts`
- `packages/core/src/config/types.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/scheduler/tool-executor.ts`
- `packages/core/src/scheduler/tool-executor.test.ts`
- `packages/core/src/core/coreToolHookTriggers.test.ts`
- `packages/core/src/tools/shell.test.ts`
- `packages/core/src/tools/tools.test.ts`
- `packages/a2a-server/src/utils/testing_utils.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not remove or rename `ExecuteOptions`, `ToolInvocation`, package-public
exports, scheduler behavior, shell execution behavior, hook behavior,
confirmation behavior, sandbox behavior, policy/trust behavior, MCP behavior,
config behavior, or a2a behavior.

Do not add dependencies through `config.ts` or `index.ts`, and do not touch
auth, browser/IDE, CLI, package management, or package split behavior.

## Required Implementation Notes

- Re-run the execution-options consumer search and classify each hit as:
  - protocol contract owner,
  - runtime specialization,
  - config-owned shell execution setting,
  - scheduler pass-through,
  - package-public compatibility use,
  - test-only usage.
- Treat the a2a utility as package-public compatibility unless a safe additive
  export path is explicitly identified.
- Do not propose migrating config-owned settings just because they contain
  `shellExecutionConfig`; only migrate true tool execution option envelopes.
- If a grouped product follow-up is safe, make it one handoff covering all
  related files rather than a chain of tiny alias-only slices.
- If no grouped product follow-up is safe, record the stopping reason and choose
  a different graph-pressure candidate.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the change requires new dependency flow through `config.ts` or `index.ts`
- package-public `ExecuteOptions` compatibility would break
- a2a-server would need a non-exported core path or unstable deep import
- shell execution, scheduler, hook, confirmation, sandbox, policy, trust, MCP,
  config, or a2a behavior would change
- the implementation would become a cross-package public API change without an
  explicit compatibility plan

## Required Validation

Run after recording the grouped audit decision:

```bash
rg -n "ToolExecutionOptions|type .*ExecuteOptions|interface ExecuteOptions|shellExecutionConfig\\?|setExecutionIdCallback" packages/core/src packages/a2a-server/src
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run build --workspace @google/gemini-cli-a2a-server
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target protocol/tool-execution-options.ts --target tools/base-tool-invocation.ts --target tools/tools.ts --target scheduler/tool-executor.ts --target config/types.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence for the core rerank targets.

## Process Closeout

After the grouped audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md
```

Suggested commit message if validated:

```bash
docs(process): audit tool execution options consumers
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

The next decision must avoid a micro-slice chain. Either define one grouped,
behavior-preserving product sweep for remaining execution-options consumers, or
explicitly stop this lane.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` to execute the grouped
process-only consumer sweep, then decide whether one grouped product follow-up
is safe.
