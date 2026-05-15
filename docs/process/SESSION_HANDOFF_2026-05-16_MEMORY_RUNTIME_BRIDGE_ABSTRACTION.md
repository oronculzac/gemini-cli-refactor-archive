# Session Handoff: Memory Runtime Bridge Abstraction

## Current Slice

Extract a narrow runtime bridge from `packages/core/src/tools/memoryTool.ts`
into a dedicated `MemoryToolRuntimeBridge` abstraction used by
`packages/core/src/tools/memory-invocation.ts`.

## Status

Active. Candidate A is implemented and validated.

## Context

The memory bridge design slice selected Candidate A as the preferred execution
path. `memoryTool.ts` currently combines declarative tool contract creation with
runtime coordination through memory helper imports and legacy compatibility
exports. `memory-invocation.ts` currently imports resolution and helper
functions directly:

- `resolveMemoryFilePath`
- `getMemoryConfirmationDetails`
- `executeMemorySave`

The design goal is to reduce direct cohesion between `memoryTool.ts` and
`memory-invocation.ts` while preserving public behavior and without moving
runtime-owned exports from `packages/core/src/tools/tools.ts`.

## Goal

Introduce a narrow `MemoryToolRuntimeBridge` interface and default
implementation so memory path resolution, confirmation construction, and memory
write execution are coordinated through a memory-local bridge.

Preserve:

- memory filename and `Storage` resolution behavior
- confirmation construction and allowlist handling
- `executeMemorySave` execution path
- modified-by-user content override behavior
- compatibility re-exports from `memoryTool.ts`
- `MemoryTool` / `ModifiableDeclarativeTool` public behavior

## Allowed Product Scope

Only edit these product/test files if needed:

- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/memory-invocation.ts`
- `packages/core/src/tools/memoryTool.test.ts`
- `packages/core/src/tools/memory-runtime.ts`
- `packages/core/src/tools/memory-tool-runtime.ts`
- `packages/core/src/tools/memory-tool-runtime.test.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md`

## Explicit Non-Scope

Do not edit:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/index.ts`
- auth, policy, trust, sandbox, MCP, browser/IDE, or package split behavior
- blocked seams named in the guardrails such as routing model-resolution,
  `glob.ts`, `sessionSummaryService.ts`, or `retry.ts`
- `.codex/**`
- `.artifacts/autoresearch/**`
- `program.md`
- `results.tsv`
- `baseline/**`
- `harness/**`
- `scripts/autoresearch/**`
- `docs/refactor/**`

Do not remove, rename, or narrow compatibility exports from `memoryTool.ts` in
this slice.

## Required Implementation Notes

- Define `MemoryToolRuntimeBridge` in
  `packages/core/src/tools/memory-tool-runtime.ts`.
- Provide the default runtime implementation in the same module by delegating to
  existing behavior:
  - `resolveMemoryFilePath`
  - `getMemoryConfirmationDetails`
  - `executeMemorySave`
- Inject the bridge from `MemoryTool` into `MemoryToolInvocation` through the
  constructor or factory path.
- Keep existing `Storage` ownership in `MemoryTool` unless the implementation
  proves a narrower ownership path without touching `config.ts` or `index.ts`.
- Keep compatibility re-exports in `memoryTool.ts` unchanged.
- Add focused tests in `memory-tool-runtime.test.ts` only for the bridge
  behavior that is not already covered by `memoryTool.test.ts`.
- Do not export the new bridge from package barrels unless a direct scoped
  caller requires it.

## Discard Criteria

Discard or stop if:

- circular imports increase above baseline
- the edit requires `config.ts` or `index.ts` changes to compile
- the edit moves or adds runtime-owned exports in
  `packages/core/src/tools/tools.ts`
- behavior of `getCurrentGeminiMdFilename`, path selection, confirmation
  allowlisting, modified content override, or save execution changes
- compatibility exports are removed, renamed, or narrowed
- the slice expands into auth, policy, trust, sandbox, MCP, browser/IDE, or
  package split behavior
- the implementation reaches blocked seams before blockers are cleared

## Required Validation

