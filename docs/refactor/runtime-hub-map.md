# Runtime Hub Map

## Purpose

Use this document before attempting any runtime extraction from
`packages/core/src/tools/tools.ts`.

The low-risk contract cleanup phase is largely complete. Remaining work is
blocked by runtime dependency cycles, not missing protocol modules. This map is
the checkpoint for choosing the next slice based on graph pressure rather than
trial and error.

## Current Status

- contract and type cleanup is mostly complete
- circular import baseline remains `271`
- recent discarded attempts:
  - `BaseToolInvocation` split: introduced new cycles and broke the runtime
    export surface
  - `isTool` helper split: introduced `59` new cycles
  - `ExecuteOptions` split: introduced `4` new cycles

## Runtime Hub

Primary file:

- `packages/core/src/tools/tools.ts`

High-risk runtime-owned exports still anchored there:

- `BaseToolInvocation`
- `DeclarativeTool`
- `BaseDeclarativeTool`
- `isTool`
- `ExecuteOptions`

Low-risk contract work already moved elsewhere:

- `ToolInvocation`
- `AnyDeclarativeTool`
- `ToolParameterSchema`
- `BackgroundExecutionData`
- `ToolCallConfirmationDetails`
- `hasCycleInSchema`

## Blockers Observed So Far

### `BaseToolInvocation`

- Not safely movable as a thin file split today
- Pulls message bus, approval, confirmation, and invocation runtime behavior
- File split attempt created new cycles and broke downstream runtime imports

Status:

- blocked

### `isTool`

- Looks trivial but participates in `subagent-tool` and barrel-driven cycles
- Tools-local helper extraction still caused large graph expansion

Status:

- blocked

### `ExecuteOptions`

- Depends on `ShellExecutionConfig`
- Moving it out creates a
  `services/shellExecutionService.ts -> tools/* -> tools.ts -> tools/modifiable-tool.ts ...`
  cycle path

Status:

- blocked

## Ranked Next Slice Candidates

### 1. Runtime graph mapping for `tools.ts`

Goal:

- enumerate inbound and outbound edges for each remaining runtime-owned export

Why:

- highest expected value
- lowest implementation risk

Status:

- recommended next step

### 2. Deliberate `BaseDeclarativeTool` dependency audit

Goal:

- identify whether validation-only logic can be separated from class ownership

Why:

- may expose a smaller seam than moving the class itself

Status:

- investigate only after graph map

### 3. Deliberate `BaseToolInvocation` dependency audit

Goal:

- determine whether confirmation/message-bus behavior can be separated from the
  invocation base without crossing `config.ts` or `index.ts`

Why:

- still central, but too risky to move blindly

Status:

- investigate only after graph map

## Do Not Attempt Blindly

- new protocol files for runtime-owned `tools.ts` behavior
- helper extraction just because a function is small
- moving anything that imports or re-exports through `index.ts`
- splitting runtime files without first checking circular impact

## Required Preflight For Runtime Slices

1. Run the tools hub mapping script.
2. Record the exact targeted export(s).
3. List expected new imports and removed imports.
4. Define discard criteria before editing:
   - any circular baseline increase
   - any required gate failure
   - any forced expansion into `config.ts`, `index.ts`, or auth/policy/trust
     behavior

## Suggested Workflow

1. Generate the current import map:
   - `node scripts/autoresearch/eval/map-tools-hub.js`
2. Fill out `docs/process/RUNTIME_SLICE_TEMPLATE.md`
3. Pick one candidate export
4. Run fast checks first:
   - `npm run build --workspace @google/gemini-cli-core`
   - `npm run autoresearch:eval:circular`
5. Only run the full harness if fast checks stay flat
