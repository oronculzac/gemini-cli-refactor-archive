# Session Handoff: Tool Execution Options Protocol Contract

## Current Slice

Introduce a protocol-owned shared execution-options contract and migrate the
local execution option aliases to it without changing runtime behavior or
package-public compatibility.

## Status

Complete. Protocol-level execution-options contract added and all scoped call
sites migrated; validation passed.

## Context

The runtime-contract design slice identified a conditional safe route: keep
`tools.ts` compatibility intact while introducing a leaf protocol contract for
the shared execution-options envelope. Current local aliases in
`base-tool-invocation.ts`, `shell.ts`, `coreToolHookTriggers.ts`, and
`mock-tool.ts` repeat the same option shape but type `shellExecutionConfig`
directly as `ShellExecutionConfig` at each runtime edge.

Previous direct `ExecuteOptions` movement was blocked because moving the
existing type as-is would pull shell runtime service dependencies into
protocol-facing surfaces. The safer route is a protocol leaf type with generic
or opaque shell-config typing, then strict runtime specialization at
implementation edges.

This advances the Pi-aligned tool contract/runtime boundary while preserving
shell, hook, confirmation, sandbox, policy, trust, MCP, config, and
package-public behavior.

## Goal

Add a protocol-level shared contract for execution options, migrate duplicate
local aliases to that contract, and preserve the existing public
`ExecuteOptions`/`ToolInvocation` compatibility exported through `tools.ts`.

## Allowed Product Scope

Writable product scope:

- `packages/core/src/protocol/tool-execution-options.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/tools/shell.ts`
- `packages/core/src/core/coreToolHookTriggers.ts`
- `packages/core/src/test-utils/mock-tool.ts`
- `packages/core/src/tools/shell.test.ts`
- `packages/core/src/core/coreToolHookTriggers.test.ts`
- `packages/core/src/tools/tools.test.ts`

Read-only context only unless a validator explicitly expands scope later:

- `packages/core/src/protocol/tool-invocation.ts`
- `packages/core/src/tools/tools.ts`
- `packages/core/src/services/shellExecutionService.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md`

## Explicit Non-Scope

Do not change runtime behavior.

Do not change shell execution behavior, hook trigger behavior, confirmation
behavior, sandbox behavior, policy/trust behavior, MCP behavior, config/index
behavior, browser/IDE behavior, CLI behavior, package management, or package
split behavior.

Do not remove or rename package-public `ExecuteOptions`, `ToolInvocation`, or
existing `tools.ts` compatibility exports.

Do not import `ShellExecutionConfig`, shell services, tools runtime, config,
index, MCP, policy, trust, sandbox, browser/IDE, or CLI modules from the new
protocol contract file.

## Required Implementation Notes

- Add a new leaf protocol contract file, expected shape:
  - `ToolExecutionOptions<TShellExecutionConfig = unknown>`
  - optional `shellExecutionConfig?: TShellExecutionConfig`
  - optional `setExecutionIdCallback?: (executionId: number) => void`
- Keep the new protocol file type-only and dependency-light. It should not
  import runtime implementation modules.
- In `base-tool-invocation.ts`, preserve the exported `ExecuteOptions` interface
  name and specialize it with `ShellExecutionConfig` through the new protocol
  contract.
- In `shell.ts`, `coreToolHookTriggers.ts`, and `mock-tool.ts`, replace
  duplicated local option object aliases with type aliases based on the new
  protocol contract specialized to `ShellExecutionConfig`.
- Preserve the `ProtocolToolInvocation<..., ExecuteOptions>` usage shape.
- Do not edit `tools.ts` unless compatibility requires it; the expected
  implementation should not need a `tools.ts` change.
- Keep changes type-only and behavior-preserving.

## Discard Criteria

Discard or stop the product edit if:

- circular imports increase above baseline
- the new protocol contract imports any runtime implementation dependency
- `tools.ts`, `config.ts`, or `index.ts` requires new dependencies to make the
  change compile
