# Scheduler Modifiable Rewrite Brief

## Purpose

Define the next practical Phase 3 route after memory filename-state relocation
proved blocked regardless of owner location.

This brief focuses on the scheduler/modifiable seam because:

- it is the other repeated cross-cutting pressure point in the graph
- it affects `memoryTool.ts`, `edit.ts`, `write-file.ts`, and scheduler code
- it can change graph shape without retrying the already-blocked memory-state
  relocation

## Current Shape

[tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
currently imports all of these from
[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts):

- `isModifiableDeclarativeTool`
- `modifyWithEditor`
- `ModifyContext`

That means scheduler currently depends on one mixed file for:

- contract detection
- context typing
- runtime editor orchestration

Meanwhile these tools implement the same mixed contract:

- [edit.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/edit.ts)
- [write-file.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/write-file.ts)
- [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- [mock-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/test-utils/mock-tool.ts)

## What The Scheduler Actually Needs

From inspection of
[tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts),
the scheduler does not need a full declarative-tool inheritance chain.

It needs:

- a guard to determine whether a tool supports modification
- `getModifyContext(signal)`
- the `ModifyContext<T>` shape
- one runtime function to launch editor-based modification

This is narrower than the current
`ModifiableDeclarativeTool<T> extends DeclarativeTool<T, ToolResult>` contract.

## Why The Old Split Failed

The earlier contract-first split failed because it still treated the change as a
bounded extraction from the existing ownership chain.

Observed result:

- `7` new cycles
- new scheduler path through `modifiable-tool.ts`

Likely reason:

- the scheduler still participated in a graph where contract and runtime were
  introduced together
- the split did not reduce scheduler dependence enough before the runtime path
  was recombined

## Design Goal

Move from:

- scheduler -> mixed `modifiable-tool.ts`

To:

- scheduler -> narrow scheduler-facing modifiable contract
- scheduler -> runtime editor adapter only where needed

without forcing `tools.ts` or `DeclarativeTool` into the contract path.

## Target Boundaries

### 1. Scheduler-facing contract

Candidate file:

- `packages/core/src/scheduler/modifiable-call.ts`

Owns:

- `ModifyContext<T>`
- a structural `SchedulerModifiableTool<T>` shape
- a scheduler-local guard or adapter interface

Rules:

- no import from `tools.ts`
- no import from `DeclarativeTool`
- no temp-file/editor runtime code

### 2. Tools-facing runtime helper

Candidate file:

- keep
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  as the runtime/editor helper owner initially

Owns:

- `modifyWithEditor`
- temp file creation
- diff creation
- cleanup

Rules:

- may depend on scheduler-facing `ModifyContext` types
- should stop being the sole owner of the scheduler-visible contract

### 3. Tool implementation adoption

Tool implementations should satisfy the scheduler-facing structural shape
without needing the scheduler to import their full runtime type chain.

That means `edit.ts`, `write-file.ts`, and `memoryTool.ts` can keep runtime
behavior local while exposing the same minimal `getModifyContext(...)` surface.

## Proposed Sequence

### Step 1. Define a scheduler-local contract surface

Add a scheduler-owned contract file that contains only:

- `ModifyContext<T>`
- `SchedulerModifiableTool<T>`

This file must be pure and local to scheduler concerns.

### Step 2. Stop importing `ModifyContext` from `tools/modifiable-tool.ts` in scheduler

Migrate:

- [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
- [tool-modifier.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.test.ts)

so scheduler owns its own structural expectations.

### Step 3. Add a scheduler-local guard or adapter

Do not reuse `isModifiableDeclarativeTool` unchanged if it forces the old mixed
import path back in.

Instead, prefer either:

- a scheduler-local structural guard, or
- a small adapter function local to scheduler

that checks only for `getModifyContext`.

### Step 4. Reconnect runtime editor orchestration explicitly

Only after Steps 1-3 should scheduler call `modifyWithEditor` from the runtime
side.

This keeps contract ownership and runtime ownership distinct in scheduler code.

### Step 5. Re-evaluate tools-side contract consumers

If scheduler no longer imports the mixed file for types and guards, then
re-check whether tool implementations can later migrate their type imports too.

## Non-Goals

Do not start this rewrite by:

- moving `modifyWithEditor`
- moving `edit.ts` or `write-file.ts` runtime logic
- moving `MemoryTool`
- retrying the old `modifiable-tool-contract.ts` split unchanged
- routing new ownership through barrels

## Kill Criteria

Discard immediately if a slice:

- increases the circular baseline above `271`
- reintroduces `DeclarativeTool` or `tools.ts` into the scheduler-local contract
  file
- causes scheduler to depend on broader tool runtime imports than before

## Best Next Slice

The next code attempt should be smaller than the old contract-first split:

1. add a scheduler-local `ModifyContext` and structural modifiable-tool shape
2. migrate scheduler imports only
3. keep tools-side ownership unchanged for that slice
4. run fast build plus circular checks before touching other consumers

## Success Signal

This path is working if scheduler can stop importing type/guard surfaces from
[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
while still using runtime editor orchestration only where required.

Update

- this scheduler-only slice succeeded
- after it landed, a follow-on tools-side contract extraction was retried
- result: still failed with `7` new cycles

Implication:

- removing scheduler from the mixed contract path was useful, but it did not by
  itself unlock the old `modifiable-tool-contract` extraction
- the remaining blocker is now tools/runtime-side graph participation, not
  scheduler contract ownership

Do not do next:

- retry the same tools-side `modifiable-tool-contract.ts` extraction unchanged

See next blocker analysis:

- [modifiable-runtime-blocker-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-runtime-blocker-audit.md)

Current next route:

- [modifiable-editor-adapter-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-brief.md)
