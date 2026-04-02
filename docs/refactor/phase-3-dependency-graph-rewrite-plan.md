# Phase 3 Dependency Graph Rewrite Plan

## Purpose

Define the first deliberate rewrite plan for the config/prompt/utils/tool
cluster now that bounded Phase 2 extraction work is exhausted.

This plan is not another helper-split checklist. It is the architectural map for
the first real graph rewrite needed to keep slimming Gemini CLI without raising
the circular baseline.

## Trigger

This plan exists because all of these bounded starts have already failed and
were discarded:

- `isTool` extraction
- `ExecuteOptions` extraction
- naive `BaseToolInvocation` split
- `BaseDeclarativeTool.build()` helper split
- `DeclarativeTool.clone()` helper split
- shared `memoryTool` utility extraction with `Storage`
- config-neutral memory filename state extraction
- contract-first `modifiable-tool` split

Meaning:

- the problem is no longer local helper ownership
- the problem is the current import directions across config, prompt, utils,
  tools, and scheduler

## Current Cluster

### Config path

[config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.ts)
currently:

- imports `MemoryTool`
- imports `setGeminiMdFilename`
- mutates memory filename state during config initialization
- registers `MemoryTool` in the tool registry path

This means config currently depends on both:

- memory filename state
- memory tool runtime

from the same module.

### Prompt path

[promptProvider.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.ts)
currently imports `getAllGeminiMdFilenames` from
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts).

Prompt generation only needs filename state. It does not need the memory tool
runtime or any `Storage` behavior.

### Memory discovery path

[memoryDiscovery.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.ts)
also imports `getAllGeminiMdFilenames` from
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts).

Memory discovery needs filename enumeration. It does not need:

- `MemoryTool`
- `BaseDeclarativeTool`
- `BaseToolInvocation`
- `Storage`-backed runtime ownership from the tool module

### Scheduler path

[tool-modifier.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/tool-modifier.ts)
currently imports both:

- `isModifiableDeclarativeTool`
- `modifyWithEditor`

from
[modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts).

That file still mixes:

- contract/guard behavior
- runtime editor orchestration

and remains part of the repeated blocked cycle path with `memoryTool.ts` and
`tools.ts`.

## Root Cause

The cluster currently violates a boundary rule in two ways:

1. Read-only consumers depend on runtime-heavy owners.

Examples:

- prompt code reads filename state from `memoryTool.ts`
- memory discovery reads filename state from `memoryTool.ts`
- config mutates filename state through the same module that owns the memory
  tool runtime

2. Contract consumers depend on mixed contract/runtime files.

Examples:

- scheduler modify flow depends on `modifiable-tool.ts`
- tool implementations also depend on `modifiable-tool.ts`
- runtime editor behavior and structural contract typing are still co-located

## Rewrite Goal

Move to this ownership model:

### Memory filename state

Single-purpose state owner:

- owns current filename(s)
- owns `set...`, `getCurrent...`, `getAll...`
- owns no `Storage`
- owns no tool classes
- owns no path resolution

### Memory path resolution

Runtime adapter owner:

- owns `getGlobalMemoryFilePath`
- owns `getProjectMemoryFilePath`
- depends on `Storage`
- reads filename state from the state owner
- stays close to runtime/tool code

### Memory tool runtime

Tool owner:

- owns `MemoryTool`
- owns invocation behavior
- depends on runtime path adapter
- does not own shared config/prompt filename state API

### Modifiable contract

Narrow contract owner:

- owns `ModifyContext`
- owns `ModifyResult`
- owns `ModifyContentOverrides`
- owns a structural modifiable-tool surface and guard
- must not import `DeclarativeTool`
- must not own editor temp-file runtime behavior

### Editor runtime

Runtime helper owner:

- owns `modifyWithEditor`
- depends on modifiable contract types
- remains tools-local

## Required Dependency Inversions

### Inversion 1: Prompt and memory discovery stop importing from `memoryTool.ts`

Replace:

- prompt/utils -> `memoryTool.ts`

With:

- prompt/utils -> memory filename state module

Expected effect:

- remove non-tool read-only consumers from the memory tool runtime module

