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

- `export * from './tools/memoryTool.js';`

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

After the `AppContainer.tsx` migration, the only confirmed in-repo
package-barrel consumer still using the filename helpers is
[packages/cli/src/config/config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/config/config.ts).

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

The next package seam is now the CLI config path:

- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/cli/src/config/config.ts)

But it should still be treated as later work:

- it still coordinates runtime state across package boundaries
- the core-side `config.ts` seam is already proven brittle
- it is not the kind of read-only consumer that can be moved casually

So the safer near-term interpretation is:

- package-level public-surface reduction has started successfully
- the remaining package consumer is the hardest one
- the next move may be documentation/deprecation planning rather than immediate
  code movement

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
