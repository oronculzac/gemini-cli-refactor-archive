# Memory Helper Deprecation Brief

## Purpose

Define the next step for the remaining public memory helper surface after the
Phase 3 structural work has removed live in-repo package pressure from the main
core barrel.

This brief does not remove exports. It defines the decision boundary for doing
that safely later.

## Current State

The main package barrel in
[index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
still exports these memory-related helpers through
[memory-public.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-public.ts):

- `DEFAULT_CONTEXT_FILENAME`
- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

At this point:

- in-repo sibling packages no longer need these helpers from the main barrel
- `MemoryTool` remains the true runtime export from
  [memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
- the helper exports are now public-compatibility surface, not structural
  runtime coupling

## Recommended Export Tiers

### Tier 1: retain for now

- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`

Reason:

- they are still the clearest compatibility-facing filename-state API
- removing them without a release policy would be a breaking change with
  uncertain external impact

### Tier 2: deprecate first, remove later if release policy allows

- `DEFAULT_CONTEXT_FILENAME`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

Reason:

- repo source no longer needs them from the public barrel
- they are weaker utility exports than the filename-state helpers
- path helpers in particular are easier to replace with narrower ownership

## Safe Next Actions

The next safe actions are documentation-oriented:

1. mark Tier 2 exports as compatibility-only in docs
2. if the project accepts soft deprecations, add JSDoc deprecation annotations
   without removing runtime exports
3. only consider actual barrel removal in a versioned breaking-change lane

Status:

- JSDoc deprecation annotations are now the recommended active baseline for Tier
  2 exports at their compatibility export sites

## Do Not Do Next

- do not remove Tier 1 exports from the main barrel in an unversioned refactor
- do not remove `MemoryTool` from its current public location
- do not retry internal graph work under the label of public cleanup

## Success Condition

The memory helper surface should now be managed as explicit public compatibility
policy:

- structure already improved
- in-repo consumers already reduced
- next change, if any, should be deliberate API policy rather than another
  dependency-graph experiment