### Inversion 2: Config stops using `memoryTool.ts` for filename state

Replace:

- config -> `setGeminiMdFilename` from `memoryTool.ts`

With:

- config -> memory filename state module

Config should still be allowed to instantiate `MemoryTool`, but filename-state
mutation must no longer share that import edge.

Expected effect:

- split config's state concern from its tool-registry concern

### Inversion 3: Scheduler stops treating contract and runtime as the same seam

Replace:

- scheduler -> `modifiable-tool.ts` for both guard and editor runtime

With:

- scheduler -> modifiable contract module for guard/context typing
- scheduler -> editor runtime helper module for editor orchestration

Expected effect:

- narrower scheduler participation in the tools runtime graph

## Proposed Phase 3 Sequence

### Step 1. Introduce a `memory-filename-state` owner

Candidate shape:

- `packages/core/src/config/memory-filename-state.ts`

Owns:

- `DEFAULT_CONTEXT_FILENAME`
- `setGeminiMdFilename`
- `getCurrentGeminiMdFilename`
- `getAllGeminiMdFilenames`

Rules:

- no `Storage`
- no `MemoryTool`
- no `BaseDeclarativeTool`
- no `BaseToolInvocation`
- no imports from `tools/`

Migration target:

- `config.ts`
- `promptProvider.ts`
- `memoryDiscovery.ts`
- any filename-only consumers

Compatibility:

- `memoryTool.ts` can temporarily re-export these APIs if needed, but the direct
  imports above should move first

Update:

- this exact first-pass move was attempted and discarded
- moving filename state into `config/memory-filename-state.ts` and migrating
  config, prompt, snippets, ignore patterns, and memory discovery to it still
  introduced `7` new circular cycles
- the new cycles ran through broader config and shell-service paths, including:
  - `config/config.ts -> services/shellExecutionService.ts -> ...`
  - `config/config.ts -> utils/safeJsonStringify.ts -> ...`
  - `tools/edit.ts -> tools/modifiable-tool.ts -> utils/events.ts -> ...`

Implication:

- a `config/`-owned filename-state module is not safe in the current graph
- the next memory-state attempt must avoid turning `config/` into the new shared
  graph owner

### Step 2. Introduce a `memory-paths-runtime` adapter

Candidate shape:

- `packages/core/src/tools/memory-paths-runtime.ts`

Owns:

- `getGlobalMemoryFilePath`
- `getProjectMemoryFilePath`

Rules:

- may import `Storage`
- may import the memory filename state module
- must not be imported by prompt/utils/config read-only paths

Migration target:

- `memoryTool.ts`
- only runtime consumers that genuinely need resolved file paths

### Step 3. Shrink `memoryTool.ts` to runtime ownership

After Steps 1-2:

- keep `MemoryTool`
- keep invocation behavior
- keep memory-content diff/write logic
- remove filename-state ownership
- remove path helper ownership if runtime adapter is stable

Success signal:

- prompt and memory discovery no longer import anything from `memoryTool.ts`

### Step 4. Introduce a `modifiable-tool-contract` owner

Candidate shape:

- `packages/core/src/tools/modifiable-tool-contract.ts`

Owns:

- `ModifyContext`
- `ModifyResult`
- `ModifyContentOverrides`
- structural `ModifiableToolLike<T>`
- `isModifiableDeclarativeTool`

Rules:

- no import from `tools.ts`
- no `DeclarativeTool`
- no editor temp-file runtime behavior

Migration target:

- `memoryTool.ts`
- `edit.ts`
- `write-file.ts`
- `mock-tool.ts`
- `tool-modifier.ts`

### Step 5. Leave editor orchestration in a runtime file

Candidate shape:

- keep
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)
  or rename it later

Owns:

- `modifyWithEditor`
- temp file creation
- diff generation
- cleanup

Rules:

- depends on the contract owner
- scheduler imports this file only for runtime editor execution

### Step 6. Retry runtime-hub slices only after the cluster is flatter

Only after Steps 1-5 land cleanly should Phase 3 revisit:

- `BaseDeclarativeTool.build()`
- `DeclarativeTool.clone()`
- other `tools.ts` helper seams

