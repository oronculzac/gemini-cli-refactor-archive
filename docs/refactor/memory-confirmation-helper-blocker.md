# Memory Confirmation Helper Blocker

## Purpose

Record the failed attempt to extract the `MemoryToolInvocation`
confirmation-detail builder from
[memoryTool.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/tools/memoryTool.ts)
into a tools-local helper file.

## What Was Attempted

Introduced a new helper file that owned:

- diff construction
- confirmation title formatting
- `ToolEditConfirmationDetails` assembly
- `ProceedAlways` allowlist callback wiring

`MemoryToolInvocation.getConfirmationDetails(...)` was reduced to data
preparation plus a call into that helper.

## Result

Targeted memory tests passed, but the slice failed both build hygiene and
circular eval as a keep candidate:

- build initially surfaced an unused import cleanup issue
- circular eval introduced `6` new cycles

Representative new path:

- `services/shellExecutionService.ts -> tools/tools.ts -> tools/memory-confirmation.ts -> tools/memoryTool.ts -> utils/ignorePatterns.ts -> ...`

## Interpretation

This confirms a now-familiar failure shape:

- `tools.ts` can safely reference protocol files
- `tools.ts` cannot safely reference new tools-local helper files that point
  back into a runtime tool module like `memoryTool.ts`

Even though the helper was memory-specific and tools-local, the new file created
the toxic shape:

- `tools.ts -> helper -> memoryTool.ts`

That is enough to reintroduce broad circular pressure through non-tool utility
paths.

## Practical Conclusion

Do not retry a standalone `memory-confirmation.ts`-style extraction unchanged.

If memory confirmation logic moves in the future, it must avoid creating a new
module that depends on both:

- `tools.ts`-owned confirmation types
- `memoryTool.ts`

## Next Recommendation

Treat `MemoryToolInvocation` confirmation logic as blocked for simple helper
extraction.

The next useful seam is more likely:

- compatibility-surface pressure analysis for `memoryTool.ts`, or
- a move that keeps helper ownership inside an already-safe module family rather
  than adding another tools-local file that participates in the `tools.ts`
  runtime graph.
