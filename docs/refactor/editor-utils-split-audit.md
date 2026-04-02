# Editor Utils Split Audit

## Purpose

Identify whether the next viable Phase 3 seam is inside
[utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
rather than in tools or scheduler.

This audit exists because both of the recent editor-boundary attempts failed:

- thin tools-local `openDiff(...)` adapter
- scheduler-side launch-function injection

Both failures still ran through the same shared owner:

- [utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)

## Current Responsibilities In `utils/editor.ts`

The module currently owns four distinct concerns:

### 1. Editor type/model definitions

- `EditorType`
- `GuiEditorType`
- `TerminalEditorType`
- display names and validation helpers

These are low risk and broadly useful.

### 2. Editor command discovery

- `hasValidEditorCommand(...)`
- `hasValidEditorCommandAsync(...)`
- `getEditorCommand(...)`
- command existence helpers

These are runtime-oriented, but self-contained.

### 3. Editor selection and event signaling

- `resolveEditorAsync(...)`
- `RequestEditorSelection`
- `EditorSelected`
- dependency on
  [utils/events.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/events.ts)

This is the event-driven part of the module.

### 4. Diff-launch runtime

- `getDiffCommand(...)`
- `openDiff(...)`
- `ExternalEditorClosed` signaling via `coreEvents`

This is the external-process launch part of the module.

## Why This Matters

The failed attempts changed ownership around `openDiff(...)`, but they still had
to import it from the same module that also imports `coreEvents` and editor
selection payload types.

That means the code path inherited both of these together:

- selection/event concerns
- diff-launch concerns

So even when the call site moved, the module-level dependency did not flatten.

## Key Observation

The most suspicious mixed boundary is not `modifyWithEditor(...)` itself.

It is that `resolveEditorAsync(...)` and `openDiff(...)` live in the same module
and share the same event-import path.

From the current code:

- `confirmation.ts` only needs:
  - `resolveEditorAsync`
  - `NO_EDITOR_AVAILABLE_ERROR`
  - `EditorType`
- `modifiable-tool.ts` and the failed adapter route only needed:
  - `openDiff`
  - `EditorType`

So the two consumers need different slices of `editor.ts`, but the current file
forces them to depend on one shared owner.

## Best Candidate Split

The best next design candidate is:

### `utils/editor-selection.ts`

Owns:

- `resolveEditorAsync(...)`
- `NO_EDITOR_AVAILABLE_ERROR`
- event-driven selection flow

May import:

- `coreEvents`
- `CoreEvent`
- `EditorSelectedPayload`
- editor availability helpers

### `utils/editor-diff.ts`

Owns:

- `getDiffCommand(...)`
- `openDiff(...)`
- diff-launch process behavior
- `ExternalEditorClosed` signaling if it still must stay coupled

May import:

- editor type/model definitions
- command resolution helpers
- possibly `coreEvents` only for `ExternalEditorClosed`

### `utils/editor-types.ts` or keep in `editor-diff.ts`

Possible owner of:

- `EditorType`
- GUI/terminal editor constants
- display names
- validation helpers

This part may or may not need a separate file on the first pass.

## Why This Is Better Than Another Tools/Scheduler Move

It targets the shared mixed owner directly.

Instead of moving the same `openDiff(...)` import edge between adjacent modules,
it asks:

- can `openDiff(...)` stop living in the same file as editor-selection events?

That is the first move that could help both:

- scheduler-side selection flow
- tools-side diff-launch flow

without forcing either side to own both concerns.

## Risks

This is broader than the last two attempts.

Main risks:

1. `openDiff(...)` still emits `ExternalEditorClosed` through `coreEvents`
2. command discovery helpers are shared by both selection and launch paths
3. `EditorType` ownership could accidentally pull the same mixed imports back in

So the first slice must stay narrow:

- no call-site changes beyond import rewiring
- no behavior change
- no scheduler or tool contract changes in the same edit

## Proposed First Slice

1. add a new `utils/editor-diff.ts`
2. move only:
   - `DiffCommand`
   - `getDiffCommand(...)`
   - `openDiff(...)`
3. re-export from `utils/editor.ts` temporarily if needed
4. migrate direct `openDiff(...)` consumers first
5. run fast gates before any selection-side refactor

## Kill Criteria

Discard immediately if this split:

- increases the circular baseline above `271`
- forces `editor-diff.ts` to import selection-only payload types
- requires moving `resolveEditorAsync(...)` in the same slice

## Current Recommendation

The next actual code attempt should not be in tools or scheduler.

It should be a direct split of
[utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
so diff launch and editor selection stop sharing the same module owner.

Update

- this direct split was attempted and discarded
- targeted editor and modifiable-tool tests passed, and core build passed
- circular eval failed with `1` new cycle through:
  - `utils/editor-diff.ts -> utils/events.ts -> tools/mcp-client.ts`

Implication:

- separating `openDiff(...)` from `resolveEditorAsync(...)` is still not enough
  while `openDiff(...)` directly emits `ExternalEditorClosed` through
  `coreEvents`
- the next route must target event emission ownership, not just file ownership

See blocker note:

- [editor-utils-split-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-utils-split-blocker.md)

Update after emitter-ownership slice

- after `openDiff(...)` stopped owning `ExternalEditorClosed`, the direct split
  was retried from the new baseline
- that retry landed successfully
- shared editor metadata and command discovery now live in
  [editor-common.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-common.ts)
- diff-launch runtime now lives in
  [editor-diff.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-diff.ts)
- selection flow remains in
  [editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)

Validation for the kept retry:

- targeted editor / confirmation / modifiable-tool tests passed
- core workspace build passed
- smoke and security gates passed
- circular baseline remained `271`

Implication:

- the editor path now has a real runtime boundary between selection and
  diff-launch concerns
- future editor-path work should build on the new `editor-common.ts` /
  `editor-diff.ts` split, not retry the pre-split seams
