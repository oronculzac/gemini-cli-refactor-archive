# Session Handoff: Memory Project Path Owner Audit

## Status

Active. Process setup only; owner decision is pending.

## Current Slice

Audit the ownership boundary for `getProjectMemoryFilePath` before attempting to
move any remaining internal imports away from `tools/memory-public`.

## Hypothesis

`getProjectMemoryFilePath` is still exposed through `tools/memory-public`
because it composes storage path behavior with the current Gemini memory
filename. A direct import swap to `tools/memory-paths` is not obviously
behavior-preserving, so the next safe step is a process-only owner audit before
any product edit.

## Scope

Writable process scope only:

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md`

Read-only product context, if needed:

- `packages/core/src/tools/memoryTool.test.ts`
- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/memory-public.ts`
- `packages/core/src/tools/memory-paths.ts`
- `packages/core/src/tools/memory-file-config.ts`
- `packages/core/src/index.ts`

## Out of Scope

Do not edit product code in this slice.

Do not remove, rename, or narrow compatibility exports.

Do not change package export maps, CLI imports, config, auth, policy, trust,
sandbox, MCP, browser/IDE, or package split behavior.

## Required Work

1. Inspect current `getProjectMemoryFilePath` ownership and import usage.
2. Decide whether a future product slice should keep the helper on
   `memory-public`, extract a narrower internal owner, or change callers to the
   lower-level filename-specific path helper.
3. Record discard criteria and the next safe continuation step for any product
   follow-up.

## Discard Criteria

Discard or stop if:

- the decision requires product edits in this process-only slice
- the follow-up would change package-public compatibility behavior
- the follow-up requires export map, CLI, config, auth, policy, trust, sandbox,
  MCP, browser/IDE, or package split edits
- circular checks show new cycles above baseline

## Required Validation

Run after recording the process decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/memoryTool.ts --target tools/memory-public.ts --target tools/memory-paths.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs.

## Process Closeout

After the audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_PROJECT_PATH_OWNER_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit memory project path owner
```

## What Changed

Process setup only. Owner audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

`getProjectMemoryFilePath` cannot be treated as a simple direct-owner import
swap until its composition boundary is documented.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only `getProjectMemoryFilePath` owner audit above.