## Implementation Rules

### Keep the first rewrite intentionally uneven

The first pass does not need perfect final naming or zero compatibility
re-exports.

It does need:

- cleaner dependency direction
- fewer read-only imports from runtime-heavy tool modules
- no increase to the circular baseline

### Prefer two-pass migrations

For each boundary:

1. add the new owner
2. migrate direct consumers
3. leave compatibility re-exports only if needed
4. remove compatibility edges later

This is safer than trying to “finish” a boundary in one slice.

### Avoid public barrel participation during the first pass

Do not route the first rewrite through broad `index.ts` or public barrels.

Import new modules directly first. Barrel cleanup can happen later.

## Success Criteria

Phase 3 rewrite work is succeeding when these become true:

- [promptProvider.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.ts)
  no longer imports from
  [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- [memoryDiscovery.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.ts)
  no longer imports from
  [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- `config.ts` mutates memory filename state without importing that setter from
  `memoryTool.ts`
- `tool-modifier.ts` depends on a contract module for modifiable-tool typing and
  guard behavior
- `tools.ts` helper extractions stop failing through the same
  `memoryTool -> modifiable-tool -> tools.ts` path

## Kill Criteria

Discard immediately if a rewrite slice:

- increases the circular baseline above `271`
- imports `Storage` into prompt/utils/config read-only modules
- imports `DeclarativeTool` or `tools.ts` into a new contract/shared module
- routes new ownership through broad package barrels on the first pass
- expands into auth, sandbox, policy, trust, MCP, or unrelated config behavior

## First Practical Deliverables

The next implementation round should target this exact sequence:

1. add `memory-filename-state.ts`
2. migrate `promptProvider.ts`
3. migrate `memoryDiscovery.ts`
4. migrate config filename-state mutation
5. fast check build + circular
6. only then add the runtime path adapter

The scheduler/modifiable boundary should wait until the memory filename state
rewrite proves the cluster can be flattened without reproducing the same cycles.

Update:

- the `config/`-owned memory filename state attempt failed immediately
- next practical route is to design a different state-owner location before any
  new code move, likely outside both `config/` and `tools/`

See:

- [memory-filename-owner-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/memory-filename-owner-audit.md)

Latest conclusion:

- both `config/` and `context/` owner attempts failed with the same `7` cycles
- Phase 3 should stop trying pure filename-state owner relocation for now
- the next viable route must reduce the broader config/prompt/utils/tool
  coupling first

Current next route:

- [scheduler-modifiable-rewrite-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/scheduler-modifiable-rewrite-brief.md)

Latest update:

- the scheduler-local contract slice landed successfully
- a direct follow-on tools-side modifiable contract extraction still failed
- next work should build on the kept scheduler slice, but not retry the old
  tools-side contract move unchanged

Current blocker focus:

- [modifiable-runtime-blocker-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-runtime-blocker-audit.md)

Current runtime seam brief:

- [modifiable-editor-adapter-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-brief.md)

Latest blocker note:

- [modifiable-editor-adapter-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-editor-adapter-blocker.md)

Current next inversion brief:

- [editor-launch-inversion-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-launch-inversion-brief.md)

Latest blocker note:

- [editor-launch-inversion-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-launch-inversion-blocker.md)

Current editor-owner audit:

- [editor-utils-split-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-utils-split-audit.md)

Latest blocker note:

- [editor-utils-split-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/editor-utils-split-blocker.md)

Current event-ownership audit:

- [external-editor-closed-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/external-editor-closed-audit.md)

Current next route:

- retry the direct `editor.ts` split from the new baseline where `openDiff(...)`
  no longer emits `ExternalEditorClosed`

Current result:

- the direct `editor.ts` split has now landed from that new baseline

Latest retry blocker:

- [modifiable-tool-contract-retry-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-tool-contract-retry-blocker.md)

Latest structural retry blocker:

- [modifiable-tool-structural-contract-blocker.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/modifiable-tool-structural-contract-blocker.md)

Current memory baseline audit:

- [memory-tool-runtime-baseline-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/memory-tool-runtime-baseline-audit.md)

Current result:

- the pure memory-content helper extraction has now landed from that baseline
