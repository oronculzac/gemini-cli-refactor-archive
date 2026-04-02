# Modifiable Editor Adapter Blocker

## Purpose

Record the result of the first adapter-first code attempt for the remaining
`modifyWithEditor(...)` runtime seam.

## Attempted Slice

Attempted:

- add `packages/core/src/tools/editor-diff-adapter.ts`
- move only the `openDiff(...)` call behind `openEditorDiff(...)`
- keep all temp-file, diff, and cleanup logic in
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)

This was the smallest behavior-preserving runtime move available after the kept
scheduler-local contract slice.

## Result

- targeted `modifiable-tool` tests passed
- core workspace build passed
- circular eval failed with `1` new cycle

Representative cycle:

- `confirmation-bus/message-bus.ts -> confirmation-bus/types.ts -> scheduler/types.ts -> policy/types.ts -> services/sandboxManager.ts -> sandbox/utils/commandSafety.ts -> utils/shell-utils.ts -> utils/fileUtils.ts -> utils/ignorePatterns.ts -> tools/memoryTool.ts -> tools/modifiable-tool.ts -> tools/editor-diff-adapter.ts -> utils/editor.ts -> utils/events.ts -> tools/mcp-client.ts`

## What This Means

The adapter did isolate the editor import edge physically, but not
architecturally.

The new file still sat on the same runtime side of the graph:

- `memoryTool.ts -> modifiable-tool.ts -> editor-diff-adapter.ts -> utils/editor.ts -> utils/events.ts`

So the event-driven editor path remained connected to the same broad cycle
class, and the new adapter simply became another node in that path.

## Implication

This means a thin tools-local wrapper around `openDiff(...)` is not enough.

The remaining problem is not just:

- "can `modifiable-tool.ts` stop importing `utils/editor.ts` directly?"

It is:

- "which part of the editor/event runtime needs to be inverted so tools-local
  code does not participate in the `utils/events.ts -> tools/mcp-client.ts`
  path?"

## Revised Next Route

Do not retry the thin adapter unchanged.

The next useful design work should inspect whether editor launch needs one of
these broader inversions instead:

1. pass an editor-launch function into `modifyWithEditor(...)` from the caller
   side
2. separate editor selection / event signaling from pure diff launch behavior
3. move the modifiable edit flow behind a higher-level runtime service boundary
   instead of another tools-local helper

## Do Not Do Next

- retry `editor-diff-adapter.ts` unchanged
- combine the thin adapter with another contract move in the same slice
- treat the failed thin adapter as evidence that all editor-boundary work is
  impossible

## Current Status

The repo was fully restored after the failed attempt.

Fast validation after rollback should remain:

- core workspace build `PASS`
- circular baseline `PASS (detected=271, baseline=271, resolved=0)`
