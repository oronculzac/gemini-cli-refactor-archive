# BaseToolInvocation Dependency Audit

## Purpose

Assess whether `BaseToolInvocation` is a viable next runtime slice after the
contract-cleanup and `ExecuteOptions` reduction phases.

## Summary

`BaseToolInvocation` is a very high-pressure symbol, but its logic is primarily
focused on the tool confirmation lifecycle via `MessageBus`.

Current view:

- it does not depend on `DeclarativeTool` or `BaseDeclarativeTool`.
- it depends on `MessageBus`, `ToolCallConfirmationDetails`, `ToolResult`, and
  `ExecuteOptions`.
- it is a direct base class for almost every tool invocation in the codebase.

Practical implication:

- a direct move to a new file is likely to be safe from a "downward" dependency
  perspective (it doesn't pull in much of `tools.ts`).
- however, it is a "hub" symbol, so its movement will affect many files.
- any move must preserve the exact signature of `execute(...)` and the
  confirmation flow behavior.

## Current Consumers

Direct imports of `BaseToolInvocation` currently include 34 files (from graph
map). Almost every built-in tool in `packages/core/src/tools/` extends it.

## Responsibility Split

### `BaseToolInvocation`

Owns:

- constructor state (params, messageBus, names, annotations, etc.)
- `shouldConfirmExecute()` orchestration
- `getMessageBusDecision()` async handshake
- `publishPolicyUpdate()` helper
- `getConfirmationDetails()` default UI
- `toJSON()` serialization

Dependencies:

- `MessageBus` (confirmation-bus)
- `ToolCallConfirmationDetails` (protocol)
- `ToolResult` (protocol)
- `ExecuteOptions` (local to `tools.ts`)
- `randomUUID` (node:crypto)

## Key Observation

The primary coupling for `BaseToolInvocation` is to the **Confirmation Bus**.

If `BaseToolInvocation` moves, it should probably take `ExecuteOptions` with it,
or `ExecuteOptions` should move first to a shared location, since both
`BaseToolInvocation` and `DeclarativeTool` (via `buildAndExecute`) depend on it.

## Ranked Candidate Seams

### 1. Extract `ExecuteOptions` to a shared runtime type module

Why:

- it is the main shared type between the invocation and the tool builder.
- recent reduction work already made it mostly structural in consumers.
- moving it out of `tools.ts` first simplifies moving both base classes later.

### 2. Direct `BaseToolInvocation` split

Why:

- it has a very clean boundary (does not import `DeclarativeTool`).
- it is a leaf in the `tools.ts` internal dependency graph (nothing else in
  `tools.ts` depends on its _implementation_, only the `ToolInvocation` type).

Risk:

- widespread import churn.

### 3. Move `BaseToolInvocation` and `ExecuteOptions` together

Why:

- they are both part of the "invocation runtime" layer.
- keeps the number of new modules low.

## Recommended Next Slice

Attempt a clean split of `BaseToolInvocation` and `ExecuteOptions` into a new
dedicated module: `packages/core/src/tools/base-tool-invocation.ts`.

Validation:

- focused tool tests (e.g. `base-tool-invocation.test.ts`)
- circular baseline check
- core workspace build
