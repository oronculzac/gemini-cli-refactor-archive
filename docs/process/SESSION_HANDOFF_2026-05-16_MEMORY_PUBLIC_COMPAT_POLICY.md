# Session Handoff: Memory Public Compatibility Policy

## Status

Active. Process setup only; compatibility policy decision is pending.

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

Process setup only. Compatibility policy decision is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

Package-public memory helper compatibility policy still needs an explicit
non-breaking-versus-breaking-change decision before further export narrowing.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only memory public compatibility policy decision above.
