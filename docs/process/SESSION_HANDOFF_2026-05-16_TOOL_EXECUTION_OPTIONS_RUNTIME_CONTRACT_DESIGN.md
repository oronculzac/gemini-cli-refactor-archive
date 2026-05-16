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

Read-only option-flow inspection across `protocol/tool-invocation.ts`,
`tools/base-tool-invocation.ts`, `tools/shell.ts`,
`core/coreToolHookTriggers.ts`, `test-utils/mock-tool.ts`, and
`services/shellExecutionService.ts` was completed.

The effective ownership boundary is:

- `protocol/tool-invocation.ts` owns only a generic `TExecuteOptions` surface
  (`TExecuteOptions = unknown`), which currently provides a safe transport slot.
- `tools/base-tool-invocation.ts` concretizes that contract as its local
  `ExecuteOptions` and currently imports `ShellExecutionConfig` from
  `services/shellExecutionService.ts`.
- `tools/shell.ts`, `core/coreToolHookTriggers.ts`, and
  `test-utils/mock-tool.ts` each currently duplicate that same
  `{ shellExecutionConfig, setExecutionIdCallback }` alias locally.
- `tools/tools.ts` remains the runtime-hub export point for `ExecuteOptions`,
  which is currently the only stable anchor for package-public compatibility.

This points to a potential safe future owner:

- a new protocol-level shared execution-options contract with opaque execution
  fields (e.g. `shellExecutionConfig: unknown`) and callback shape, then
  concrete typed specialization only at the runtime boundary
  (`base`/`shell`/hook tests that need strict `ShellExecutionConfig` typing).

## Validation

- validated for current `Tool Execution Options Runtime Contract Design`:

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
- `npm run docs:rerank-circular -- --target protocol/tool-invocation.ts --target tools/base-tool-invocation.ts --target tools/shell.ts --target core/coreToolHookTriggers.ts --target test-utils/mock-tool.ts --target services/shellExecutionService.ts --top 25`
  - `cycleCount: 0` (`0 new cycles beyond baseline`)
  - `protocol/tool-invocation.ts` → `matchingCount: 0`, `matchingCycles: []`
  - `tools/base-tool-invocation.ts` → `matchingCount: 0`, `matchingCycles: []`
  - `tools/shell.ts` → `matchingCount: 0`, `matchingCycles: []`
  - `core/coreToolHookTriggers.ts` → `matchingCount: 0`, `matchingCycles: []`
  - `test-utils/mock-tool.ts` → `matchingCount: 0`, `matchingCycles: []`
  - `services/shellExecutionService.ts` → `matchingCount: 0`,
    `matchingCycles: []`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md`
  - verified `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and
    `GIT_PREFLIGHT.md` are in sync.
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md`
  - source mode `dirty` after docs-only handoff/process docs updates (`groups`
    has process-workflow with `statuses: [\"M \"]`).
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_EXECUTION_OPTIONS_RUNTIME_CONTRACT_DESIGN.md`
  - slice pre-commit check passed using staged files.
- targeted eslint was not applicable: process-only docs-only design audit.
- helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

Current friction is reduced vs prior slices: there is a viable contract owner
shape, but it must remain protocol-safe.

- Directly moving `ExecuteOptions` as-is is blocked by its current
  `ShellExecutionConfig` coupling in `base-tool-invocation.ts` (runtime service
  dependency in protocol-facing type usage).
- Safe path requires:
  1. introducing a protocol-level shared execution-options contract with a
     non-runtime typed shell-config field, and
  2. specializing/typing that field at runtime edges (`base-tool-invocation.ts`
     and tests) without increasing circularity.
- Any follow-up must preserve the exported `tools.ts` contract surface and avoid
  new dependencies on `config.ts`/`index.ts`.

## Outcome

Outcome: process-only decision complete. A future product slice is
**conditionally safe** if scoped to a protocol-first shared contract extraction:

- keep `tools.ts` export compatibility (`ExecuteOptions`, `ToolInvocation`)
  intact;
- add a protocol-owned shared option contract (or shared helper type) with
  runtime-safe loosened `shellExecutionConfig` typing;
- keep runtime strict typing as a local specialization in
  `base-tool-invocation.ts` and runtime callers.

If this path is rejected, the fallback remains process-only with no
execution-options behavior change.

## Open Issues

Previous direct `ExecuteOptions` and local option-alias slices are blocked. This
design slice now identifies a conditional safe route: protocol-level contract
ownership plus runtime specialization. The remaining open issue is confirming a
consensus implementation order for protocol contract introduction before any
behavioral change.

## Next Step

Create a follow-up product slice that introduces the protocol runtime-contract
owner proposed above (same scope plus focused contract file), then run the full
required validation and pre-commit checks before any runtime behavior edits.
