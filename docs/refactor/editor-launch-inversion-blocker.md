# Editor Launch Inversion Blocker

## Purpose

Record the result of the first scheduler-side launcher injection attempt for
`modifyWithEditor(...)`.

## Attempted Slice

Attempted:

- change
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  so `modifyWithEditor(...)` accepts an injected launch function
- change
  [tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
  to pass a closure calling `openDiff(...)`
- keep editor selection in
  [confirmation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/confirmation.ts)

## Result

- targeted scheduler and modifiable-tool tests passed
- core workspace build passed
- circular eval failed with `1` new cycle

Representative cycle:

- `agent/legacy-agent-session.ts -> index.ts -> utils/tool-utils.ts -> policy/toml-loader.ts -> tools/mcp-client.ts -> utils/events.ts -> utils/editor.ts -> scheduler/tool-modifier.ts -> scheduler/confirmation.ts -> scheduler/scheduler.ts`

## What This Means

The ownership inversion was real, but it moved the editor/event import edge into
a scheduler-adjacent runtime path that is itself already inside a broad cycle
cluster.

The new problem shape is different from the failed thin adapter:

- thin adapter failure:
  `tools/modifiable-tool.ts -> utils/editor.ts -> utils/events.ts`
- launcher injection failure:
  `utils/editor.ts -> scheduler/tool-modifier.ts -> scheduler/confirmation.ts`

So the graph pressure has shifted, but not disappeared.

## Implication

This means:

- tools-local wrapping is not enough
- scheduler-side injection alone is also not enough

The remaining editor boundary likely needs a higher-level owner than either:

- `tools/modifiable-tool.ts`
- `scheduler/tool-modifier.ts`

Most likely candidates now are:

1. keep `modifyWithEditor(...)` pure and move the whole external-edit flow into
   `confirmation.ts` or another scheduler runtime owner
2. split `utils/editor.ts` itself so `openDiff(...)` no longer shares the same
   event-driven module as editor selection
3. create a dedicated runtime service boundary that owns both editor selection
   and editor launch outside the tools/modifier seam

## Do Not Do Next

- retry launcher injection unchanged
- retry the thin adapter unchanged
- combine both failed editor-boundary approaches in one slice

## Current Status

The repo was restored after the failed attempt.

Fast validation after rollback should remain:

- core workspace build `PASS`
- circular baseline `PASS (detected=271, baseline=271, resolved=0)`
