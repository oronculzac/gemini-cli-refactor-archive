# Modifiable Runtime Blocker Audit

## Purpose

Explain why the tools-side `modifiable-tool-contract.ts` follow-on still failed
even after the scheduler-local contract slice landed successfully.

This audit narrows the remaining blocker to the tools/runtime side of the graph.

## Kept Precondition

The scheduler-side slice is already landed:

- [modifiable-call.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/modifiable-call.ts)
- [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)

That means scheduler no longer owns the mixed type/guard path from
[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts).

## Failed Follow-on

Attempted:

- add `tools/modifiable-tool-contract.ts`
- move `ModifyContext`, `ModifyResult`, `ModifyContentOverrides`,
  `ModifiableDeclarativeTool`, and `isModifiableDeclarativeTool` there
- keep `modifyWithEditor` in `modifiable-tool.ts`
- migrate tools-side type consumers only:
  - `edit.ts`
  - `write-file.ts`
  - `memoryTool.ts`
  - `mock-tool.ts`

Result:

- `7` new circular cycles
- one trivial TS unused-type issue was also present, but not the real blocker

## New Cycle Shape

Representative cycle from the failed attempt:

- `legacy-agent-session.ts -> index.ts -> utils/tool-utils.ts -> ... -> utils/editor.ts -> tools/modifiable-tool.ts -> scheduler/tool-modifier.ts -> scheduler/confirmation.ts -> scheduler/scheduler.ts`

Other new cycles also ran through:

- `tools/tool-names.ts`
- `memoryTool.ts`
- `utils/ignorePatterns.ts`
- `utils/fileUtils.ts`
- `utils/shell-utils.ts`

## What This Means

The scheduler-side contract improvement helped, but it did not isolate the
runtime helper enough.

The remaining graph pressure is now dominated by:

1. `modifiable-tool.ts` importing
   [utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
2. `utils/editor.ts` importing
   [utils/events.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/events.ts)
3. broader package/index consumers pulling that path back into scheduler and
   agent surfaces

So the blocker is no longer "scheduler needs too much."

It is now:

- runtime editor orchestration itself participates in a graph that is too broad

## Specific Runtime Coupling

[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
directly owns:

- `modifyWithEditor`
- temp file creation
- diff generation
- cleanup

and imports:

- [utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)

[utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
imports:

- [utils/events.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/events.ts)

That event path is what lets the tools-side follow-on still reconnect into
larger scheduler and agent graphs.

## Implication

The next useful seam is not another contract relocation.

It is a runtime-side audit of editor orchestration ownership:

- can `modifyWithEditor` stop depending directly on `utils/editor.ts`?
- can editor selection / event signaling be passed in as an adapter instead of
  imported directly?
- can temp-file diff orchestration be split from editor resolution?

## Best Next Route

Before any more code moves:

1. audit `modifyWithEditor` into sub-responsibilities:
   - temp file management
   - diff generation
   - editor launch
   - updated params reconstruction
2. identify which part actually drags in `utils/editor.ts`
3. design a runtime adapter boundary so the tools-side helper no longer imports
   that path directly

## Do Not Do Next

- retry `modifiable-tool-contract.ts` unchanged
- retry pure contract relocation without changing runtime editor ownership
- assume the scheduler slice unlocked the tools-side seam

## Proposed Next Deliverable

A focused runtime-adapter brief for `modifyWithEditor`, centered on reducing or
isolating the `utils/editor.ts` dependency.
