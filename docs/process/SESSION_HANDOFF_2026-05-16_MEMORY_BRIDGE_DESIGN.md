# Session Handoff: Memory Bridge Design

## Current Slice

Design a bounded memory bridge reduction plan for `memoryTool.ts` and
`memory-invocation.ts` without editing product code or moving runtime-owned
exports from `tools.ts`.

## Status

Active. Process setup only; design is pending.

## Context

The completed `BaseDeclarativeTool` / memory audit found no safe direct product
extraction. `memoryTool.ts` remains a central memory-runtime bridge because it
owns both schema/validation through `BaseDeclarativeTool` and memory context
wiring through storage/path resolution, compatibility exports, modify context,
and memory invocation helpers.

Known blocked seams must not be retried unchanged:

- direct `BaseToolInvocation` split
- direct `BaseDeclarativeTool.build()` helper split
- direct `DeclarativeTool.clone()` helper split
- direct `isTool` or `ExecuteOptions` movement
- memory utility split that pulls shared `Storage` into wider import paths
- contract-first `modifiable-tool` split

This slice advances the Pi-aligned tool contract/runtime boundary by producing a
concrete, reviewable design for weakening memory bridge coupling before any
runtime-owned `tools.ts` export movement is attempted.

## Goal

Produce a design-only handoff update that defines:

- current memory bridge responsibilities in `memoryTool.ts` and
  `memory-invocation.ts`
- one or two candidate future product slices that reduce coupling without
  touching `config.ts`, `index.ts`, auth, policy, sandbox, trust, MCP, browser,
  IDE/VSCode, or package management
- exact discard criteria and validation gates for the preferred candidate
- whether the preferred candidate is safe to schedule next, or whether more
  audit is required

Do not edit product code in this slice.

## Allowed Product Scope

No product files are writable for this slice.

Product files may be read for design context only.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md`

## Explicit Non-Scope

Do not edit product code, tests, package manifests, generated build output, or
protected surfaces.

Do not edit:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/memory-invocation.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/config/config.ts`
- `packages/core/src/index.ts`
- auth, policy, sandbox, trust, MCP, browser, IDE/VSCode, or sidecar behavior
- `.codex/**`
- `.artifacts/autoresearch/**`
- `program.md`
- `results.tsv`
- `baseline/**`
- `harness/**`
- `scripts/autoresearch/**`
- `docs/refactor/**`

## Required Implementation Notes

- Keep this as a process/design slice only.
- Use the completed audit in
  `docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md` as
  input.
- Inspect only minimal product context needed to make the design concrete,
  expected files:
  - `packages/core/src/tools/memoryTool.ts`
  - `packages/core/src/tools/memory-invocation.ts`
  - `packages/core/src/tools/memory-modify-context.ts`
  - `packages/core/src/tools/memory-execution.ts`
  - `packages/core/src/tools/memory-public.ts`
  - `packages/core/src/tools/tools.ts`
- Do not propose a slice that starts by moving runtime-owned exports from
  `tools.ts`.
- Prefer a future candidate that moves memory-owned responsibilities behind a
  memory-local contract or narrows compatibility exports without creating new
  imports through `config.ts` or `index.ts`.

## Discard Criteria

Discard or stop if:

- the design requires any product edit in this slice
- the preferred future candidate would retry a known blocked seam unchanged
- the design expands into `config.ts`, `index.ts`, auth, policy, sandbox, trust,
  MCP, browser, IDE/VSCode, or package management
- circular imports increase above baseline during advisory checks
- no concrete discard criteria can be written for the preferred future product
  slice

## Required Validation

Run:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/memory-invocation.ts --target tools/modifiable-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md
```

Product build/test validation is skipped for this process-only design slice
because no product files are writable.

Before committing, stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md
```

Commit message if completed:

```bash
docs(process): design memory bridge reduction
```

## Process Closeout

After design and validation, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_MEMORY_BRIDGE_DESIGN.md
```

## What Changed

Process setup only. Design is pending.

## Validation

Pending for executor session.

## Workflow Friction

None during setup.

## Outcome

Pending.

## Open Issues

None known. Design evidence is pending.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` in the executor session and
produce the process-only memory bridge reduction design.
