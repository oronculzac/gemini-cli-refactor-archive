# Editor Utils Split Blocker

## Purpose

Record the result of the first direct split attempt for
[utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts).

## Attempted Slice

Attempted:

- add `utils/editor-common.ts`
- add `utils/editor-diff.ts`
- keep selection flow in `utils/editor.ts`
- move only `getDiffCommand(...)` and `openDiff(...)` to `editor-diff.ts`
- update
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  to import `openDiff(...)` from `editor-diff.ts`

This was the first direct attempt to split editor selection/event ownership from
diff-launch runtime ownership.

## Result

- targeted `editor.test.ts` and `modifiable-tool.test.ts` passed
- core workspace build passed
- circular eval failed with `1` new cycle

Representative cycle:

- `confirmation-bus/message-bus.ts -> confirmation-bus/types.ts -> scheduler/types.ts -> policy/types.ts -> services/sandboxManager.ts -> sandbox/utils/commandSafety.ts -> utils/shell-utils.ts -> utils/fileUtils.ts -> utils/ignorePatterns.ts -> tools/memoryTool.ts -> tools/modifiable-tool.ts -> utils/editor-diff.ts -> utils/events.ts -> tools/mcp-client.ts`

## What This Means

The split moved the diff-launch code into its own file, but that file still
imported `coreEvents` for `ExternalEditorClosed`.

So the new module still participated in the same event-driven path:

- `editor-diff.ts -> utils/events.ts -> tools/mcp-client.ts`

That means the direct module split is not sufficient while `openDiff(...)` still
owns event emission.

## Implication

The remaining bottleneck is now more specific:

- not just "`openDiff(...)` lives next to `resolveEditorAsync(...)`"
- but also "`openDiff(...)` itself still depends on `coreEvents`"

So the next viable route is narrower and more concrete:

1. make `openDiff(...)` pure with respect to event emission, or
2. inject/editor-close signaling outside the diff-launch helper, or
3. move `ExternalEditorClosed` emission to a higher owner than the diff-launch
   module

## Do Not Do Next

- retry the same `editor-common.ts` / `editor-diff.ts` split unchanged
- retry the thin tools-local adapter unchanged
- retry scheduler-side launcher injection unchanged

## Current Status

The repo was restored after the failed attempt.

Fast validation after rollback should remain:

- core workspace build `PASS`
- circular baseline `PASS (detected=271, baseline=271, resolved=0)`
