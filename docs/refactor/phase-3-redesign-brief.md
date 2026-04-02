# Phase 3 Redesign Brief

## Purpose

Define the smallest architectural redesign that can continue slimming Gemini CLI
after Phase 2 exhausted the safe bounded extraction seams.

This brief is for work beyond incremental helper extraction. It assumes:

- Phase 2 safe refactors are already landed
- the circular import baseline must remain at or below `271`
- auth, sandbox, trust, policy, MCP, and config behavior must remain stable

## Phase 2 End State

What succeeded:

- protocol/type ownership moved off
  [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)
  for several shared contracts
- kept runtime-local extractions:
  - [schema-augmentation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/schema-augmentation.ts)
  - [schema-validation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/schema-validation.ts)

What failed repeatedly:

- helper-only moves out of `tools.ts`
- `memoryTool` utility extraction when the new module imported `Storage`
- contract-first `modifiable-tool` split

Meaning:

- the remaining problem is no longer local helper ownership
- the remaining problem is module-level dependency topology

## Primary Architectural Problem

The persistent knot is not one file. It is this multi-module cluster:

- [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)
- [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
- [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- scheduler paths using tool modification
- config/prompt/utils paths using memory-file helpers

Symptoms:

- any new helper imported by `tools.ts` tends to recreate:
  `memoryTool -> modifiable-tool -> tools.ts -> helper`
- any shared module that imports `Storage` tends to explode into
  config/prompt/utils cycles
- any scheduler-facing contract split can create new scheduler loops unless the
  runtime ownership chain is changed with it

## Design Goal

Move from:

- `tools.ts` as a broad runtime hub
- `memoryTool.ts` as both tool implementation and utility/config source
- `modifiable-tool.ts` as both contract and editor-runtime file

To:

- a thinner `tools.ts` runtime owner
- memory configuration separated from memory tool runtime through a boundary
  that does not import `Storage` into broad shared paths
- modifiable-tool contract separated from editor behavior through a boundary
  that does not depend on `DeclarativeTool`
- scheduler code depending on stable narrow contracts instead of runtime-heavy
  tool modules

## Target Boundaries

### 1. Tool runtime base boundary

Keep runtime class ownership together initially:

- `BaseToolInvocation`
- `DeclarativeTool`
- `BaseDeclarativeTool`

Reason:

- repeated evidence shows these are not safely movable piecemeal
- Phase 3 should avoid splitting them until surrounding pressure is reduced

### 2. Memory configuration boundary

Separate “memory filename and discovery configuration” from “memory tool
runtime” without importing `Storage` into the shared module.

Target idea:

- shared memory filename state and filename list logic live in a config-neutral
  module
- path resolution that needs `Storage` stays behind a runtime-facing adapter
  closer to the tool implementation

Design rule:

- a shared memory config module may not import `Storage`

### 3. Modifiable contract boundary

Separate “tool is modifiable” shape from editor/diff runtime behavior.

Target idea:

- contract module defines `ModifyContext` and a structural modifiable-tool shape
- runtime editor module owns `modifyWithEditor`
- scheduler depends on the contract and editor runtime separately

Design rule:

- contract module may not import `DeclarativeTool` from `tools.ts`

### 4. Scheduler integration boundary

The scheduler-side modify flow should stop being the first place where contract
and runtime ownership are recombined implicitly.

Target idea:

- scheduler operates on a narrow “modifiable call” contract
- editor runtime remains an implementation detail behind that contract

Design rule:

- do not let scheduler imports widen through `index.ts`, `config.ts`, or broad
  tool barrels

## Proposed Phase 3 Sequence

### Step 1. Write boundary-specific slice templates

Create explicit slice plans for:

- memory configuration boundary
- modifiable contract boundary
- scheduler integration boundary

Purpose:

- stop treating all runtime cuts as equivalent
- each slice should list forbidden imports up front

### Step 2. Introduce a config-neutral memory filename state module

Scope:

- only filename state and filename list behavior
- no `Storage`
- no path resolution

Why first:

- broad non-tool consumers need filename state, not runtime tool behavior
- this is the cleanest place to reduce `memoryTool.ts` amplification

Update:

- this was attempted and discarded
- even without `Storage` or path helpers, moving filename state into a shared
  module still introduced `7` new cycles through config/prompt paths

Implication:

- Phase 3 cannot start with a bounded memory filename-state extraction
- the graph coupling is deeper than just `Storage`

### Step 3. Introduce a structural modifiable contract module

Scope:

- `ModifyContext`
- structural modifiable-tool interface
- no `DeclarativeTool`
- possibly no runtime guard initially if the guard itself pulls graph pressure

Why second:

- tool implementations can adopt contract types without yet moving editor logic

### Step 4. Add runtime adapters instead of direct shared-module moves

Scope:

- keep path resolution and editor behavior in runtime-local modules
- expose narrow adapter functions instead of moving whole utility clusters

Why:

- prior failures show that direct extraction increases graph participation

### Step 5. Re-evaluate `tools.ts` only after surrounding pressure drops

Only after Steps 2-4 land safely should we retry:

- `BaseDeclarativeTool.build()`
- `DeclarativeTool.clone()`
- other runtime helper seams

## Non-Goals

Phase 3 should not start by:

- moving `BaseToolInvocation`
- moving `ExecuteOptions`
- moving `isTool`
- deleting auth/MCP/sandbox/policy/trust logic
- repo-wide package splitting

## Success Criteria

Phase 3 is working if we can achieve at least one of these without increasing
the circular baseline:

- non-tool modules stop importing memory-related configuration from
  `memoryTool.ts`
- tool implementations stop importing modifiable contract types from the same
  file that owns editor runtime behavior
- scheduler tool-modifier depends on narrower contracts and fewer runtime-heavy
  tool modules

## Kill Criteria

Discard any Phase 3 slice immediately if:

- circular baseline increases
- the slice introduces `Storage` into a broad shared module
- the slice introduces `DeclarativeTool` into a new contract/shared module
- the slice forces changes through `index.ts` or broad public barrels
- the slice widens into auth, sandbox, policy, trust, MCP, or unrelated config
  behavior

## Recommended First Phase 3 Deliverable

The first implementation slice was intended to be a config-neutral memory
filename state module.

Result:

- attempted and discarded

Therefore:

- Phase 3 should now pause bounded extraction work
- the next deliverable should be a dependency-graph rewrite plan focused on the
  config/prompt/utils/tool cluster rather than another small slice

Follow-on plan:

- [phase-3-dependency-graph-rewrite-plan.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/phase-3-dependency-graph-rewrite-plan.md)
