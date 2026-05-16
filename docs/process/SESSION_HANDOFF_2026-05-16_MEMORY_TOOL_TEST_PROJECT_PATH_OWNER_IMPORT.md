# Session Handoff: Memory Tool Test Project Path Owner Import

## Status

Active. Process setup only; product implementation has not started.

## Current Slice

Narrow the test-only `getProjectMemoryFilePath` usage in
`packages/core/src/tools/memoryTool.test.ts` away from the package-public
`tools/memory-public` compatibility surface by composing the lower-level memory
filename and path owners directly in the test.

## Hypothesis

The previous owner audit confirmed `getProjectMemoryFilePath` must remain a
package-public compatibility helper for now. The remaining internal test usage
can be migrated without changing runtime behavior by using
`getCurrentGeminiMdFilename` plus `getProjectMemoryFilePathForFilename` in the
test itself.

## Scope

Writable product scope:

- `packages/core/src/tools/memoryTool.test.ts`

Writable process scope:

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md`

Read-only product context, if needed:

- `packages/core/src/tools/memory-file-config.ts`
- `packages/core/src/tools/memory-paths.ts`
- `packages/core/src/tools/memory-public.ts`
- `packages/core/src/tools/memoryTool.ts`

## Out of Scope

Do not edit runtime product behavior in this slice.

Do not remove, rename, or narrow compatibility exports.

Do not edit `memory-public.ts`, `memoryTool.ts`, `index.ts`, package export
maps, CLI imports, config, auth, policy, trust, sandbox, MCP, browser/IDE, or
package split behavior.

## Required Implementation Notes

- Change only `packages/core/src/tools/memoryTool.test.ts` product code.
- Replace the test import of `getProjectMemoryFilePath` from
  `./memory-public.js` with direct owner imports from `memory-file-config` and
  `memory-paths`.
- Preserve the same expected path behavior by composing
  `getProjectMemoryFilePathForFilename(storage, getCurrentGeminiMdFilename())`
  in the test, either inline or through a small local test helper.
- Keep `getProjectMemoryFilePath` exported from `tools/memory-public` and
  `tools/memoryTool` unchanged.

## Discard Criteria

Discard or stop if:

- the edit requires any product file other than `memoryTool.test.ts`
- focused `memoryTool.test.ts` validation fails because of this import narrowing
- the slice requires changing package-public compatibility exports
- circular imports increase above baseline
- the edit reaches package export maps, CLI imports, config, auth, policy,
  trust, sandbox, MCP, browser/IDE, or package split behavior

## Required Validation

Run after the product edit:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/memoryTool.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm --workspace @google/gemini-cli-core exec -- eslint src/tools/memoryTool.test.ts --max-warnings 0
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/memoryTool.test.ts --target tools/memory-public.ts --target tools/memory-paths.ts --target tools/memory-file-config.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs.

Because no new helper/source file is expected, record:

```text
helper-name circular evidence skipped: no new helper/source file was added
```

## Process Closeout

After validation, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
```

Stage only scoped files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_TOOL_TEST_PROJECT_PATH_OWNER_IMPORT.md
```

Commit message if validated:

```bash
test(core): narrow memory tool path owner import
```

## What Changed

Process setup only. Product implementation is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

None known. Product implementation is pending.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
implement the scoped `memoryTool.test.ts` import narrowing above.
