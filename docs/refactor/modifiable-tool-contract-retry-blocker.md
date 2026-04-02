# Modifiable Tool Contract Retry Blocker

## Purpose

Record the result of retrying the contract-only `modifiable-tool-contract.ts`
split after the editor-path improvements landed.

## Why This Retry Happened

Two meaningful prerequisites are now landed:

1. `ExternalEditorClosed` ownership moved out of `openDiff(...)`
2. `editor.ts` was successfully split into:
   - [editor-common.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-common.ts)
   - [editor-diff.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-diff.ts)
   - selection flow remaining in
     [editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)

That removed the old direct `modifiable-tool.ts -> utils/editor.ts` blocker
path, so the contract split was worth retrying from the new baseline.

## Attempted Retry

Attempted:

- add `tools/modifiable-tool-contract.ts`
- move:
  - `ModifiableDeclarativeTool`
  - `ModifyContext`
  - `ModifyResult`
  - `ModifyContentOverrides`
  - `isModifiableDeclarativeTool`
- keep `modifyWithEditor(...)` runtime ownership in
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
- migrate type consumers:
  - [edit.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/edit.ts)
  - [write-file.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/write-file.ts)
  - [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
  - [mock-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/test-utils/mock-tool.ts)

## Result

- targeted scheduler / modifiable-tool tests passed
- core workspace build passed
- circular eval failed with `7` new cycles

Representative new paths:

- `... -> tools/tools.ts -> tools/modifiable-tool-contract.ts -> tools/memoryTool.ts -> utils/ignorePatterns.ts -> ...`
- `... -> tools/modifiable-tool-contract.ts -> tools/tools.ts`

## What This Means

The editor-path blockers were real, and fixing them helped.

But they were not the only blockers.

This retry shows the remaining cycle pressure is now dominated by the contract
side itself, especially:

- `ModifiableDeclarativeTool` still tying the contract file back to
  [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)
- [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
  still sitting on the config/utils path that reconnects those imports

## Narrower Conclusion

The old blocker rationale was:

- runtime editor orchestration was too entangled

The new blocker rationale is narrower:

- a contract file that still depends on `DeclarativeTool` / `tools.ts` is not
  viable, even after the editor runtime is flattened

## Best Next Route

If this seam is retried again, it must be a different contract shape:

- structural modifiable contract only
- no import from `tools.ts`
- no import from `DeclarativeTool`

That likely means a much smaller surface such as:

- `getModifyContext(...)`
- possibly `name` / `displayName` if truly required

and leaving declarative-tool inheritance completely outside the contract file.

## Do Not Do Next

- retry the same `modifiable-tool-contract.ts` shape unchanged
- assume the editor-path wins fully unlocked the old contract split

## Current Status

The repo was restored after the failed retry.

Fast validation after rollback should remain:

- core workspace build `PASS`
- circular baseline `PASS (detected=271, baseline=271, resolved=0)`

Follow-on retry update

- the seam was retried again with a fully structural contract shape
- it still failed

New implication:

- the remaining blocker is no longer primarily `DeclarativeTool` inheritance
- the graph now reconnects mainly through `memoryTool.ts` and related
  tool-runtime files

See:

- [modifiable-tool-structural-contract-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-tool-structural-contract-blocker.md)