Run after product edits:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/memory-invocation.ts --target tools/memory-runtime.ts --target tools/memory-tool-runtime.ts --top 25
npm run docs:rerank-circular -- --target tools/memory-tool-runtime.ts --top 25
npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/memoryTool.test.ts src/tools/memory-tool-runtime.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm --workspace @google/gemini-cli-core exec -- eslint src/tools/memoryTool.ts src/tools/memory-invocation.ts src/tools/memory-runtime.ts src/tools/memory-tool-runtime.ts src/tools/memoryTool.test.ts src/tools/memory-tool-runtime.test.ts --max-warnings 0
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
```

Validation evidence must include `0 new cycles beyond baseline` and
`tools/memory-tool-runtime.ts` helper-target evidence with `matchingCycles: []`.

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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
```

Stage only scoped files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md
```

Commit message if validated:

```bash
refactor(core): extract memory runtime bridge
```

## What Changed

Implemented a new runtime bridge abstraction module and wired it into the memory
tool path without changing public APIs:

- Added `packages/core/src/tools/memory-tool-runtime.ts` with:
  - `MemoryToolRuntimeBridge` interface
  - `DefaultMemoryToolRuntimeBridge` implementation
  - delegated path resolution (`resolveMemoryFilePath`)
  - delegated description (`tildeifyPath` composition)
  - delegated confirmation payload construction
  - delegated memory write execution
- Updated `packages/core/src/tools/memory-invocation.ts` to remove direct
  coupling to `resolveMemoryFilePath`, `getMemoryConfirmationDetails`, and
  `executeMemorySave`.
- Updated `packages/core/src/tools/memory-invocation.ts` to use the bridge in
  both confirmation and execution paths while preserving allowlist handling.
- Updated `packages/core/src/tools/memoryTool.ts` so invocation construction
  uses `new DefaultMemoryToolRuntimeBridge(this.storage)` per `MemoryTool`
  instance.
- Added focused bridge test coverage in
  `packages/core/src/tools/memory-tool-runtime.test.ts` for runtime path
  resolution, description formatting, confirmation delegation, and execution
  delegation.

## Validation

- validated for current MEMORY_RUNTIME_BRIDGE_ABSTRACTION:
  - `npm run autoresearch:eval:circular` found
    `0 new circular import cycles beyond baseline`.
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - `Hub: packages/core/src/tools/tools.ts`
    - `Export count: 49`
    - `Direct importing files: 37`
- `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/memory-invocation.ts --target tools/memory-runtime.ts --target tools/memory-tool-runtime.ts --top 25`
  - `cycleCount: 0`
  - `matchingCycles: []` for all five targets, including
    `tools/memory-tool-runtime.ts`
  - helper-name circular evidence for
    `packages/core/src/tools/memory-tool-runtime.ts`:
    - live madge helper check returned `{"cycleCount":0,"matchingCycles":[]}`
- `npm run docs:rerank-circular -- --target tools/memory-tool-runtime.ts --top 25`
  - `cycleCount: 0`
  - `matchingCount: 0` and `matchingCycles: []` for
    `tools/memory-tool-runtime.ts`
- `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/memoryTool.test.ts src/tools/memory-tool-runtime.test.ts --coverage.enabled=false`
  - `2` files, `24` tests passed.
- `npm run build --workspace @google/gemini-cli-core`
  - exited 0.
- `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/memoryTool.ts src/tools/memory-invocation.ts src/tools/memory-runtime.ts src/tools/memory-tool-runtime.ts src/tools/memoryTool.test.ts src/tools/memory-tool-runtime.test.ts --max-warnings 0`
  - exited 0.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md`
  - verified CURRENT_SLICE.md, NEXT_SESSION_PROMPT.md, and GIT_PREFLIGHT.md are
    up to date.
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md`
  - `0 new cycles beyond baseline` equivalent in rerank checks (see above),
    sourceMode `dirty`, active group `Package: core`.

## Workflow Friction

No measurable friction; only one temporary build failure due to test typing was
repaired by tightening test fixture typing, then all checks passed.

## Outcome

Decision:

- Implemented and validated the preferred Candidate A memory runtime bridge
  abstraction.
- This slice is ready to advance to commit (or handoff next slice).

Rationale:

- The extraction preserves existing runtime behavior, keeps compatibility
  exports untouched, and keeps `tools.ts` runtime-owned exports unchanged while
  reducing direct runtime-helper imports in `memory-invocation.ts`.

## Open Issues

None identified.

## Next Step

1. Re-run
   `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md`.
2. Stage scoped process+product edits and run:
   `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_RUNTIME_BRIDGE_ABSTRACTION.md`.
3. Commit as needed with: `refactor(core): extract memory runtime bridge`.
