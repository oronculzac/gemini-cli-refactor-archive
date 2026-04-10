# Runtime Hub Map

## Purpose

Use this document before attempting any runtime extraction from
`packages/core/src/tools/tools.ts`.

The low-risk contract cleanup phase is largely complete. Remaining work is
blocked by runtime dependency cycles, not missing protocol modules. This map is
the checkpoint for choosing the next slice based on graph pressure rather than
trial and error.

For work beyond bounded Phase 2 slices, use
[phase-3-redesign-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/phase-3-redesign-brief.md)
as the architecture baseline.

For the concrete config/prompt/utils/tool rewrite sequence, use
[phase-3-dependency-graph-rewrite-plan.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/phase-3-dependency-graph-rewrite-plan.md).

## Current Status

- contract and type cleanup is mostly complete
- circular import baseline remains `271`
- `tools.ts` currently exports `48` names and has `36` direct importing files
- recent discarded attempts:
  - `BaseToolInvocation` split: introduced new cycles and broke the runtime
    export surface
  - `isTool` helper split: introduced `59` new cycles
  - consumer-side `isTool` replacement in `subagent-tool.ts` and
    `utils/tool-utils.ts`: still introduced `59` new cycles through
    `subagent-tool -> config.ts -> index.ts`
  - `ExecuteOptions` split: introduced `4` new cycles
  - `BaseDeclarativeTool.build()` helper split: introduced `1` new cycle through
    `memoryTool -> modifiable-tool -> tools.ts -> build-invocation.ts`
  - `DeclarativeTool.clone()` helper split: introduced `1` new cycle through
    `memoryTool -> modifiable-tool -> tools.ts -> clone-tool.ts`
  - `memoryTool` utility split with shared `Storage` module: introduced `7` new
    cycles across config/prompt/utils paths
  - config-neutral memory filename state split: still introduced `7` new cycles
    across config/prompt/utils paths
  - `config/memory-filename-state.ts` first-pass rewrite: still introduced `7`
    new cycles through config and shell-service paths
  - `context/memory-filename-state.ts` first-pass rewrite: introduced the same
    `7` cycles
  - tools-side `modifiable-tool-contract.ts` follow-on after the kept
    scheduler-local slice: still introduced `7` new cycles
  - editor/runtime ownership in `modifiable-tool.ts` is now the next targeted
    seam, with an adapter-first brief defined
  - thin `editor-diff-adapter.ts` wrapper around `openDiff(...)`: introduced `1`
    new cycle through `utils/events.ts -> tools/mcp-client.ts`

## Runtime Hub

Primary file:

- `packages/core/src/tools/tools.ts`

High-risk runtime-owned exports still anchored there:

- `BaseToolInvocation`
- `DeclarativeTool`
- `BaseDeclarativeTool`
- `isTool`
- `ExecuteOptions`

Low-risk contract work already moved elsewhere:

- `ToolInvocation`
- `AnyDeclarativeTool`
- `ToolParameterSchema`
- `BackgroundExecutionData`
- `ToolCallConfirmationDetails`
- `hasCycleInSchema`

## Current Direct Pressure

Observed from `node scripts/autoresearch/eval/map-tools-hub.js`:

- `ExecuteOptions`: `0` direct consumers after `shell.ts` switched to a local
  structural alias
- `isTool`: helper is still exported, but both extraction and consumer-side
  replacement are blocked by the same `subagent-tool -> config.ts -> index.ts`
  cycle class

Observed high-pressure runtime classes:

- `BaseToolInvocation`
  - imported by browser agents, local/remote invocation, subagent flow, test
    utilities, and many built-in tools
- `BaseDeclarativeTool`
  - imported across most built-in tools plus subagent/tool-registry runtime
- `DeclarativeTool`
  - lower raw count than the base classes, but still participates in browser
    wrappers and mixed runtime/value imports

Interpretation:

- low consumer count does not imply low risk
- `isTool` and `ExecuteOptions` both looked easy and still produced new cycles
- the biggest problem is participation in `config.ts` / `index.ts` / agent /
  scheduler / shell-service paths, not just raw import count

## Blockers Observed So Far

### `BaseToolInvocation`

- Not safely movable as a thin file split today
- Pulls message bus, approval, confirmation, and invocation runtime behavior
- File split attempt created new cycles and broke downstream runtime imports

Status:

- blocked

### `isTool`

- Looks trivial but participates in `subagent-tool` and barrel-driven cycles
- Tools-local helper extraction still caused large graph expansion
- Replacing the live consumers with local structural predicates caused the same
  `59` new cycles through `subagent-tool -> config.ts -> index.ts`

Status:

- blocked

### `ExecuteOptions`

- Depends on `ShellExecutionConfig`
- Moving it out creates a
  `services/shellExecutionService.ts -> tools/* -> tools.ts -> tools/modifiable-tool.ts ...`
  cycle path

Status:

- blocked

