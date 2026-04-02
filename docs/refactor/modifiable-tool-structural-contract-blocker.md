# Modifiable Tool Structural Contract Blocker

## Purpose

Record the result of retrying the modifiable-tool contract split with a truly
structural contract shape.

## Why This Retry Happened

The previous retry blocker established that the old contract shape still failed
because it depended on `DeclarativeTool` / `tools.ts`.

So this retry changed the contract more aggressively:

- no `DeclarativeTool`
- no `ToolResult`
- no `tools.ts`
- only structural `getModifyContext(...)` plus related modify types

## Attempted Retry

Attempted:

- add `tools/modifiable-tool-contract.ts`
- define only:
  - `ModifyContext`
  - `ModifyResult`
  - `ModifyContentOverrides`
  - structural `ModifiableDeclarativeTool<T>`
  - `isModifiableDeclarativeTool(tool: AnyDeclarativeTool)`
- keep `modifyWithEditor(...)` runtime ownership in
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
- migrate type-only tool consumers again

## Result

- targeted scheduler / confirmation / modifiable-tool tests passed
- core workspace build failed in `modifiable-tool.test.ts` because the new guard
  narrowed to `AnyDeclarativeTool & { getModifyContext(...) }`
- circular eval still failed with `7` new cycles

Representative cycle paths:

- `... -> tools/memoryTool.ts -> tools/tool-names.ts -> tools/mcp-tool.ts -> tools/tools.ts`
- `... -> tools/tools.ts -> tools/mcp-tool.ts -> tools/tool-names.ts -> tools/memoryTool.ts -> ...`

## What This Means

This removes a major uncertainty:

- the remaining blocker is not primarily the modifiable contract shape anymore

Even after removing the `tools.ts` dependency from the contract file itself, the
graph still reconnects through:

- [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- [tool-names.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tool-names.ts)
- [mcp-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/mcp-tool.ts)
- [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)

That means the contract file can be structurally correct and still fail because
the importing tool implementations live on a broader runtime/config path.

## Narrower Conclusion

The next viable seam is no longer:

- `modifiable-tool.ts`
- editor ownership
- contract inheritance shape

It is more likely:

- `memoryTool.ts` acting as both runtime tool implementation and shared config /
  discovery owner in the same graph cluster

## Best Next Route

Shift focus away from modifiable-tool contract retries and back to the memory
side of the graph, but with the new editor/runtime wins already landed.

The next useful planning artifact should identify whether `memoryTool.ts` can be
reduced in a way that avoids the old filename-state mistakes while still
flattening the remaining `memoryTool -> tool-names/mcp-tool/tools.ts` path.

## Do Not Do Next

- retry the same structural `modifiable-tool-contract.ts` shape unchanged
- assume more contract tweaking will solve the remaining cycles by itself

## Current Status

The repo was restored after the failed retry.

Fast validation after rollback should remain:

- core workspace build `PASS`
- circular baseline `PASS (detected=271, baseline=271, resolved=0)`
