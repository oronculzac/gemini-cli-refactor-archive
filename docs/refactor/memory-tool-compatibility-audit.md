# Memory Tool Compatibility Audit

## Purpose

Map the remaining public and internal compatibility pressure on
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
now that the safe memory-side helper extractions have landed.

This audit answers a narrower question than the earlier memory runtime audits:

- which remaining exports are still genuinely needed as runtime surface
- which exports are now mostly compatibility baggage

## Current Export Surface

`memoryTool.ts` currently exports:

- `MemoryTool`
- `DEFAULT_CONTEXT_FILENAME`
- `setGeminiMdFilename(...)`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`
- `getGlobalMemoryFilePath()`
- `getProjectMemoryFilePath(storage)`

Underlying ownership is now split:

- filename-state logic lives in
  [memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
- path assembly lives in
  [memory-paths.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-paths.ts)
- runtime helper logic lives in
  [memory-runtime.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-runtime.ts)

So `memoryTool.ts` is already a compatibility shell for most non-class exports.

## Import Pressure By Export

### `MemoryTool`

Real runtime usage:

- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.ts)
  registers the tool in the main tool registry

Conclusion:

- real export
- not compatibility baggage

### `setGeminiMdFilename(...)`

Current consumers:

- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.ts)
- [config.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.test.ts)

Conclusion:

- mixed
- real current runtime use from config initialization
- still serving a test/mock compatibility role through config coverage
- direct split in `config.ts` is now explicitly blocked: moving only
  `setGeminiMdFilename(...)` to
  [memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
  kept the circular baseline flat, but destabilized
  [config.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.test.ts)
  with widespread initialization/test timeouts and runtime-path fallout

### `getAllGeminiMdFilenames()`

Current consumers:

- [promptProvider.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.ts)
- [memoryDiscovery.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.ts)
- [promptProvider.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.test.ts)

Conclusion:

- mostly compatibility baggage at the `memoryTool.ts` layer
- the underlying logic is pure and already extracted
- direct migration is still blocked by graph behavior

### `getCurrentGeminiMdFilename()`

Current consumers:

- [ignorePatterns.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/ignorePatterns.ts)
- [ignorePatterns.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/ignorePatterns.test.ts)

Conclusion:

- compatibility baggage at the `memoryTool.ts` layer
- direct migration is now explicitly blocked: moving `ignorePatterns.ts` to
  [memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
  passed targeted tests and core build but introduced 7 new cycles through
  `utils/events.ts`, `skills/skillLoader.ts`, and the broader config/runtime
  graph

### `DEFAULT_CONTEXT_FILENAME`

Current consumers:

- [snippets.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/snippets.ts)
- helper-focused tests now mostly use
  [memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
  directly

Conclusion:

- compatibility baggage at the `memoryTool.ts` layer
- direct migration currently blocked

### `getGlobalMemoryFilePath()` / `getProjectMemoryFilePath(storage)`

Current consumers in repo source:

- effectively only `memoryTool.ts` itself plus
  [memoryTool.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.test.ts)

Important note:

- package barrels still re-export them through
  [index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
- external packages may rely on them
- repo-internal tests still cover `getProjectMemoryFilePath(storage)` through
  [memoryTool.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.test.ts)

Conclusion:

- likely compatibility baggage in repo-internal terms
- but should be treated as public package surface until proven otherwise

## Strongest Current Distinction

There are two different categories now:

### Category A: real runtime surface

- `MemoryTool`
- probably `setGeminiMdFilename(...)` while config still initializes through it

### Category B: compatibility shell exports

- `DEFAULT_CONTEXT_FILENAME`
- `getCurrentGeminiMdFilename()`
- `getAllGeminiMdFilenames()`
- probably `getGlobalMemoryFilePath()`
- probably `getProjectMemoryFilePath(storage)`

That means `memoryTool.ts` is no longer one undifferentiated module. It has a
runtime core plus a compatibility shell layered on top.

## Remaining Production Anchors

After the recent test-only cleanup, the remaining production imports on
`memoryTool.ts` are narrowly concentrated:

- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.ts)
  for `MemoryTool` and `setGeminiMdFilename(...)`
- [promptProvider.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.ts)
  for `getAllGeminiMdFilenames()`
- [snippets.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/snippets.ts)
  for `DEFAULT_CONTEXT_FILENAME`
- [ignorePatterns.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/ignorePatterns.ts)
  for `getCurrentGeminiMdFilename()`
- [memoryDiscovery.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.ts)
  for `getAllGeminiMdFilenames()`
- [index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
  for the public package re-export

This is the real remaining compatibility shell. The test lane is now mostly
reduced; the blocker is production graph ownership.

Prompt-side production anchors have now been partially reduced safely:

- [snippets.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/snippets.ts)
  is off `memoryTool.ts`
- [promptProvider.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.ts)
  is off `memoryTool.ts`

That makes `ignorePatterns.ts` and `memoryDiscovery.ts` the remaining read-only
consumer anchors, with `ignorePatterns.ts` now explicitly proven unsafe to
migrate directly.

That read-only lane is now exhausted as well:

- [memoryDiscovery.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.ts)
  is off `memoryTool.ts`
- [ignorePatterns.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/ignorePatterns.ts)
  is explicitly blocked
- [config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.ts)
  remains the only meaningful internal anchor and is now blocked for the narrow
  `setGeminiMdFilename(...)` split

That leaves the public barrel and compatibility policy as the main remaining
surface, not another small internal import migration.

That package-public conclusion is now documented separately in
[memory-tool-public-surface-audit.md](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/docs/refactor/memory-tool-public-surface-audit.md),
which confirms that `packages/cli` still consumes the filename helpers through
`@google/gemini-cli-core`.

## Test Lane Status

The recent safe keeps moved helper-focused test imports onto
[memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
where possible:

- [memoryDiscovery.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/memoryDiscovery.test.ts)
- [memoryTool.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.test.ts)
- part of
  [promptProvider.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/prompts/promptProvider.test.ts)

What remains test-side is not independently movable:

- [config.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/config/config.test.ts)
  is pinned to the real `config.ts` runtime seam
- [ignorePatterns.test.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/ignorePatterns.test.ts)
  is pinned to the real `ignorePatterns.ts` production seam

So the test-only compatibility reduction route should be treated as largely
exhausted.

## What This Means For Next Steps

The next useful move is not to delete compatibility exports blindly.

It is to separate these decisions:

1. package-public compatibility
2. repo-internal import ownership
3. runtime tool-class ownership

Those are different problems.

## Recommended Next Slice

Do not retry direct migration of `ignorePatterns.ts` unchanged. Do not retry the
narrow `config.ts` split unchanged.

Instead:

- document and, if needed, tighten package-public ownership expectations for the
  compatibility exports
- only then revisit one production seam at a time
- treat the package barrel
  [index.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/index.ts)
  and compatibility-policy decisions as the next real planning surface

That is a safer way to reduce pressure than another broad production consumer
move.

## Do Not Do Next

- remove `MemoryTool` from `memoryTool.ts`
- remove compatibility exports from the public barrel without checking package
  surface impact
- retry production consumer migration to `memory-file-config.ts` unchanged

## Current Recommendation

Treat `memoryTool.ts` as:

- a real runtime owner for `MemoryTool`
- a compatibility shell for most other remaining exports

The next work should target compatibility management explicitly, not pretend all
remaining exports are equally fundamental.
