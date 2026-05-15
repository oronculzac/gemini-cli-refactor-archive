# Session Handoff: Memory Compatibility Export Audit

## Current Slice

Audit remaining consumers of `memoryTool.ts` compatibility exports before any
future slice attempts to narrow or move the legacy memory helper surface.

## Status

Active. Process setup only; audit is pending.

## Context

The memory runtime bridge abstraction is implemented and validated. It reduced
direct helper coupling between `memoryTool.ts` and `memory-invocation.ts` while
preserving public behavior and leaving `tools.ts` runtime-owned exports
untouched.

The prior design named Candidate B as a possible follow-up: make memory
compatibility exports explicit outside `memoryTool.ts`. That is not safe to do
blindly because the compatibility surface may still be used by package-public or
internal callers.

This slice advances the Pi-aligned tool contract/runtime boundary by collecting
evidence for whether `memoryTool.ts` can stop owning compatibility helper
exports in a later product slice.

## Goal

Produce a process-only audit that answers:

- which in-repo files still import memory filename/path helpers from
  `packages/core/src/tools/memoryTool.ts`
- which consumers can use narrower modules such as `memory-public.ts`,
  `memory-file-config.ts`, or `memory-paths.ts`
- whether a future product slice can safely migrate internal consumers without
  removing public compatibility exports
- whether compatibility export narrowing should be deferred as a breaking-change
  lane

Do not edit product code in this slice.

## Allowed Product Scope

No product files are writable for this slice.

Product files may be read for audit context only.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_COMPAT_EXPORT_AUDIT.md`

## Explicit Non-Scope

Do not edit product code, tests, package manifests, generated build output, or
protected surfaces.

Do not edit:

- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/memory-public.ts`
- `packages/core/src/tools/memory-file-config.ts`
- `packages/core/src/tools/memory-paths.ts`
- `packages/core/src/tools/tools.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/index.ts`
- auth, policy, trust, sandbox, MCP, browser/IDE, or package split behavior
- `.codex/**`
- `.artifacts/autoresearch/**`
- `program.md`
- `results.tsv`
- `baseline/**`
- `harness/**`
- `scripts/autoresearch/**`
- `docs/refactor/**`

Do not remove, rename, or narrow compatibility exports in this slice.

## Required Implementation Notes

- Keep this as an audit/process slice only.
- Search for importers of these compatibility exports:
  - `getAllGeminiMdFilenames`
  - `getCurrentGeminiMdFilename`
  - `setGeminiMdFilename`
  - `DEFAULT_CONTEXT_FILENAME`
  - `getGlobalMemoryFilePath`
  - `getProjectMemoryFilePath`
- Distinguish internal source imports from tests and package-public imports.
- For each importer, record whether the narrower replacement should be:
  - `tools/memory-public`
  - `tools/memory-file-config`
  - `tools/memory-paths`
  - no change because compatibility import is intentional
- If a safe follow-up product slice exists, define its writable scope and
  discard criteria without performing it.

## Discard Criteria

Discard or stop if:

- the audit requires any product edit
- the audit expands into `config.ts`, `index.ts`, auth, policy, sandbox, trust,
  MCP, browser/IDE, or package management
- circular imports increase above baseline during advisory checks
- the next recommendation would remove or narrow public compatibility exports
  without a breaking-change lane

## Required Validation

Run:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/memoryTool.ts --target tools/memory-public.ts --target tools/memory-file-config.ts --target tools/memory-paths.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_COMPAT_EXPORT_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_COMPAT_EXPORT_AUDIT.md
```

Product build/test validation is skipped for this process-only audit slice
because no product files are writable.

Before committing, stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_COMPAT_EXPORT_AUDIT.md
```

Commit message if completed:

```bash
docs(process): audit memory compatibility exports
```

## Process Closeout

After audit and validation, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_COMPAT_EXPORT_AUDIT.md
```

## What Changed

Process setup only. Audit is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

None known. Audit evidence is pending.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
perform the process-only memory compatibility export audit.
