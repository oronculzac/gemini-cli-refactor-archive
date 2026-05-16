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

Grouped sweep completed and recorded only process evidence; no product files
were edited in this slice.

Consumer classification:

- protocol contract owner:
  `packages/core/src/protocol/tool-execution-options.ts`
- runtime specializations:
  - `packages/core/src/tools/base-tool-invocation.ts`
  - `packages/core/src/core/coreToolHookTriggers.ts` (`HookExecuteOptions`)
  - `packages/core/src/tools/shell.ts` (`ExecuteOptions`)
- scheduler pass-through: `packages/core/src/scheduler/tool-executor.ts` (passes
  `{ shellExecutionConfig, setExecutionIdCallback }` downstream)
- config-owned shell execution setting path: `packages/core/src/config/types.ts`
  and `packages/core/src/config/config.ts`
- package-public compatibility surface:
  - `packages/core/src/tools/tools.ts` (`type ExecuteOptions`)
  - `@google/gemini-cli-core` export path consumed by
    `packages/a2a-server/src/utils/testing_utils.ts`
- test-only usage:
  - `packages/core/src/scheduler/tool-executor.test.ts`
  - `packages/core/src/core/coreToolHookTriggers.test.ts`
  - `packages/core/src/test-utils/mock-tool.ts`

Decision: no grouped product migration is safe this cycle without violating
config/public-API constraints. Remaining internal usage is either already
protocol-owned and stable, config-owned shell settings that must stay in config,
or explicit package-public compatibility usage.

## Validation

- validated for current `Tool Execution Options Consumer Sweep`:
  - `rg -n "ToolExecutionOptions|type .*ExecuteOptions|interface ExecuteOptions|shellExecutionConfig\\?|setExecutionIdCallback" packages/core/src packages/a2a-server/src`
    passed and supported the classification above.
  - `node scripts/autoresearch/eval/map-tools-hub.js` passed.
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/scheduler/tool-executor.test.ts src/core/coreToolHookTriggers.test.ts --coverage.enabled=false`
    passed; 21 tests passed.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm run build --workspace @google/gemini-cli-a2a-server` passed.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/protocol/tool-execution-options.ts src/tools/base-tool-invocation.ts src/core/coreToolHookTriggers.ts src/core/coreToolHookTriggers.test.ts src/scheduler/tool-executor.ts src/scheduler/tool-executor.test.ts src/tools/tools.ts src/tools/shell.ts src/tools/shell.test.ts src/tools/tools.test.ts src/config/types.ts src/config/config.ts --max-warnings 0`
    passed.
  - `npm --workspace @google/gemini-cli-a2a-server exec -- eslint src/utils/testing_utils.ts --max-warnings 0`
    passed.
  - `npm run autoresearch:eval:circular` passed with
    `0 new cycles beyond baseline` (`PASS: no circular imports found.`).
  - `npm run docs:rerank-circular -- --target protocol/tool-execution-options.ts --target tools/base-tool-invocation.ts --target tools/tools.ts --target scheduler/tool-executor.ts --target config/types.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `protocol/tool-execution-options.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `tools/base-tool-invocation.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `scheduler/tool-executor.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `config/types.ts`: `matchingCount: 0`, `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md`
    passed.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md`
    passed.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONSUMER_SWEEP.md`
    passed.

## Workflow Friction

Not encountered beyond path-noise from a prior non-matching vitest CLI attempt;
rerun with package-relative paths succeeded and produced the focused pass
results above.

## Outcome

No grouped product follow-up defined in this lane.

## Open Issues

- No follow-up in this lane that is both safe and behavior-preserving.
- Next candidate should shift to a different graph-pressure lane rather than
  continuing micro-slice execution-options work.

## Next Step

Complete this lane by updating `docs/process/NEXT_SESSION_PROMPT.md` with the
stop decision, then start the next high-value seam from the active session
queue.
