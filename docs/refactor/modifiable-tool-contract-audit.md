# Modifiable Tool Contract Audit

## Purpose

Assess whether `modifiable-tool.ts` can be split into:

- a contract-only surface for tool implementations and scheduler code
- a runtime/editor helper surface for `modifyWithEditor`

This is the next viable Phase 2 route after:

- `tools.ts` helper seams were blocked
- `memoryTool` utility extraction with shared `Storage` was blocked

## Summary

`modifiable-tool.ts` currently mixes two different concerns:

- contract types:
  - `ModifiableDeclarativeTool`
  - `ModifyContext`
  - `ModifyResult`
  - `ModifyContentOverrides`
  - `isModifiableDeclarativeTool`
- runtime editor behavior:
  - `modifyWithEditor`
  - temp file creation / diff generation / cleanup

Practical implication:

- this file is a better structural split candidate than another `tools.ts`
  helper extraction
- the likely first cut is separating contract types from editor runtime helpers
- the critical design constraint is removing the `DeclarativeTool` dependency
  from the contract side

## Current Consumers

### Contract consumers

Observed contract-only or mostly-contract consumers:

- [edit.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/edit.ts)
- [write-file.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/write-file.ts)
- [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- [mock-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/test-utils/mock-tool.ts)
- [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)

### Runtime helper consumer

Observed runtime-editor consumer:

- [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)

Interpretation:

- many files need the contract
- only one main runtime path needs `modifyWithEditor`

## Main Coupling Problem

Today the contract type is defined as:

- `ModifiableDeclarativeTool<T> extends DeclarativeTool<T, ToolResult>`

That means the contract side imports:

- `DeclarativeTool` from
  [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)
- `ToolResult` from protocol

This is likely why `modifiable-tool.ts` participates in the repeated:

- `memoryTool -> modifiable-tool -> tools.ts -> helper`

cycle path.

## Candidate Safer Contract Shape

Instead of extending `DeclarativeTool`, the contract could become a structural
shape such as:

- `name`
- `displayName`
- `getModifyContext(...)`

If scheduler/runtime guard logic needs more, it can rely on the existing
`AnyDeclarativeTool` surface separately rather than forcing the modifiable
contract to inherit from `DeclarativeTool`.

Implication:

- contract module could depend on protocol types and a small local context type
- runtime editor helper could depend on the contract module
- `tools.ts` would no longer need to sit in the middle of the contract path

## Proposed Split

### 1. Contract module

Potential file:

- `packages/core/src/tools/modifiable-tool-contract.ts`

Owns:

- `ModifyContext`
- `ModifyResult`
- `ModifyContentOverrides`
- a structural `ModifiableToolLike<TParams>` or renamed
  `ModifiableDeclarativeTool<TParams>`
- `isModifiableDeclarativeTool`

Constraints:

- must not import `DeclarativeTool` from `tools.ts`
- should prefer `AnyDeclarativeTool` or a structural shape if needed

### 2. Runtime editor module

Potential file:

- keep
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  as the runtime helper owner or rename it later

Owns:

- `modifyWithEditor`
- temp file creation
- diff creation
- cleanup helpers

Dependencies:

- `ModifyContext`
- `ModifyContentOverrides`
- editor runtime utilities

## Recommended Slice Order

1. Introduce a contract-only module.
2. Migrate type-only consumers (`edit.ts`, `write-file.ts`, `memoryTool.ts`,
   `mock-tool.ts`) to it.
3. Migrate scheduler imports if the guard/runtime split stays flat.
4. Only then consider shrinking `modifiable-tool.ts` runtime ownership.

## Kill Criteria

Discard immediately if:

- circular baseline increases
- the contract module still needs to import `DeclarativeTool` from `tools.ts`
- scheduler/tool-modifier needs broader runtime imports than before
- the split forces changes through `index.ts` or unrelated public barrels

## Recommended Next Slice

The next Phase 2 code slice should be:

- add a contract-only modifiable-tool module
- keep `modifyWithEditor` in the existing runtime file
- migrate only type consumers first
- run fast build plus circular checks before any wider migration

Update:

- this contract-first split was attempted and discarded
- it introduced `7` new cycles, including a new scheduler path through
  `modifiable-tool.ts`
- the attempted contract shape did remove `DeclarativeTool` from the type
  surface, but that was not sufficient to keep the graph flat

Implication:

- even contract-first separation is blocked in the current graph
- finishing Phase 2 now likely requires a broader dependency redesign rather
  than another bounded extraction slice

Retry update after editor-path wins

- the split was retried after:
  - moving `ExternalEditorClosed` ownership
  - splitting `editor.ts`
- the retry still failed with `7` new cycles

New implication:

- the remaining blocker is now more clearly the contract shape itself
- a contract file that still imports `DeclarativeTool` / `tools.ts` is not
  viable, even after the editor runtime no longer dominates the cycle path

See blocker note:

- [modifiable-tool-contract-retry-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-tool-contract-retry-blocker.md)

## Do Not Do Next

- another helper-only extraction from `tools.ts`
- another shared-module extraction from `memoryTool.ts` that imports `Storage`
- the same contract-first `modifiable-tool` split unchanged
- a full `modifiable-tool.ts` runtime split before contract separation
