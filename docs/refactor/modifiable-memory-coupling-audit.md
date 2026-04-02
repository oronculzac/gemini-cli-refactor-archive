# Modifiable Tool And Memory Coupling Audit

## Purpose

Map the repeated circular path that blocked recent helper-only extractions:

- `memoryTool.ts`
- `modifiable-tool.ts`
- `tools.ts`

The goal is to identify the first structural cut that could reduce runtime hub
pressure without retrying already-failed helper moves.

## Summary

The repeated blocker is not a single helper. It is the combined participation of
these modules in the same graph:

- `memoryTool.ts` imports runtime classes from `tools.ts`
- `memoryTool.ts` implements the modifiable-tool contract
- `modifiable-tool.ts` imports `DeclarativeTool` from `tools.ts`
- multiple non-tool modules import utility functions directly from
  `memoryTool.ts`

Practical implication:

- helper extraction from `tools.ts` keeps creating new cycles because the graph
  already routes through `memoryTool -> modifiable-tool -> tools.ts`
- the next meaningful slice probably is not inside `tools.ts` itself
- the better target is reducing `memoryTool.ts` or `modifiable-tool.ts`
  dependence on runtime classes from `tools.ts`

## Current Graph Pressure

### `modifiable-tool.ts`

Owns:

- `ModifiableDeclarativeTool`
- `ModifyContext`
- `ModifyResult`
- `ModifyContentOverrides`
- `isModifiableDeclarativeTool`
- `modifyWithEditor`

Key dependency:

- imports `DeclarativeTool` from `tools.ts` for the interface extension

Consumers:

- scheduler tool-modifier
- `edit.ts`
- `write-file.ts`
- `memoryTool.ts`
- mock/test utilities

Observation:

- this file mixes a runtime editor/diff utility with a type contract that pulls
  `tools.ts` into the graph

### `memoryTool.ts`

Owns:

- `MemoryTool`
- memory file helpers such as `setGeminiMdFilename`,
  `getCurrentGeminiMdFilename`, `getAllGeminiMdFilenames`, and memory path
  helpers
- modifiable-memory behavior through `getModifyContext()`

Key dependencies:

- imports `BaseDeclarativeTool`, `BaseToolInvocation`, and confirmation detail
  types from `tools.ts`
- imports `ModifiableDeclarativeTool` / `ModifyContext` from
  `modifiable-tool.ts`

Non-tool consumers:

- `config.ts`
- prompt/provider modules
- memory discovery utilities
- ignore-pattern utilities
- package barrel re-exports

Observation:

- `memoryTool.ts` is doing double duty as both a runtime tool implementation and
  a shared utility/config source
- that makes it a graph amplifier

## Why Helper Extractions Failed

Recent discarded seams:

- `BaseDeclarativeTool.build()` helper split
- `DeclarativeTool.clone()` helper split

Both created the same shape:

- `memoryTool -> modifiable-tool -> tools.ts -> <new helper>`

Interpretation:

- the graph is sensitive to any new `tools/*` helper imported by `tools.ts`
- the blocking issue is module participation, not helper complexity

## Candidate Structural Cuts

### 1. Split memory file utility exports away from `memoryTool.ts`

Potential target:

- move filename/path helpers and related constants to a dedicated tools-local or
  utils-local module

Why it may help:

- reduces non-tool imports of the runtime-heavy `memoryTool.ts`
- decouples config/prompt/utils code from the tool implementation module

Risk:

- may require careful public export compatibility handling
- does not directly solve `modifiable-tool.ts -> tools.ts`

Assessment:

- attempted and blocked in the current graph

Observed failure:

- moving memory filename/path helpers into a shared module introduced `7` new
  cycles
- the shared module pulled `Storage` into prompt/config/utils import paths
- the result was broader graph expansion beyond the original
  `memoryTool -> modifiable-tool -> tools.ts` blocker path

### 2. Separate modifiable-tool contract types from editor runtime helpers

Potential target:

- move `ModifiableDeclarativeTool` / `ModifyContext` contract types away from
  `modifyWithEditor`

Why it may help:

- scheduler/tests may only need the contract and guard
- runtime editor helper could remain isolated

Risk:

- current `ModifiableDeclarativeTool` extends `DeclarativeTool`, which may still
  keep the `tools.ts` edge unless the contract shape is changed carefully

Assessment:

- second-best structural candidate

### 3. Do not retry `tools.ts` helper-only moves first

Reason:

- they are repeatedly reproducing the same blocked cycle path

Assessment:

- blocked as a near-term route

## Recommended Next Slice

The next bounded structural slice should not be a direct shared-module extract
of memory file utilities.

Instead:

- treat `memoryTool.ts` utility exports as coupled to `Storage`
- only revisit them if a new module can avoid importing `Storage`, or if the
  extraction is narrowed to a runtime-local surface
- avoid changing scheduler behavior
- avoid touching `BaseToolInvocation`, `ExecuteOptions`, or `isTool`

## Do Not Do Next

- another helper-only extraction from `tools.ts`
- direct memory utility extraction that imports `Storage`
- a direct `memoryTool.ts` class split
- a direct `modifiable-tool.ts` runtime split without first separating contract
  vs utility concerns
