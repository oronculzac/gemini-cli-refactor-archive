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
  - live madge still shows `config/config.ts + context/contextManager.ts`
    together in a cycle
  - the slice needs product changes outside `contextManager.ts`, its direct
    test, and the new context-manager config leaf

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
5. Do not edit `config/config.ts` unless TypeScript proves structural typing is
   insufficient.

## Validation

- validated for current ContextManagerConfig preparation slice:
  - focused test: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - touched package build: not run; skipped because this commit only records the
    next slice scope and rerank evidence, with no product code changes.
  - targeted eslint: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - circular advisory: `npm run autoresearch:eval:circular` exited 1 with
    `84 new cycles beyond baseline`.
  - helper-name circular evidence for `context-manager-config.ts`: not yet
    applicable; no helper file has been added in this preparation commit.
  - target-cycle evidence for `config/config.ts + context/contextManager.ts`:
    live madge target check not yet run for this preparation commit; run it
    after implementation and record `matchingCycles: []`.

## What Changed

- Recorded the ContextManagerConfig extraction as the next active scoped slice.
- Previous product slice committed at `17ba10a57`.
- Process guard hardening for workspace-prefixed build evidence committed at
  `4251ddcd`.

## Outcome

- Baseline going into the next slice: 84 new cycles beyond baseline.
- Expected: -1 by removing the direct
  `config/config.ts ↔ context/contextManager.ts` cycle.

## Open Issues

- Keep this as a type-contract extraction only. If the new interface starts
  pulling in the concrete config, storage, MCP client manager, extension loader
  implementation, policy, trust, sandbox, or tool runtime, discard and rerank.

## Next Step

- Create `context-manager-config.ts`, update `contextManager.ts` and its direct
  test, run focused context-manager tests, build, eslint, circular eval, and
  live madge zero-match checks for `context-manager-config.ts` plus
  `config/config.ts + context/contextManager.ts`.
