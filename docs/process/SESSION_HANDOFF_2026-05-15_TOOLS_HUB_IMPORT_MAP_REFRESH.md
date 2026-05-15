# Session Handoff: Tools Hub Import Map Refresh

## Current Slice

Refresh the `packages/core/src/tools/tools.ts` runtime hub import map from the
current clean circular baseline and record the next evidence-based refactor
candidate without editing product code.

## Status

Active. Process setup only; mapping run is pending.

## Context

The modifiable-tool temp-file helper extraction landed with focused validation
and post-commit circular rerank now reports `cycleCount: 0`. The next safe step
is not another speculative helper extraction. The runtime hub rule requires
fresh graph evidence before touching runtime-owned exports from
`packages/core/src/tools/tools.ts`.

This slice advances the Pi-aligned tool contract/runtime boundary by refreshing
the import map and choosing the next candidate from actual current edges rather
than stale blocked seams.

## Goal

Run the current tools hub mapping and circular advisory checks, then update this
handoff with:

- current `tools.ts` export/import pressure evidence
- whether any runtime-owned export is newly safe to investigate
- the next recommended bounded slice or an explicit stop/defer rationale

Do not edit product code in this slice.

## Allowed Product Scope

No product files are writable for this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md`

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

- Read `docs/refactor/runtime-hub-map.md` as planning context only.
- Generate the current runtime hub map with:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
```

- Record the relevant output in `## What Changed` or `## Validation`, including
  the remaining runtime-owned exports:
  - `BaseToolInvocation`
  - `DeclarativeTool`
  - `BaseDeclarativeTool`
  - `isTool`
  - `ExecuteOptions`
- Run the circular checks listed below and record whether the graph remains at
  `0 new cycles beyond baseline`.
- If the map shows no safe product slice, say so explicitly and choose a
  process/design next step instead of forcing a code edit.

## Discard Criteria

Discard or stop if:

- the slice requires any product edit
- circular imports increase above baseline
- the map suggests touching `config.ts`, `index.ts`, auth, policy, sandbox,
  trust, MCP, browser, IDE/VSCode, or package management
- the next recommendation would retry a blocked seam unchanged

## Required Validation

Run:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md
```

Product build/test validation is skipped for this process-only mapping slice
because no product files are writable.

Before committing, stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md
```

Commit message if completed:

```bash
docs(process): refresh tools hub import map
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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md
```

## What Changed

- Refreshed the runtime hub import map from
  `node scripts/autoresearch/eval/map-tools-hub.js` with current clean baseline:
  - Hub export count remains `49`
  - Direct importing files remains `37`
  - Runtime-owned direct value imports remain highly concentrated:
    - `BaseToolInvocation`: 33 direct value importers (0 type imports reported)
    - `isTool`: 2 direct value importers
  - Remaining runtime-owned export `DeclarativeTool` appears as a direct type
    import in `packages/core/src/tools/modifiable-tool.ts` only in this run; no
    direct value consumers were reported for it.
- Re-ran focused circular checks after map refresh:
  - `npm run autoresearch:eval:circular` reports
    `PASS: no circular imports found.`
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --top 25`
    reports `cycleCount: 0` and `matchingCycles: []` for all targets.
- No product files were edited in this slice; process evidence-only slice
  completed.

## Validation

- `node scripts/autoresearch/eval/map-tools-hub.js`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_TOOLS_HUB_IMPORT_MAP_REFRESH.md`
- validated for current TOOLS_HUB_IMPORT_MAP_REFRESH:
  - focused check: `PASS: no circular imports found.`
  - touched package build: not applicable (no product edits)
  - targeted eslint: not applicable (no product edits)
  - circular advisory metric: `0 new cycles beyond baseline`
  - helper-name zero-match evidence:
    - `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/memoryTool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/modifiable-tool.ts`: `matchingCount: 0`, `matchingCycles: []`

## Workflow Friction

- No friction from the map/circular check path for this evidence-only run.

## Outcome

- Mapping evidence confirms the prior blocked status: direct runtime pressure on
  `BaseToolInvocation` and `isTool` is still high, while circular risk remains
  flat at baseline.
- No safe, low-risk runtime extraction candidate was identified from this pass.
- Next bounded recommendation remains an evidence-directed dependency audit
  rather than an extraction attempt; begin with
  `BaseDeclarativeTool`/`BaseToolInvocation` coupling analysis against
  `tools/memoryTool.ts` and `tools/modifiable-tool.ts` from the refreshed graph.

## Open Issues

None known. Mapping evidence captured and logged in handoff.

## Next Step

Keep this handoff as-is for current run completion and open a fresh active
session with `docs/process/NEXT_SESSION_PROMPT.md continue` to start the next
evidence-based bounded slice candidate, with a preference for explicit
graph-audit work on `BaseDeclarativeTool`/`memoryTool.ts` coupling if not
already queued.
