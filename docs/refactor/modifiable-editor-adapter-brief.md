# Modifiable Editor Adapter Brief

## Purpose

Define the next deliberate Phase 3 seam after the kept scheduler-local contract
slice and the failed tools-side `modifiable-tool-contract.ts` follow-on.

The current blocker is no longer the modifiable contract itself. It is the
runtime editor path owned by
[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts).

## Current Runtime Shape

[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
currently owns all of these responsibilities:

- structural modifiable-tool contract types
- scheduler-facing guard behavior
- temp file creation for modify flows
- diff reconstruction after editor changes
- temp file cleanup
- direct editor launch via
  [utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)

Inside the file, only one direct edge reaches the editor/event graph:

- `modifyWithEditor(...) -> openDiff(...)`

Everything else in the file is local runtime work:

- `createTempFilesForModify(...)`
- `getUpdatedParams(...)`
- `deleteTempFiles(...)`

## Why The Last Attempt Still Failed

The tools-side contract follow-on moved type ownership, but left this runtime
shape intact:

- `tool-modifier.ts -> modifyWithEditor -> modifiable-tool.ts -> utils/editor.ts -> utils/events.ts`

That path still reconnects into the broader scheduler and agent graph, so the
contract move alone could not flatten the cluster.

In other words:

- scheduler contract slimming helped
- runtime editor ownership did not change
- the same event-driven runtime path still participated in the cycle class

## What Scheduler Actually Uses Today

[tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
now uses:

- scheduler-local `ModifyContext`
- scheduler-local structural modifiable guard
- runtime `modifyWithEditor(...)`

That means scheduler no longer needs editor selection or event ownership
details. It only needs one runtime operation:

- "open this diff in an editor and wait until the user closes it"

## Adapter Goal

Replace the current direct import:

- `modifiable-tool.ts -> utils/editor.ts`

with an adapter-owned runtime boundary:

- `modifiable-tool.ts -> editor-diff-adapter.ts`
- `editor-diff-adapter.ts -> utils/editor.ts`

The goal is not to change behavior yet. The goal is to prevent
`modifiable-tool.ts` from being the module that directly owns the event-driven
editor dependency.

## Candidate Ownership

### Option A. Tools-local adapter

Candidate file:

- `packages/core/src/tools/editor-diff-adapter.ts`

Owns:

- `openEditorDiff(oldPath, newPath, editorType): Promise<void>`

Rules:

- may import `openDiff` and `EditorType` from `utils/editor.ts`
- owns no modifiable-tool contract types
- owns no temp file management
- owns no diff reconstruction logic

Why this is the best first try:

- smallest behavior-preserving move
- isolates the direct event/editor dependency
- keeps runtime ownership local to the tools area
- does not require new scheduler or config edges

### Option B. Scheduler-local adapter

Rejected for now.

Reason:

- scheduler should not become the owner of editor launch runtime
- this would pull scheduler back toward the mixed runtime seam we just reduced

### Option C. Utils-owned adapter

Rejected for now.

Reason:

- `utils/` is already part of the broad graph
- moving ownership there first is likely to widen import participation instead
  of narrowing it

## Proposed First Slice

1. add `packages/core/src/tools/editor-diff-adapter.ts`
2. move only the `openDiff` call behind `openEditorDiff(...)`
3. keep `EditorType` imported from `utils/editor.ts` for now if needed
4. keep all temp-file and diff logic in `modifiable-tool.ts`
5. do not move contract types in the same slice

Expected code shape after the slice:

- `modifiable-tool.ts`
  - create temp files
  - call adapter
  - read updated content
  - compute diff
  - cleanup
- `editor-diff-adapter.ts`
  - import `openDiff`
  - export one thin runtime function

## Why This Is Better Than Another Contract Retry

The previous follow-on failure showed that the problem is not "where should the
types live?" It is "which module directly owns the editor/event import edge?"

So the next smallest meaningful change is:

- isolate the runtime editor call first

not:

- move more modifiable types first

## Success Criteria

This seam is promising only if all of these remain true:

- core workspace build passes
- circular baseline stays at `271`
- no new scheduler-facing imports are added
- `tool-modifier.ts` remains unchanged or gets narrower, not broader

If that slice lands, the follow-on question becomes:

- can `modifiable-tool.ts` then shed contract ownership without reconnecting
  through the same path?

## Kill Criteria

Discard immediately if the adapter slice:

- increases the circular baseline above `271`
- forces scheduler to import a new runtime helper directly
- pulls `utils/events.ts` into any new shared contract file
- requires barrel changes or package-index participation

## Do Not Do Next

- retry `modifiable-tool-contract.ts` unchanged
- move `modifyWithEditor(...)` entirely into scheduler
- move the adapter into `utils/` first
- combine adapter extraction with memory-state or `tools.ts` work

## Next Deliverable

The next code attempt should be exactly one adapter-first slice:

- add `editor-diff-adapter.ts`
- update `modifiable-tool.ts` to use it
- run fast gates
- keep only if the circular baseline stays flat

Update

- this exact thin adapter slice was attempted and discarded
- targeted tests and core build passed, but circular eval failed with `1` new
  cycle
- the new cycle ran through:
  - `tools/editor-diff-adapter.ts -> utils/editor.ts -> utils/events.ts -> tools/mcp-client.ts`

Implication:

- a tools-local wrapper around `openDiff(...)` is not a sufficient isolation
  boundary by itself
- the next design step has to target a broader inversion of editor launch or
  event ownership, not just a thin adapter file

See blocker note:

- [modifiable-editor-adapter-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-blocker.md)
