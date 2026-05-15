# Session Handoff: Base Declarative Memory Audit

## Current Slice

Audit `BaseDeclarativeTool` / `BaseToolInvocation` coupling around
`packages/core/src/tools/memoryTool.ts`,
`packages/core/src/tools/modifiable-tool.ts`, and
`packages/core/src/tools/tools.ts` before attempting any runtime-owned export
movement.

## Status

Active. Audit is complete and recorded in required sections.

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

- Re-ran mapping and circular checks for the current baseline:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
  - `npm run autoresearch:eval:circular` → `PASS: no circular imports found.`
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --target tools/tool-registry.ts --top 25`
    - `cycleCount: 0`
    - `target matchingCounts`: all `0`
    - `matchingCycles: []` for all four targets.
- Memory/runtime coupling evidence from the read-only audit:
  - `packages/core/src/tools/memoryTool.ts` contributes to hub pressure with:
    - Value import from `tools.ts`: `BaseDeclarativeTool`
    - Class export: `MemoryTool`
      (`extends BaseDeclarativeTool<SaveMemoryParams, ToolResult>`)
    - Compatibility exports (value-level) from `./memory-public.js`:
      - `getAllGeminiMdFilenames`
      - `getCurrentGeminiMdFilename`
      - `setGeminiMdFilename`
      - `DEFAULT_CONTEXT_FILENAME`
      - `getGlobalMemoryFilePath`
      - `getProjectMemoryFilePath`
    - Runtime helpers imported by `MemoryTool`:
      - `Storage` (for scope resolution/state)
      - `createMemoryModifyContext`
      - `SaveMemoryParams`, `MemoryToolInvocation`, `resolveToolDeclaration`
  - `packages/core/src/tools/modifiable-tool.ts` is effectively type- and
    utility-only:
    - `DeclarativeTool` is imported as a **type** (`type DeclarativeTool`)
    - Public exports are interfaces and `modifyWithEditor`
    - Runtime helper path now isolated to `modifiable-tool-temp-files.ts` and
      `utils/editor-diff.ts`.
  - `packages/core/src/tools/memory-invocation.ts` remains tightly coupled to
    `BaseToolInvocation` via:
    - confirmation behavior override (`getConfirmationDetails`)
    - execution (`execute`) calling `executeMemorySave`.
- `BaseDeclarativeTool` / `BaseToolInvocation` responsibility split observed:
  - `BaseToolInvocation` is a runtime-confirmation + execution-context base:
    - runtime/behavioral: `shouldConfirmExecute`, `getMessageBusDecision`,
      `publishPolicyUpdate`, `getConfirmationDetails`, `execute` (abstract),
      `toJSON`.
    - no clear validation-only seam remains; most methods are runtime or
      execution-path behavior.
  - `BaseDeclarativeTool` has a validation front-end plus invocation wiring:
    - validation-oriented: `getValidationSchema`, `validateToolParams`,
      `validateToolParamValues`.
    - invocation-oriented: abstract `createInvocation`, `build`, and `build` ->
      `createInvocation` path.
    - mixed runtime/behavior: `buildAndExecute`, `validateBuildAndExecute`,
      `getSchema` defaults, `clone`, `toJSON` integration.
- `memoryTool.ts` + `memory-invocation.ts` currently form the key mixed
  memory/runtime seam through:
  - `BaseDeclarativeTool` ownership in `MemoryTool`
  - `BaseToolInvocation` ownership in `MemoryToolInvocation`
  - shared message-bus types and memory content/confirmation/execution helpers.

## Validation

- `node scripts/autoresearch/eval/map-tools-hub.js`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/memoryTool.ts --target tools/modifiable-tool.ts --target tools/tool-registry.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_BASE_DECLARATIVE_MEMORY_AUDIT.md`
- validated for current BASE_DECLARATIVE_MEMORY_AUDIT:
  - focused check: `PASS: no circular imports found.`
  - touched package build: not applicable (no product edits)
  - targeted eslint: not applicable (no product edits)
  - circular advisory metric: `0 new cycles beyond baseline`
  - helper-name zero-match evidence:
    - `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/memoryTool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/modifiable-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/tool-registry.ts`: `matchingCount: 0`, `matchingCycles: []`

## Workflow Friction

No measurable friction from the evidence collection. No product edits were
attempted in this slice.

## Outcome

No immediate low-risk product extraction was identified.

Audit result:

- `BaseToolInvocation` is the stronger runtime owner and has no clean
  validation-only helper seam in `memoryTool.ts` coupling.
- `BaseDeclarativeTool` keeps validation + invocation composition together;
  extracting either side would likely reintroduce mixed-runtime paths via
  `MemoryTool`/`MemoryToolInvocation`.
- `memoryTool.ts` remains a central memory-runtime bridge because it owns both
  schema/validation (`BaseDeclarativeTool` contract) and memory context wiring
  (`createMemoryModifyContext`, storage/path resolution, compatibility exports).
- The least risky next step is a design slice (no product edits yet) to propose
  a broader memory seam reduction outside `tools.ts` (for example a
  memory-contract/runtime split reviewed against circular impact), then start a
  fresh runtime-owned export audit if that path is accepted.

## Open Issues

None known. Audit evidence is now recorded and pending scheduling review.

## Next Step

Use this completed audit handoff as input for the next scheduled slice: select a
design-level follow-up that lowers the memory bridge (`memoryTool.ts` +
`memory-invocation.ts`) without moving runtime-owned exports from `tools.ts`
directly, then reopen `docs/process/NEXT_SESSION_PROMPT.md continue` for that
next slice.
