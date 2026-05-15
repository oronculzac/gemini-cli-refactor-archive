# Session Handoff: Editor Consumer Import Split

## Current Slice

Migrate internal editor consumers from the compatibility `utils/editor.js`
barrel to the narrower split modules introduced by the prior editor-selection
slice.

## Status

Active, implementation completed and validated.

## Context

The previous slice extracted editor selection ownership into
`packages/core/src/utils/editor-selection.ts` while leaving
`packages/core/src/utils/editor.ts` as a compatibility barrel. The next most
efficient continuation is to migrate internal consumers away from that
compatibility barrel and onto the split modules directly.

Keep this as an import-boundary cleanup. Do not change editor selection, editor
availability, diff display, scheduler behavior, tool modification behavior, or
public exports.

## Goal

Move internal editor consumers from `utils/editor.js` to the narrower split
modules introduced by the prior slice:

- `EditorType` and editor constants should come from `utils/editor-common.js`.
- `resolveEditorAsync` and `NO_EDITOR_AVAILABLE_ERROR` should come from
  `utils/editor-selection.js`.
- `packages/core/src/utils/editor.ts` remains the public/compatibility barrel.

## Allowed Product Scope

Only edit these product/test files if needed for import migration:

- `packages/core/src/scheduler/confirmation.ts`
- `packages/core/src/scheduler/confirmation.test.ts`
- `packages/core/src/scheduler/scheduler.ts`
- `packages/core/src/scheduler/scheduler.test.ts`
- `packages/core/src/scheduler/scheduler_parallel.test.ts`
- `packages/core/src/scheduler/tool-modifier.ts`
- `packages/core/src/agents/agent-scheduler.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/tools/modifiable-tool.test.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`

## Explicit Non-Scope

Do not edit these files for this slice:

- `packages/core/src/index.ts`
- `packages/core/src/utils/editor.ts`
- `packages/core/src/utils/editor.test.ts`
- `packages/core/src/utils/editor-selection.ts`
- `packages/core/src/utils/editor-common.ts`
- `packages/core/src/utils/editor-diff.ts`

Do not edit protected or unrelated surfaces:

- `.codex/**`
- `.artifacts/autoresearch/**`
- `program.md`
- `results.tsv`
- `baseline/**`
- `harness/**`
- `scripts/autoresearch/**`
- auth, policy, sandbox, trust, MCP, browser, or sidecar behavior
- git-root fixture behavior

## Required Implementation Notes

- Replace internal `EditorType` imports from `../utils/editor.js` with
  `../utils/editor-common.js`.
- In `scheduler/confirmation.ts`, import `resolveEditorAsync` and
  `NO_EDITOR_AVAILABLE_ERROR` from `../utils/editor-selection.js`, and import
  `EditorType` from `../utils/editor-common.js`.
- In `tools/modifiable-tool.test.ts`, import `DEFAULT_GUI_EDITOR` from
  `../utils/editor-common.js`.
- Keep all runtime logic unchanged.
- Leave `packages/core/src/index.ts` and
  `packages/core/src/utils/editor.test.ts` on the compatibility barrel so public
  export coverage remains intact.

## Discard Criteria

Discard or stop if the slice requires any of the following:

- behavior changes outside import paths
- changes to editor selection events, abort handling, fallback handling, or
  availability checks
- changes to diff command/open-diff behavior
- changes to public exports from `packages/core/src/index.ts` or
  `packages/core/src/utils/editor.ts`
- new circular imports or matching circular paths involving editor modules
- edits to protected surfaces or non-scoped files

## Required Validation

Run these commands after the import migration:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/scheduler/confirmation.test.ts src/scheduler/scheduler.test.ts src/scheduler/scheduler_parallel.test.ts src/tools/modifiable-tool.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm --workspace @google/gemini-cli-core exec -- eslint src/scheduler/confirmation.ts src/scheduler/confirmation.test.ts src/scheduler/scheduler.ts src/scheduler/scheduler.test.ts src/scheduler/scheduler_parallel.test.ts src/scheduler/tool-modifier.ts src/agents/agent-scheduler.ts src/tools/modifiable-tool.ts src/tools/modifiable-tool.test.ts --max-warnings 0
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target scheduler/confirmation.ts --target scheduler/scheduler.ts --target scheduler/tool-modifier.ts --target agents/agent-scheduler.ts --target tools/modifiable-tool.ts --target utils/editor.ts --target utils/editor-common.ts --target utils/editor-selection.ts --top 25
```

The circular evidence must include `0 new cycles beyond baseline` and
helper-target zero-match evidence with `matchingCycles: []`.

If focused validation passes and time permits, run broader confirmation:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run --coverage.enabled=false
```