- shell execution, hook trigger, confirmation, sandbox, policy, trust, MCP, or
  package-public behavior would change
- focused tests, build, eslint, or staged pre-commit fail for reasons caused by
  this slice
- implementation requires broad call-site churn outside the writable product
  scope

## Required Validation

Run after the final edit:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/shell.test.ts src/core/coreToolHookTriggers.test.ts src/tools/tools.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm --workspace @google/gemini-cli-core exec -- eslint src/protocol/tool-execution-options.ts src/tools/base-tool-invocation.ts src/tools/shell.ts src/core/coreToolHookTriggers.ts src/test-utils/mock-tool.ts src/tools/shell.test.ts src/core/coreToolHookTriggers.test.ts src/tools/tools.test.ts --max-warnings 0
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target protocol/tool-execution-options.ts --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence.

## Process Closeout

After the product edit, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
```

Stage only scoped product/process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md
```

Suggested commit message if validated:

```bash
refactor(core): add tool execution options protocol contract
```

## What Changed

Added `packages/core/src/protocol/tool-execution-options.ts` as a protocol-owned
leaf contract:

- `ToolExecutionOptions<TShellExecutionConfig = unknown>` with optional
  `shellExecutionConfig` and `setExecutionIdCallback`.

Migrated scoped execution-option aliases to this protocol contract:

- `packages/core/src/tools/base-tool-invocation.ts` now defines `ExecuteOptions`
  as `ToolExecutionOptions<ShellExecutionConfig>`.
- `packages/core/src/tools/shell.ts` now uses
  `ToolExecutionOptions< ShellExecutionConfig>`.
- `packages/core/src/core/coreToolHookTriggers.ts` now uses
  `ToolExecutionOptions<ShellExecutionConfig>`.
- `packages/core/src/test-utils/mock-tool.ts` now uses
  `ToolExecutionOptions<ShellExecutionConfig>`.

## Validation

- validated for current `Tool Execution Options Protocol Contract`:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/shell.test.ts src/core/coreToolHookTriggers.test.ts src/tools/tools.test.ts --coverage.enabled=false`
    passed; 70 tests passed and 1 was skipped.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/protocol/tool-execution-options.ts src/tools/base-tool-invocation.ts src/tools/shell.ts src/core/coreToolHookTriggers.ts src/test-utils/mock-tool.ts src/tools/shell.test.ts src/core/coreToolHookTriggers.test.ts src/tools/tools.test.ts --max-warnings 0`
    passed.
  - `node scripts/autoresearch/eval/map-tools-hub.js` passed.
  - `npm run autoresearch:eval:circular` passed with
    `0 new circular import cycles beyond baseline`
    (`PASS: no circular imports found.`).
  - `npm run docs:rerank-circular -- --target protocol/tool-execution-options.ts --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `protocol/tool-execution-options.ts` -> `matchingCount: 0`,
      `matchingCycles: []`
    - `tools/base-tool-invocation.ts` -> `matchingCount: 0`,
      `matchingCycles: []`
    - `tools/shell.ts` -> `matchingCount: 0`, `matchingCycles: []`
    - `core/coreToolHookTriggers.ts` -> `matchingCount: 0`, `matchingCycles: []`
    - `test-utils/mock-tool.ts` -> `matchingCount: 0`, `matchingCycles: []`
    - `services/shellExecutionService.ts` -> `matchingCount: 0`,
      `matchingCycles: []`
  - live madge helper check returned
    `{"cycleCount":0,"matchingCount":0,"matchingCycles":[]}` for
    `tool-execution-options.ts`.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md`
    passed.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md`
    passed.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md`
    passed.

## Workflow Friction

None. The change was type-only within the allowed scope.

## Outcome

Runtime behavior and existing `tools.ts` compatibility exports were preserved.
The new protocol contract is dependency-light and avoids importing runtime
module types from protocol.

## Open Issues

None for this slice.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` to confirm process/doc sync
and stage the scoped files:

`npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_PROTOCOL_CONTRACT.md`
