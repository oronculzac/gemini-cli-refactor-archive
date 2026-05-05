# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-05_TRACKER_TOOL_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-05_TRACKER_TOOL_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: `ContextManagerConfig` leaf to break
  `contextManager.ts ↔ config.ts` 2-node cycle
- writable scope:
  - `packages/core/src/context/context-manager-config.ts` (new leaf)
  - `packages/core/src/context/contextManager.ts`
  - `packages/core/src/context/contextManager.test.ts`
  - `packages/core/src/utils/memoryDiscovery.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-05_CONTEXT_MANAGER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused context-manager tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge shows the new helper in any cycle
  - strict live madge still shows `config/config.ts + context/contextManager.ts`
    together in a cycle with type imports included
  - the slice needs product changes outside `contextManager.ts`,
    `memoryDiscovery.ts`, the direct context-manager test, and the new
    context-manager config leaf

## Candidate Analysis (2026-05-05 Rerank)

Live circular eval on 2026-05-05 after the TrackerToolConfig commit: 84 new
cycles beyond baseline.

### Remaining direct 2-node cycles

From madge analysis against
`scripts/autoresearch/eval/circular-baseline-core-src.txt`:

| Cycle                                           | Complexity | Notes                                           |
| ----------------------------------------------- | ---------- | ----------------------------------------------- |
| `config/config.ts ↔ context/contextManager.ts` | Medium     | memory/context methods, no tool execution path  |
| `config/config.ts ↔ tools/edit.ts`             | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ tools/write-file.ts`       | High       | LLM correction, IDE diff, path policy, storage  |
| `config/config.ts ↔ utils/extensionLoader.ts`  | High       | extension lifecycle, MCP, hooks, skills, memory |

### Candidate chosen: `contextManager.ts`

This is the narrowest remaining direct config cycle. `ContextManager` imports
the full `Config` type but only uses memory/context-facing methods and
`storage.getProjectMemoryDir()`.

### Cycle to break

`config/config.ts → context/contextManager.ts` because config constructs and
stores the context manager, and `context/contextManager.ts → config/config.ts`
because context manager imports `Config` for its constructor field type.

Breaking the `contextManager.ts → config.ts` type edge should eliminate the
2-node cycle.

### Fix plan

1. Create `packages/core/src/context/context-manager-config.ts`.
2. Define a narrow `ContextManagerConfig` interface for only the methods
   consumed by `ContextManager`:
   - `getExtensionLoader()`
   - `isTrustedFolder()`
   - `getWorkspaceContext().getDirectories()`
   - `getMemoryBoundaryMarkers()`
   - `storage.getProjectMemoryDir()`
   - `getImportFormat()`
   - `getMcpClientManager()?.getMcpInstructions()`
3. Prefer structural sub-interfaces for storage, workspace context, and MCP
   instructions rather than importing the full `Config`, full `Storage`, or tool
   manager runtime.
4. Update `contextManager.ts` and `contextManager.test.ts` to use
   `ContextManagerConfig`.
5. Remove the remaining type-only `Config` import from `memoryDiscovery.ts` by
   narrowing `refreshServerHierarchicalMemory` to its consumed structural
   contract.
6. Do not edit `config/config.ts` unless TypeScript proves structural typing is
   insufficient.

## Validation

- validated for current ContextManagerConfig slice:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/context/contextManager.test.ts --coverage.enabled=false`
    exited 0; 9 tests passed.
  - `npm run build --workspace @google/gemini-cli-core` exited 0.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/context/contextManager.ts src/context/context-manager-config.ts src/context/contextManager.test.ts src/utils/memoryDiscovery.ts src/utils/memoryDiscovery.test.ts --max-warnings 0`
    exited 0.
  - `npm run autoresearch:eval:circular` exited 1 with
    `82 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `context-manager-config.ts`: strict live
    madge helper check returned
    `{"target":"context/context-manager-config.ts","cycleCount":119,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `config/config.ts + context/contextManager.ts`: strict live madge target
    check returned
    `{"target":"config/config.ts + context/contextManager.ts","cycleCount":119,"matchingCycles":[]}`.
  - type-only caveat check for `utils/memoryDiscovery.ts + config/config.ts`:
    strict live madge target check returned
    `{"target":"utils/memoryDiscovery.ts + config/config.ts","cycleCount":119,"matchingCycles":[]}`.

## What Changed

- Added `packages/core/src/context/context-manager-config.ts` and updated
  `packages/core/src/context/contextManager.ts` to use the
  `ContextManagerConfig` type contract instead of the full `Config` import.
- Updated `packages/core/src/context/contextManager.test.ts` to mock the new
  contract.
- Removed the remaining `Config` type import from
  `packages/core/src/utils/memoryDiscovery.ts` by adding a narrow structural
  `refreshServerHierarchicalMemory` contract.
- Recorded the cycle checks and focused validation evidence for this slice.

## Outcome

- `npm run autoresearch:eval:circular` now reports
  `82 new circular import cycle(s) detected beyond baseline`.
- `context-manager-config.ts` shows `matchingCycles: []` in live madge helper
  check.
- The `config/config.ts ↔ context/contextManager.ts` cycle no longer appears in
  strict live madge target checks with type imports included.

## Open Issues

- Keep this as a type-contract extraction only. If the new interface starts
  pulling in the concrete config, storage, MCP client manager, extension loader
  implementation, policy, trust, sandbox, or tool runtime, discard and rerank.
- Additional ad hoc check:
  `npm --workspace @google/gemini-cli-core exec -- vitest run src/utils/memoryDiscovery.test.ts --coverage.enabled=false -t "getEnvironmentMemoryPaths"`
  still fails one existing filesystem-bound assertion about no-git traversal.
  The slice only changes `memoryDiscovery.ts` type annotations; keep that
  behavioral test issue separate unless it is intentionally selected as a new
  product repair slice.

## Next Step

- Commit this product slice, then rerank the next candidate from the clean tree.