If broader validation fails, record exact remaining failures and do not expand
scope unless directly caused by this import migration.

## Process Closeout

After product validation, update this handoff with exact evidence in these
sections:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md
```

Stage only scoped files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md
```

Commit message if validated:

```bash
git commit -m "refactor(core): migrate editor consumers to split modules"
```

After commit, verify:

```bash
git status --short --branch
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md
npm run docs:rerank-circular -- --top 25
```

## What Changed

- Migrated internal editor imports in scheduler and tool-modifier surfaces from
  the compatibility barrel `../utils/editor.js` to split modules:
  - `packages/core/src/scheduler/confirmation.ts`
  - `packages/core/src/scheduler/scheduler.ts`
  - `packages/core/src/scheduler/tool-modifier.ts`
  - `packages/core/src/agents/agent-scheduler.ts`
  - `packages/core/src/tools/modifiable-tool.ts`
- Updated tests to track same split boundaries:
  - `packages/core/src/scheduler/confirmation.test.ts` now mocks
    `../utils/editor-selection.js` and imports `EditorType` from
    `../utils/editor-common.js`.
  - `packages/core/src/scheduler/scheduler.test.ts`
  - `packages/core/src/scheduler/scheduler_parallel.test.ts` switched
    `EditorType` imports to `../utils/editor-common.js`.
  - `packages/core/src/tools/modifiable-tool.test.ts` now imports
    `DEFAULT_GUI_EDITOR` from `../utils/editor-common.js`.

## Validation

- validated for current editor consumer import split:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/scheduler/confirmation.test.ts src/scheduler/scheduler.test.ts src/scheduler/scheduler_parallel.test.ts src/tools/modifiable-tool.test.ts --coverage.enabled=false`
    passed (`68` tests; `4` files).
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/scheduler/confirmation.ts src/scheduler/confirmation.test.ts src/scheduler/scheduler.ts src/scheduler/scheduler.test.ts src/scheduler/scheduler_parallel.test.ts src/scheduler/tool-modifier.ts src/agents/agent-scheduler.ts src/tools/modifiable-tool.ts src/tools/modifiable-tool.test.ts --max-warnings 0`
    passed.
  - `npm run autoresearch:eval:circular` returned
    `PASS: no circular imports found.`
  - helper-name circular evidence:
    `npm run docs:rerank-circular -- --target scheduler/confirmation.ts --target scheduler/scheduler.ts --target scheduler/tool-modifier.ts --target agents/agent-scheduler.ts --target tools/modifiable-tool.ts --target utils/editor.ts --target utils/editor-common.ts --target utils/editor-selection.ts --top 25`
    returned `cycleCount: 0`, `topFiles: []`, `topEdges: []`, and
    `0 new cycles beyond baseline` with:
    - `scheduler/confirmation.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `scheduler/scheduler.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `scheduler/tool-modifier.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `agents/agent-scheduler.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/modifiable-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `utils/editor.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `utils/editor-common.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `utils/editor-selection.ts`: `matchingCount: 0`, `matchingCycles: []`
  - docs closeout prep:
    - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`
      passed.
    - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`
      passed in clean source mode.

## Workflow Friction

- None from handoff setup. Command-line checks completed as planned.

## Outcome

- Completed: internal editor consumer imports now use split modules while
  preserving existing runtime behavior and public compatibility exports.

## Open Issues

None known after pass validation.

## Next Step

- Slice is complete and ready for scoped commit as:
  `refactor(core): migrate editor consumers to split modules`.
- After commit, update this handoff and
  [NEXT_SESSION_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/NEXT_SESSION_PROMPT.md)
  to indicate completion, then run
  `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_EDITOR_CONSUMER_IMPORT_SPLIT.md`.
