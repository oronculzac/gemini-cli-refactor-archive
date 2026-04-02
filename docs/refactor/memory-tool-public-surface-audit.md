# Memory Tool Public Surface Audit

## Purpose

Map the remaining package-public pressure on
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
after the safe internal helper extractions and consumer migrations.

This audit is narrower than the compatibility audit:

- internal core consumers are no longer the main question
- the main question is whether the remaining filename-state helpers are still
  required as part of the public `@google/gemini-cli-core` surface

## Public Export Owner

The package barrel
[index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
still exports:

- `MemoryTool` from `./tools/memoryTool.js`
- helper compatibility exports from
  [memory-public.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-public.ts)

That means these symbols are still public through the main package entrypoint:

- `MemoryTool`
- `DEFAULT_CONTEXT_FILENAME`
- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

The core package manifest only exposes the main entrypoint:

- [package.json](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/package.json)
  has `"main": "dist/index.js"`
- there is no narrower subpath export policy here that would already separate
  compatibility helpers from runtime tool classes

This is now an important improvement over the earlier state:

- the public helper surface is still available
- but the package barrel no longer re-exports the whole
  [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
  module just to expose filename/path compatibility helpers

## Source Consumers Outside Core

Search across `packages/**` excluding `packages/core/**` initially found two
source areas that depended on the memory filename helpers through the core
package surface.

### CLI config

[config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/config/config.ts)
imports:

- `setGeminiMdFilename as setServerGeminiMdFilename`
- `getCurrentGeminiMdFilename`

Current usage:

- mirrors CLI-side context filename state into core-side config/runtime state
- explicitly comments that the cleaner future state is to pass the filename into
  core config construction directly and let core own the mutation

Conclusion:

- this is a real package-level compatibility consumer
- but it also documents a likely future removal path

That migration has now landed:

- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/config/config.ts)
  now imports:
  - `setGeminiMdFilename as setServerGeminiMdFilename`
  - `getCurrentGeminiMdFilename` from
    `@google/gemini-cli-core/src/tools/memory-file-config.js` instead of the
    package barrel

### CLI app container

[AppContainer.tsx](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/ui/AppContainer.tsx)
imports:

- `getAllGeminiMdFilenames()`

Current usage:

- reads the active context filename list for UI behavior

Conclusion:

- this is another real package-level consumer
- it is read-only and therefore a better future migration candidate than the CLI
  config seam

That migration has now landed:

- [AppContainer.tsx](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/ui/AppContainer.tsx)
  now imports `getAllGeminiMdFilenames()` from
  `@google/gemini-cli-core/src/tools/memory-file-config.js` instead of the
  package barrel

So this consumer is no longer pressure on
[index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
or on the `memoryTool.ts` compatibility shell.

## What Is Not Publicly Pressured In Repo Source

Search across non-core packages found no source consumers for:

- `DEFAULT_CONTEXT_FILENAME`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

That does not prove they are safe to remove from the package barrel:

- external consumers may still rely on them
- repo source only tells us they are not needed by sibling packages today

Conclusion:

- repo-internal evidence says these exports are weak public surface
- but they should still be treated as compatibility exports until an explicit
  deprecation/removal decision exists

## Strongest Current Distinction

There are now three separate layers:

### Runtime owner

- `MemoryTool`

### Internal compatibility shell

- the helper exports still re-exported through
  [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)

### Package-public compatibility shell

- the same helper exports re-exported through
  [index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
  and consumed by `packages/cli`

This is the important distinction: even where internal core migrations are now
blocked or mostly complete, the package barrel may still keep helper surface
public for sibling packages.

After the `AppContainer.tsx` and CLI config migrations, there are no confirmed
in-repo package consumers still using these filename helpers through the main
core barrel.

## What This Means

The remaining work is not:

- another random `memoryTool.ts` helper split
- another unchanged `config.ts` migration retry
- immediate removal of barrel exports

The remaining work is:

1. decide whether the helper exports remain supported public API
2. if not, migrate package consumers first
3. only then narrow the barrel or add deprecation guidance

## Best Next Slice

The next move is no longer another sibling-package migration.

The safer near-term interpretation is now:

- package-level public-surface reduction succeeded for in-repo consumers
- the remaining pressure on the barrel is external compatibility risk, not
  sibling-package coupling
- the next move may be documentation/deprecation planning or a deliberate public
  export narrowing experiment, because the barrel already preserves API shape
  while depending less on `memoryTool.ts`

That deprecation/policy lane is now captured in
[memory-helper-deprecation-brief.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/memory-helper-deprecation-brief.md).

## Recommended Policy

Until package consumers are reduced, treat these as intentional public
compatibility exports:

- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`

Treat these as weak-public exports that are candidates for future deprecation:

- `DEFAULT_CONTEXT_FILENAME`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

That makes the current state explicit and prevents more blind retries against a
surface that still has real package consumers.
