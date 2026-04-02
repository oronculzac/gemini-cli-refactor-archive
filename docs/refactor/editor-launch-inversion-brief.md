# Editor Launch Inversion Brief

## Purpose

Define the next broader Phase 3 route after the thin `editor-diff-adapter.ts`
attempt failed.

The thin wrapper proved that simply moving the `openDiff(...)` import into a new
tools-local file does not change the graph enough. The next boundary has to move
editor launch ownership up a layer, not sideways.

## Why This Is The Next Route

Current split:

- editor selection already happens in
  [scheduler/confirmation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/confirmation.ts)
  via `resolveEditorAsync(...)`
- diff launch still happens in
  [tools/modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  via `openDiff(...)`

That means editor runtime ownership is currently split across two layers:

- scheduler owns editor selection
- tools owns editor launch

The failed thin adapter stayed entirely on the tools side, so it did not change
that architectural split.

## Current Ownership Mismatch

Today the external editor flow looks like this:

1. `confirmation.ts` resolves the editor with `resolveEditorAsync(...)`
2. `tool-modifier.ts` calls `modifyWithEditor(...)`
3. `modifiable-tool.ts` calls `openDiff(...)`
4. `openDiff(...)` reaches `utils/editor.ts -> utils/events.ts`

This is awkward for two reasons:

- scheduler already knows which editor to use
- tools still owns the side effect of launching it

That forces the modifiable-tool runtime path to participate in editor/event
graph edges it does not fundamentally need to own.

## Candidate Inversion

Instead of having `modifyWithEditor(...)` import editor launch behavior, invert
that dependency so the caller provides it.

Candidate shape:

- `modifyWithEditor(...)` accepts an injected launcher function
- scheduler-side runtime creates that launcher after editor resolution
- tools-side code stays responsible only for:
  - temp file lifecycle
  - reading updated content
  - diff reconstruction
  - parameter reconstruction

Example direction:

- `type LaunchEditorDiff = (oldPath: string, newPath: string) => Promise<void>`

Then:

- `confirmation.ts` resolves the editor
- `tool-modifier.ts` builds a launcher closure using that editor
- `modifyWithEditor(...)` calls the injected launcher instead of importing
  `openDiff(...)`

## Why This Is Better Than Another Wrapper

The thin adapter added a file on the same side of the graph:

- `modifiable-tool.ts -> editor-diff-adapter.ts -> utils/editor.ts`

Injection changes the ownership direction instead:

- scheduler/runtime caller owns editor launch
- `modifiable-tool.ts` no longer imports editor launch code at all

That is a real inversion, not just an indirection layer.

## Likely First Slice

1. introduce a local launcher function type near
   [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
   or in scheduler code
2. update `modifyWithEditor(...)` to take a launcher function parameter
3. update
   [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
   to pass a closure that calls `openDiff(...)`
4. keep editor resolution in
   [confirmation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/confirmation.ts)
5. do not move any contract types in the same slice

## Important Caveat

This route will increase scheduler/runtime ownership of editor launch behavior.
That is acceptable only if it reduces total cycle participation.

So the slice must stay strict:

- no new shared module
- no barrel changes
- no memory-state movement
- no contract relocation in the same edit

## Success Criteria

This route is promising only if:

- `modifiable-tool.ts` drops its direct import of `utils/editor.ts`
- targeted modifiable-tool and scheduler tests stay green
- core build passes
- circular baseline stays at `271`

## Kill Criteria

Discard immediately if the injection slice:

- introduces any new circular cycle
- forces `confirmation.ts` or `tool-modifier.ts` to import `utils/events.ts`
  directly in a broader way than today
- expands into IDE diff logic or unrelated editor configuration changes

## Do Not Do Next

- retry the thin adapter unchanged
- combine launcher injection with a new contract split
- move editor selection out of `confirmation.ts` in the same slice

## Next Deliverable

The next design-backed code attempt should be:

- launcher injection into `modifyWithEditor(...)`
- closure creation in scheduler-side runtime
- fast gates only first

Update

- this exact launcher-injection slice was attempted and discarded
- targeted scheduler and modifiable-tool tests passed, and core build passed
- circular eval failed with `1` new cycle through:
  - `utils/editor.ts -> scheduler/tool-modifier.ts -> scheduler/confirmation.ts`

Implication:

- moving editor launch from tools to scheduler changes the cycle shape, but does
  not yet break it
- the next viable route has to move the owner higher or split `utils/editor.ts`
  itself instead of only shifting the same edge between adjacent modules

See blocker note:

- [editor-launch-inversion-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-launch-inversion-blocker.md)