### `BaseDeclarativeTool.build()`

- Looks small but still participates in the `tools.ts` runtime hub
- A tools-local helper extraction created a new cycle through
  `tools/modifiable-tool.ts` and `tools/memoryTool.ts`
- This means the invocation-wiring path is not independently movable today, even
  when class ownership stays in `tools.ts`

Status:

- blocked

### `DeclarativeTool.clone()`

- Looks like the least-coupled remaining `DeclarativeTool` method
- A tools-local helper extraction still created a new cycle through
  `tools/modifiable-tool.ts` and `tools/memoryTool.ts`
- This indicates the current problem is `tools.ts` module participation itself,
  not just the specific helper being moved

Status:

- blocked

## Ranked Next Slice Candidates

### 1. Runtime graph mapping for `tools.ts`

Goal:

- enumerate inbound and outbound edges for each remaining runtime-owned export

Why:

- highest expected value
- lowest implementation risk

Status:

- recommended next step

### 2. Deliberate `BaseDeclarativeTool` dependency audit

Goal:

- identify whether validation-only logic can be separated from class ownership

Why:

- it is widely used, but it may contain a smaller validation seam than
  `BaseToolInvocation`
- less obviously entangled with message-bus confirmation flow than
  `BaseToolInvocation`

Status:

- best current structural candidate after graph mapping

### 3. Deliberate `BaseToolInvocation` dependency audit

Goal:

- determine whether confirmation/message-bus behavior can be separated from the
  invocation base without crossing `config.ts` or `index.ts`

Why:

- still central, but too risky to move blindly

Status:

- investigate only after graph map

### 4. `DeclarativeTool` audit before movement

Goal:

- determine whether `clone()` can be separated from class ownership without
  touching `buildAndExecute()` / `validateBuildAndExecute()`

Why:

- may yield a smaller pure-runtime helper seam than moving the class
- current audit indicates `clone()` is the least-coupled remaining
  `DeclarativeTool` method

Status:

- best remaining `DeclarativeTool` candidate

### 5. Stop helper probing on `DeclarativeTool`

Goal:

- avoid spending more slices on helper moves that only reproduce the same
  `modifiable-tool` / `memoryTool` cycle path

Why:

- `clone()` and `BaseDeclarativeTool.build()` both failed with the same shape
- the remaining issue is now module-level graph structure, not method size

Status:

- recommended next step

### 6. Audit `memoryTool.ts` / `modifiable-tool.ts` coupling

Goal:

- reduce the shared graph path that keeps recreating
  `memoryTool -> modifiable-tool -> tools.ts -> helper` cycles

Why:

- recent discarded `build()` and `clone()` helper moves both failed through the
  same path
- `memoryTool.ts` also serves as a utility/config source for non-tool modules

Status:

- best current structural candidate

Update:

- direct extraction of memory filename/path helpers into a shared module is now
  blocked because it pulled `Storage` into wider import paths and caused `7` new
  cycles

### 7. Separate `modifiable-tool` contract from runtime helpers

Goal:

- remove the `DeclarativeTool` dependency from the modifiable contract path
- keep `modifyWithEditor` runtime ownership local while migrating type consumers
  first

Why:

- scheduler and tool implementations mostly need the contract, not the editor
  helper internals
- this is the narrowest remaining structural cut that does not begin inside
  `tools.ts`

Status:

- best current Phase 2 completion candidate

Update:

- a contract-first split was attempted and discarded
- it introduced `7` new cycles, including a new scheduler path through
  `modifiable-tool.ts`
- this means the seam is not currently safe as a bounded extraction

### 8. Do not retry these seams unchanged

- `isTool`
- `ExecuteOptions`
- naive `BaseToolInvocation` file split
- `BaseDeclarativeTool.build()` helper split
- `DeclarativeTool.clone()` helper split
- `memoryTool` utility split with shared `Storage` import
- contract-first `modifiable-tool` split
- config-neutral memory filename state split
- `config/`-owned memory filename state split
- `context/`-owned memory filename state split
- tools-side `modifiable-tool-contract.ts` follow-on unchanged

Reason:

- all three have already produced new circular dependencies in the current graph
  and the build helper attempt did the same

### 9. Isolate editor runtime ownership before more modifiable contract work

Goal:

- move the direct `utils/editor.ts` import edge out of
  `tools/modifiable-tool.ts` and behind a tools-local runtime adapter

Why:

- the remaining repeated blocker now runs through
  `modifiable-tool.ts -> utils/editor.ts -> utils/events.ts`
- scheduler-side contract slimming already landed, so the next meaningful work
  is runtime-edge isolation rather than another type move

Status:

- best current Phase 3 code candidate

See:

- [modifiable-editor-adapter-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-brief.md)

Update:

- the thin adapter-first code slice was attempted and discarded
- it still introduced `1` new cycle through
  `utils/events.ts -> tools/mcp-client.ts`
