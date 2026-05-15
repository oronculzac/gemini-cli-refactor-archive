# Session Handoff: Base Declarative Memory Audit

## Current Slice

Audit `BaseDeclarativeTool` / `BaseToolInvocation` coupling around
`packages/core/src/tools/memoryTool.ts`,
`packages/core/src/tools/modifiable-tool.ts`, and
`packages/core/src/tools/tools.ts` before attempting any runtime-owned export
movement.

## Status

Active. Process setup only; audit is pending.

## Context

The tools-hub import map refresh confirmed that `tools.ts` still has broad
runtime pressure:

- export count: `49`
- direct importing files: `37`
- `BaseToolInvocation`: `33` direct value importers
- `isTool`: `2` direct value importers
- circular scan remains flat with `0 new cycles beyond baseline`

Prior direct movements of `BaseToolInvocation`, `BaseDeclarativeTool.build()`,
`DeclarativeTool.clone()`, `isTool`, and `ExecuteOptions` introduced circular
imports. The next safe step is an evidence-directed audit, not a code
extraction.

This slice advances the Pi-aligned tool contract/runtime boundary by identifying
which memory/tool-runtime dependency edges must be weakened before runtime-owned
exports can move out of `tools.ts`.

## Goal

Produce a concise audit in this handoff that answers:

- which `memoryTool.ts` imports and exports currently participate in the
  `tools.ts` runtime hub pressure
- which `BaseDeclarativeTool` / `BaseToolInvocation` responsibilities are
  validation-only, invocation-only, or mixed runtime behavior
- whether there is a small future product slice that can weaken `memoryTool.ts`
  / `modifiable-tool.ts` / `tools.ts` coupling without touching `config.ts`,
  `index.ts`, auth, policy, sandbox, trust, MCP, browser, or IDE behavior

Do not edit product code in this slice.

## Allowed Product Scope

No product files are writable for this slice.

Product files may be read for audit context only.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md`

## Explicit Non-Scope

Do not edit product code, tests, package manifests, generated build output, or
protected surfaces.

Do not edit:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/memoryTool.ts`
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

- Keep this as an audit/process slice only.
- Start from the current live hub map:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
```

- Inspect only the minimal read-only product context needed to answer the audit
  questions, expected files:
  - `packages/core/src/tools/tools.ts`
  - `packages/core/src/tools/memoryTool.ts`
  - `packages/core/src/tools/modifiable-tool.ts`
  - direct importers shown by the hub map only if needed
- Record exact findings in `## What Changed` and `## Outcome`.
- If no safe product slice is identified, say so explicitly and recommend a
  process/design follow-up rather than forcing a code edit.
- If a future product slice is identified, define discard criteria before any
  executor attempts it.

## Discard Criteria

Discard or stop if:

- the audit requires any product edit
- the audit expands into `config.ts`, `index.ts`, auth, policy, sandbox, trust,
  MCP, browser, IDE/VSCode, or package management
- circular imports increase above baseline
- the next recommendation would retry a known blocked seam unchanged

## Required Validation

Run:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --target tools/tool-registry.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md
```

Product build/test validation is skipped for this process-only audit slice
because no product files are writable.

Before committing, stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md
```

Commit message if completed:

```bash
docs(process): audit base declarative memory coupling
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md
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
perform the process-only `BaseDeclarativeTool` / `memoryTool.ts` coupling audit.
