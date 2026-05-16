# Session Handoff: Memory Public Compatibility Policy

## Status

Active. Process setup complete. Compatibility policy decision is recorded.

## Current Slice

Decide and document the compatibility policy for package-public memory helper
exports before attempting any further narrowing of `tools/memory-public` or
`tools/memoryTool` exports.

## Hypothesis

The prior audit and internal `ignorePatterns.ts` cleanup left package-public
memory helper consumers intentionally routed through the compatibility surface.
A process-only decision should clarify whether those exports remain stable, move
to a breaking-change lane, or get a future non-breaking migration plan.

## Scope

Writable process scope only:

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md`

Read-only product context, if needed:

- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/memory-public.ts`
- `packages/core/src/tools/memory-file-config.ts`
- `packages/core/src/tools/memory-paths.ts`
- package-public import sites that consume memory helpers through
  `@google/gemini-cli-core`

## Out of Scope

Do not edit product code in this slice.

Do not remove, rename, or narrow compatibility exports.

Do not change package export maps, CLI imports, config, auth, policy, trust,
sandbox, MCP, browser/IDE, or package split behavior.

## Required Work

1. Inspect the current package-public memory helper import surface from existing
   repo state.
2. Decide whether the compatibility exports are intentionally retained, deferred
   to a breaking-change lane, or eligible for a later non-breaking migration.
3. Record the decision, rationale, discard criteria for any follow-up product
   slice, and the next safe continuation step in this handoff.

## Discard Criteria

Discard or stop if:

- the decision requires product edits in this process-only slice
- the slice expands into package export maps or CLI behavior changes
- the slice reaches config, auth, policy, trust, sandbox, MCP, browser/IDE, or a
  repo-wide package split
- circular checks show new cycles above baseline

## Required Validation

Run after recording the process decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/memoryTool.ts --target tools/memory-public.ts --target tools/memory-file-config.ts --target tools/memory-paths.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs.

## Process Closeout

After the process decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md
```

Suggested commit message if validated:

```bash
docs(process): decide memory public compat policy
```

## What Changed

Recorded the compatibility policy for package-public memory helper exports:

- retain `tools/memory-public.ts` and compatibility exports in
  `tools/memoryTool.ts` as a non-breaking external compatibility surface for
  now;
- continue migration of internal imports to direct owners (`memory-file-config`,
  `memory-paths`) as already underway;
- defer any narrowing/removal of `@google/gemini-cli-core` package-public memory
  helper exports to an explicit breaking-change lane with release-time migration
  communication and follow-up handoff.

Discard criteria for follow-up narrowing product slice:

- stop if external/CLI consumers require direct support at the existing
  package-public helper API surface;
- stop if a follow-up slice requires touching export maps, CLI import paths, or
  package split behavior.

## Validation

Validated for current memory public compatibility policy slice:

- `node scripts/autoresearch/eval/map-tools-hub.js` (tools hub import map
  rendered)
- `npm run autoresearch:eval:circular` (PASS: no circular imports found)
- `npm run docs:rerank-circular -- --target tools/memoryTool.ts --target tools/memory-public.ts --target tools/memory-file-config.ts --target tools/memory-paths.ts --top 25`
  - `0 new cycles beyond baseline`
  - target `tools/memoryTool.ts`: `matchingCycles: []`
  - target `tools/memory-public.ts`: `matchingCycles: []`
  - target `tools/memory-file-config.ts`: `matchingCycles: []`
  - target `tools/memory-paths.ts`: `matchingCycles: []`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PUBLIC_COMPAT_POLICY.md`

## Workflow Friction

None during setup or decision.

## Outcome

Decision completed; policy recorded as non-breaking compatibility retention.

## Open Issues

None new for this slice.

## Next Step

Create the next handoff entry and run
`docs/process/NEXT_SESSION_PROMPT.md continue` for the next slice from the
active session state.
