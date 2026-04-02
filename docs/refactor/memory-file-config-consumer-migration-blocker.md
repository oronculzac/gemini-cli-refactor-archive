# Memory File Config Consumer Migration Blocker

## Purpose

Record the failed attempt to migrate read-only consumers from
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
to
[memory-file-config.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memory-file-config.ts)
after the pure filename-state helper extraction landed successfully.

This distinguishes two different outcomes:

- extracting the pure filename-state helper file was safe
- repointing existing prompt and utility consumers to that file was not

## What Was Attempted

These read-only consumers were moved from `memoryTool.ts` to
`memory-file-config.ts`:

- `prompts/promptProvider.ts`
- `prompts/snippets.ts`
- `utils/ignorePatterns.ts`
- `utils/memoryDiscovery.ts`

Related tests and mocks were updated to match.

## Result

The code compiled and targeted tests passed, but circular eval failed with `7`
new cycles beyond baseline.

Representative new paths included:

- `... -> tools/mcp-client.ts -> utils/events.ts -> skills/skillLoader.ts`
- `... -> core/contentGenerator.ts -> core/loggingContentGenerator.ts`
- `... -> tools/modifiable-tool.ts -> utils/editor.ts -> utils/events.ts`

The repeated point is that moving those consumers did not stay local to memory
configuration. It pulled broader prompt, skill, and telemetry paths into a new
cycle class.

## Interpretation

`memory-file-config.ts` is safe as an internal extraction target, but not yet as
the direct import owner for the current read-only consumer set.

That means this split is only half unlocked:

- safe: `memoryTool.ts` delegating and re-exporting
- blocked: direct consumer migration onto the pure file

## Practical Conclusion

Do not treat `memory-file-config.ts` as an immediate replacement import path
for:

- prompt generation
- memory discovery
- ignore-pattern utilities

For now it should remain a private ownership reduction inside the tools lane,
with `memoryTool.ts` retained as the compatibility surface.

## Next Recommendation

Do not retry direct consumer migration unchanged.

The next useful move should come from a broader audit of why those non-tool
consumers connect into the `skills/skillLoader` and logging/content-generator
paths when they stop importing via `memoryTool.ts`.