- this means the next viable work must target a broader editor/event inversion,
  not just a tools-local wrapper

See blocker note:

- [modifiable-editor-adapter-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-blocker.md)

### 10. Invert editor launch ownership instead of wrapping it

Goal:

- remove the direct editor-launch import from `tools/modifiable-tool.ts` by
  injecting a launcher function from the scheduler/runtime side

Why:

- scheduler already owns editor selection in `confirmation.ts`
- the thin tools-local adapter failed because it remained on the same runtime
  side of the graph
- injection is the smallest remaining change that actually reverses ownership
  direction

Status:

- best current redesign candidate after the thin adapter failure

See:

- [editor-launch-inversion-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-launch-inversion-brief.md)

Update:

- the scheduler-side launcher injection slice was attempted and discarded
- it introduced `1` new cycle through
  `utils/editor.ts -> scheduler/tool-modifier.ts -> scheduler/confirmation.ts`
- this means shifting editor launch from tools to scheduler is not a sufficient
  inversion on its own

See blocker note:

- [editor-launch-inversion-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-launch-inversion-blocker.md)

### 11. Split `utils/editor.ts` before more tools/scheduler retries

Goal:

- separate editor selection/event ownership from diff-launch runtime ownership

Why:

- both the thin adapter and launcher-injection attempts failed while still
  depending on the same shared `utils/editor.ts` owner
- the mixed owner now looks like the actual graph bottleneck

Status:

- best current Phase 3 design candidate

See:

- [editor-utils-split-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-utils-split-audit.md)

Update:

- the direct `editor.ts` split was attempted and discarded
- it introduced `1` new cycle through `utils/editor-diff.ts -> utils/events.ts`
- this means the real remaining seam is likely `ExternalEditorClosed` ownership,
  not just co-location of selection and diff-launch code

See blocker note:

- [editor-utils-split-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-utils-split-blocker.md)

### 12. Target `ExternalEditorClosed` ownership directly

Goal:

- separate diff-launch behavior from UI refresh/event emission ownership

Why:

- the direct `editor.ts` split still failed because the extracted diff-launch
  helper imported `coreEvents` for `ExternalEditorClosed`
- static search shows almost no in-repo listener coupling, which suggests the
  emitter side is the real lever

Status:

- best current Phase 3 design candidate

See:

- [external-editor-closed-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/external-editor-closed-audit.md)

Update:

- the first emitter-ownership slice landed successfully
- `openDiff(...)` no longer emits `ExternalEditorClosed` directly
- confirmation flow now owns that signal for modify-with-editor

Next candidate:

- retry the direct `editor.ts` split from this flatter baseline

Follow-on result:

- the direct `editor.ts` split has now landed successfully
- `editor.ts` is no longer the mixed owner of both selection and diff-launch
  runtime concerns

Retry result:

- the old `modifiable-tool-contract.ts` seam was retried from the new editor
  baseline and still failed with `7` cycles
- the remaining blocker is now contract-shape ownership through `tools.ts`, not
  editor runtime ownership

Follow-on retry result:

- the seam was retried again with a fully structural contract shape and still
  failed with `7` cycles
- the remaining pressure now points more strongly at `memoryTool.ts` and its
  broader tool-runtime/config role than at the modifiable contract itself

### 13. Re-audit `memoryTool.ts` from the new editor baseline

Goal:

- target the remaining memory/runtime bottleneck now that editor-path work has
  landed

Why:

- the latest failed cycles now reconnect through `memoryTool.ts`,
  `tool-names.ts`, `mcp-tool.ts`, and `tools.ts`
- this suggests `memoryTool.ts` is now the main graph amplifier

Status:

- best current Phase 3 design candidate

See:

- [memory-tool-runtime-baseline-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/memory-tool-runtime-baseline-audit.md)

Follow-on result:

- the pure memory-content helper extraction has now landed successfully
- `memoryTool.ts` is smaller and no longer owns content-formatting helper logic

## Do Not Attempt Blindly

- new protocol files for runtime-owned `tools.ts` behavior
- helper extraction just because a function is small
- moving anything that imports or re-exports through `index.ts`
- splitting runtime files without first checking circular impact

## Required Preflight For Runtime Slices

1. Run the tools hub mapping script.
2. Record the exact targeted export(s).
3. List expected new imports and removed imports.
4. Define discard criteria before editing:
   - any circular baseline increase
   - any required gate failure
   - any forced expansion into `config.ts`, `index.ts`, or auth/policy/trust
     behavior

## Suggested Workflow

1. Generate the current import map:
   - `node scripts/autoresearch/eval/map-tools-hub.js`
2. Fill out `docs/process/RUNTIME_SLICE_TEMPLATE.md`
3. Pick one candidate export
4. Run fast checks first:
   - `npm run build --workspace @google/gemini-cli-core`
   - `npm run autoresearch:eval:circular`
5. Only run the full harness if fast checks stay flat
