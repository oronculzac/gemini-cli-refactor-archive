# Memory Tool Post-Runtime Audit

## Purpose

Capture the state of
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
after the latest safe Phase 3 memory-side reductions landed.

This replaces the older baseline where `memoryTool.ts` still owned:

- pure memory content helpers
- filename-state helpers
- filename-parameterized path assembly
- duplicated runtime path resolution

## What Has Been Safely Extracted

The following are no longer owned directly by `memoryTool.ts`:

- [memory-content.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-content.ts)
  - file-read helper
  - newline separation logic
  - `computeNewContent(...)`
- [memory-paths.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-paths.ts)
  - filename-parameterized global/project path assembly
- [memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
  - `DEFAULT_CONTEXT_FILENAME`
  - `setGeminiMdFilename(...)`
  - `getCurrentGeminiMdFilename()`
  - `getAllGeminiMdFilenames()`
- [memory-runtime.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-runtime.ts)
  - `SaveMemoryParams`
  - `resolveMemoryFilePath(...)`
  - `getProposedMemoryContent(...)`

## What `memoryTool.ts` Still Owns

### 1. Public compatibility surface

- re-exports of filename-state helpers
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

### 2. Runtime tool classes

- `MemoryToolInvocation`
- `MemoryTool`

### 3. Memory save confirmation flow

- allowlist behavior
- diff generation
- `ToolEditConfirmationDetails`
- confirmation-specific title and patch formatting

### 4. Memory save execution flow

- success/error message construction
- write-to-disk behavior
- fallback recomputation for auto-confirm flows

### 5. Modifiable-tool integration

- `getModifyContext(...)`

## What Is Newly Clear

The remaining weight in `memoryTool.ts` is no longer “mixed ownership noise.”

It is mostly one cohesive runtime concern:

- the memory save tool implementation and its invocation lifecycle

That is a better state than before. It means further extractions should not be
framed as broad module cleanup. They should be framed as one of two things:

- a compatibility-surface reduction
- a runtime invocation/confirmation extraction

## Confirmed Blockers That Still Matter

- direct read-only consumer migration from `memoryTool.ts` to
  `memory-file-config.ts` is still blocked
- broad non-tool import replacement is not yet unlocked

That means compatibility exports in `memoryTool.ts` are still serving a real
purpose, even though they are no longer the true owner of the underlying logic.

## Best Next Candidate Seams

### 1. Compatibility export audit

Question:

- which `memoryTool.ts` exports are still genuinely needed as public/consumer
  surface, and which are now only internal compatibility baggage?

Why this is promising:

- import pressure is now concentrated on the compatibility layer
- this is a better-targeted question than another generic memory helper split

### 2. Invocation-specific confirmation helper

Question:

- can the confirmation diff/build logic inside `MemoryToolInvocation` move to a
  runtime-local helper without reintroducing the old cycle classes?

Why this is plausible:

- it would stay inside the tools runtime lane
- it would not move prompt/config consumers

Risk:

- it would still touch `ToolEditConfirmationDetails` and
  `ToolConfirmationOutcome`, so the helper should remain tools-local

## Do Not Do Next

- retry direct consumer migration to `memory-file-config.ts`
- retry filename-state owner relocation outside the tools lane
- broaden the memory slice into `config.ts`, `promptProvider.ts`, or
  `memoryDiscovery.ts`

## Current Recommendation

The next useful move should be either:

- a compatibility export/import-pressure audit for `memoryTool.ts`, or
- one bounded runtime-local extraction from `MemoryToolInvocation`

The old “split more helpers out of memoryTool” framing is no longer accurate.
