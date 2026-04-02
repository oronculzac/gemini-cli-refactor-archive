# Memory Tool Runtime Baseline Audit

## Purpose

Re-evaluate
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
after the editor-path wins landed.

This audit replaces the older assumption that `modifiable-tool.ts` was the main
remaining blocker. Current evidence points more strongly at `memoryTool.ts`
itself as the graph amplifier.

## What Changed Since Earlier Memory Audits

The baseline is materially better now:

- `ExternalEditorClosed` ownership moved out of `openDiff(...)`
- editor selection and diff-launch runtime are now split across:
  - [editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
  - [editor-common.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-common.ts)
  - [editor-diff.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor-diff.ts)

Those wins removed the old editor-path excuse for several blocked seams.

After those wins, the modifiable-tool contract retry still failed and the new
cycle reports pointed back to:

- `memoryTool.ts`
- `tool-names.ts`
- `mcp-tool.ts`
- `tools.ts`

## Current Responsibilities In `memoryTool.ts`

`memoryTool.ts` currently owns all of these:

### 1. Runtime tool implementation

- `MemoryTool`
- `MemoryToolInvocation`
- confirmation flow for memory saves
- execution and file writes

### 2. Shared filename state

- `DEFAULT_CONTEXT_FILENAME`
- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`

### 3. Runtime path helpers

- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

### 4. Memory content logic

- `readMemoryFileContent(...)`
- `computeNewContent(...)`
- newline/section formatting helpers

### 5. Modifiable-tool participation

- implements `ModifiableDeclarativeTool`
- exposes `getModifyContext(...)`

This is still too much for one module.

## Current Dependency Pressure

Key imports from `memoryTool.ts`:

- runtime base classes from
  [tools.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tools.ts)
- `Storage` from
  [config/storage.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/storage.ts)
- `MEMORY_TOOL_NAME` from
  [tool-names.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/tool-names.ts)
- modifiable contract/runtime from
  [modifiable-tool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/modifiable-tool.ts)

This means the file sits directly between:

- config/storage concerns
- tool runtime base classes
- tool naming / discovery infrastructure
- memory state / path helpers

That is exactly the kind of combined ownership that keeps recreating wide cycle
paths.

## What The Recent Failed Cycles Suggest

The latest structural contract retry still produced cycles shaped like:

- `memoryTool.ts -> tool-names.ts -> mcp-tool.ts -> tools.ts`
- `tools.ts -> mcp-tool.ts -> tool-names.ts -> memoryTool.ts`

That is notable because those paths do not rely on the old editor ownership at
all.

Interpretation:

- the remaining pressure is now centered on memory tool runtime participation in
  the broader tool registry / naming / MCP cluster

## Most Suspicious Mixed Boundary

The most suspicious remaining mixed boundary is not filename state by itself.

It is this combination inside one module:

- runtime class ownership
- `Storage`-dependent path helpers
- shared filename-state API

Earlier filename-state relocation attempts failed because they pulled `Storage`
or config ownership into the wrong places.

That suggests the next memory slice must avoid both mistakes:

- do not move `Storage` into read-only/shared modules
- do not leave shared filename state attached to the runtime tool class module

## Best Current Candidate Seams

### 1. Memory content helper extraction

Candidate content:

- `ensureNewlineSeparation(...)`
- `readMemoryFileContent(...)`
- `computeNewContent(...)`

Why this is promising:

- pure content logic
- no `Storage`
- no `tools.ts`
- no config ownership

Why it may help:

- reduces `memoryTool.ts` size without repeating the old filename-state
  relocation failure
- creates a future place to share memory-content behavior independently of the
  runtime tool class

### 2. Runtime-only path adapter

Candidate content:

- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

Why this is narrower than old attempts:

- keep it explicitly runtime-only
- do not migrate prompt/config/read-only imports to it

Risk:

- still imports `Storage`
- must not become a shared read-only owner

### 3. Shared filename-state owner retry

Not recommended yet.

Reason:

- both `config/` and `context/` placements already failed
- current evidence says the runtime cluster itself should shrink first

## Best Next Code Slice

The next bounded code attempt should be a pure memory-content helper extraction:

1. add a tools-local memory content helper module
2. move only:
   - newline separation logic
   - memory file read logic
   - `computeNewContent(...)`
3. keep:
   - filename state
   - `Storage` path helpers
   - `MemoryTool` / `MemoryToolInvocation` in `memoryTool.ts`
4. run fast gates before any broader migration

## Why This Is Better Than Another Contract Retry

It directly reduces `memoryTool.ts` without:

- touching `tools.ts`
- touching `Storage` ownership
- touching config/prompt imports
- retrying a seam that already failed twice

## Do Not Do Next

- retry `modifiable-tool-contract.ts` again
- retry filename-state relocation
- move `Storage` into a shared helper module
- start another `tools.ts` helper split before shrinking `memoryTool.ts`

## Current Recommendation

The next implementation round should target a pure memory-content helper
extraction from `memoryTool.ts`.

Update

- that pure memory-content helper extraction has now landed
- content logic now lives in
  [memory-content.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-content.ts)
- `memoryTool.ts` keeps:
  - filename state
  - `Storage`-dependent path helpers
  - runtime tool classes
  - modify-context ownership

Validation for the kept slice:

- targeted memory / modifiable-tool / confirmation tests passed
- core workspace build passed
- smoke and security gates passed
- circular baseline remained `271`

Implication:

- `memoryTool.ts` is now smaller without repeating the old filename-state or
  `Storage`-leak failures
- the next useful seam can build on this reduced memory runtime module rather
  than starting from the old larger baseline
