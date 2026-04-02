# DeclarativeTool Runtime Audit

## Purpose

Assess the remaining runtime-owned methods on `DeclarativeTool` after the schema
augmentation and schema validation helper extractions.

This audit focuses on:

- `clone()`
- `buildAndExecute()`
- `silentBuild()`
- `validateBuildAndExecute()`

## Summary

`DeclarativeTool` still owns important runtime behavior, but the remaining
methods are not equally risky.

Current view:

- `clone()` is the least-coupled remaining method
- `buildAndExecute()` is coupled to `ExecuteOptions` and invocation execution
- `silentBuild()` is tiny but only useful as part of `validateBuildAndExecute()`
- `validateBuildAndExecute()` is part of the protocol contract and is exercised
  by multiple tools and tests

Practical implication:

- if another runtime helper extraction is attempted, `clone()` is the best next
  seam to inspect
- `buildAndExecute()` / `validateBuildAndExecute()` should not be moved blindly

Update:

- a tools-local `clone()` helper split was attempted and discarded
- it introduced a new circular path through
  `memoryTool -> modifiable-tool -> tools.ts -> clone-tool.ts`
- so `clone()` is no longer a viable helper seam in the current graph

## Current Consumers

Observed consumers:

- `clone()` is used directly in `agents/local-executor.ts`
- `validateBuildAndExecute()` is used by tools/tests such as `ask-user` and
  `tools.test.ts`
- `buildAndExecute()` is used directly by tests such as tracker tools and
  write-todos

This means:

- `clone()` has low direct pressure
- `validateBuildAndExecute()` and `buildAndExecute()` have broader behavioral
  expectations even if their raw import count is modest

## Responsibility Split

### `clone()`

Owns:

- prototype-preserving shallow clone behavior
- optional `messageBus` replacement on the cloned instance

Dependencies:

- `MessageBus`
- object/prototype manipulation only

Risk profile:

- relatively self-contained
- no `ToolInvocation`
- no `ExecuteOptions`
- no policy or scheduler behavior

Assessment:

- blocked in the current graph

### `buildAndExecute()`

Owns:

- convenience execution path from params to invocation result

Dependencies:

- `this.build(params)`
- `ToolInvocation.execute(...)`
- `ExecuteOptions`
- `ToolLiveOutput`

Risk profile:

- tied directly to the runtime invocation contract
- any helper move risks recreating `ExecuteOptions`-adjacent graph pressure

Assessment:

- blocked until a cleaner `ExecuteOptions` boundary exists

### `silentBuild()`

Owns:

- converting thrown build errors into `Error` values

Dependencies:

- `this.build(params)`

Risk profile:

- tiny helper
- but not independently valuable outside `validateBuildAndExecute()`

Assessment:

- do not extract alone

### `validateBuildAndExecute()`

Owns:

- invalid-params error shaping
- execution-failure error shaping
- non-throwing runtime path

Dependencies:

- `silentBuild()`
- `ToolErrorType`
- `ToolResult`
- `ToolInvocation.execute(...)`

Risk profile:

- contract-visible behavior
- tests already cover both invalid-build and execution-failure paths
- couples runtime execution with standardized error formatting

Assessment:

- higher risk than `clone()`
- not a good blind helper candidate

## Ranked Candidate Seams

### 1. Audit `clone()` extraction

Why:

- lowest direct pressure
- no `ExecuteOptions`
- no invocation execution path
- only one observed direct runtime consumer

Kill criteria:

- any circular baseline increase
- any requirement to route through `index.ts`
- any need to change public protocol contracts

Result:

- attempted and discarded due to a new circular dependency

### 2. Keep `buildAndExecute()` and `validateBuildAndExecute()` in place

Why:

- they are runtime-visible convenience behavior, not just local helpers
- moving them would likely recreate previously observed runtime hub pressure

### 3. Do not extract `silentBuild()` by itself

Why:

- too small to justify a new module
- meaningful only as part of `validateBuildAndExecute()`

## Recommended Next Slice

If proceeding with `DeclarativeTool`, do not try another helper-only extraction
first.

Instead:

- treat the remaining issue as module-level graph pressure
- avoid moving `clone()`, `buildAndExecute()`, or `validateBuildAndExecute()`
  without a broader dependency-cut plan
- discard immediately if any new slice recreates the
  `memoryTool -> modifiable-tool -> tools.ts -> helper` cycle path

## Do Not Do Next

- direct `DeclarativeTool` file split
- `DeclarativeTool.clone()` helper extraction
- `buildAndExecute()` helper extraction
- `validateBuildAndExecute()` helper extraction
- `silentBuild()` standalone extraction
