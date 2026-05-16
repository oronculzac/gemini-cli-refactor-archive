# Session Handoff: Tool Execution Options Contract Audit

## Current Slice

Audit whether the tool execution option shapes around `BaseToolInvocation`,
shell execution, hook triggers, and mock tools can share a narrow contract owner
without moving runtime-owned `tools.ts` exports or changing behavior.

## Status

Active. Process-only contract audit complete; no safe product follow-up is
identified in this slice.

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

No product files were edited.

Ownership mapping for execution-options envelope:

- `base-tool-invocation.ts` remains the canonical owner of the public
  `ToolInvocation.execute(..., options?: ExecuteOptions)` contract.
- `shell.ts` defines a local `ExecuteOptions` alias containing only the shell
  execution fields (`shellExecutionConfig`, `setExecutionIdCallback`) used for
  shell command runtime behavior.
- `core/coreToolHookTriggers.ts` defines a local `HookExecuteOptions` alias with
  the same shape to pass execution context through hook execution flow.
- `test-utils/mock-tool.ts` defines a local `MockExecuteOptions` alias with the
  same shape to satisfy mock invocation paths.
- `shell.ts`, `coreToolHookTriggers.ts`, and `mock-tool.ts` each couple directly
  to `ShellExecutionConfig` from `services/shellExecutionService.ts`.
- `tools.ts` continues to re-export `ExecuteOptions` and message-invocation
  types from `base-tool-invocation.ts`; this remains the runtime-hub touchpoint.

## Validation

- validated for current `Tool Execution Options Contract Audit`:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - Hub: `packages/core/src/tools/tools.ts`
    - Export count: 49
    - Direct importing files: 36
    - Direct consumers with hub importers: `BaseToolInvocation` (`value` 33,
      `files=33`) and `isTool` (`value` 2), with no direct `ExecuteOptions`
      consumers.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm run autoresearch:eval:circular` passed
    (`PASS: no circular imports found`).
  - `npm run docs:rerank-circular -- --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `tools/base-tool-invocation.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `tools/shell.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `core/coreToolHookTriggers.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `test-utils/mock-tool.ts` → `matchingCount: 0`, `matchingCycles: []`
    - `services/shellExecutionService.ts` → `matchingCount: 0`,
      `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md`
    - verified `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and
      `GIT_PREFLIGHT.md` are in sync.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md`
    - source mode `dirty`, `branch` `codex/refactor/main`, `groups` includes one
      process-workflow group with `statuses: ["M "]` (no product edits).
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_CONTRACT_AUDIT.md`
    - slice pre-commit check passed with staged files (`Process Workflow`).
- targeted eslint was not applicable: process-only docs-only audit.
- helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

No new friction beyond required scope checks. The blocking factor is ownership:
there is no single low-risk contract owner that removes duplication without
extending or changing runtime-owned behavior boundaries (`shell.ts` shell
execution semantics, hook behavior, and mock/test surface).

## Outcome

Decision: keep this as process-only and discard a product follow-up from this
seam for now.

- A dedicated runtime-contract slice would be required before any extraction,
  and it would still need to touch behavior-sensitive runtime edges (tool
  execution options path + hook/mocking surfaces) and likely involve larger
  cross-runtime re-typing.
- Safe follow-up action: defer; no edit is started in this slice.

## Open Issues

Execution option ownership is still unresolved. Direct extraction remains
blocked for this seam until a broader runtime contract slice can absorb option
typing without disturbing shell/hook/confirmation behavior.

## Next Step

Close this handoff as process-only and hand off to a broader runtime-contract
slice once the team is ready to explicitly tackle tool execution option
ownership across runtime call paths.
