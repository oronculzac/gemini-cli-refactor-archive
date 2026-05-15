# Session Handoff: Modifiable Tool Temp Files

## Current Slice

Extract modifiable-tool temporary file lifecycle helpers from
`packages/core/src/tools/modifiable-tool.ts` into a narrow helper module while
preserving `modifyWithEditor` behavior.

## Status

Active. Product implementation is complete and focused validation passed.

## Context

The editor selection and internal editor consumer split slices are complete.
`packages/core/src/tools/modifiable-tool.ts` is now a good local follow-up seam
because it still mixes public modifiable-tool contracts, editor invocation,
temp-file creation/cleanup, and diff result reconstruction in one file.

This slice should extract only the temp-file lifecycle helpers. It must not
change scheduler behavior, editor selection, editor diff behavior, permissions,
temp-file naming, cleanup behavior, or public modifiable-tool APIs.

## Goal

Move these private helper responsibilities out of `modifiable-tool.ts` into a
new helper module:

- temp diff directory creation
- old/new temp file creation
- temp file result reconstruction after editor modification
- temp file/directory cleanup

Keep `modifyWithEditor(...)`, `isModifiableDeclarativeTool(...)`,
`ModifyContext`, `ModifyResult`, and `ModifyContentOverrides` exported from
`modifiable-tool.ts` exactly as the public surface.

## Allowed Product Scope

Only edit these product/test files if needed:

- `packages/core/src/tools/modifiable-tool.ts`
- `packages/core/src/tools/modifiable-tool-temp-files.ts`
- `packages/core/src/tools/modifiable-tool.test.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md`

## Explicit Non-Scope

Do not edit these files for this slice:

- `packages/core/src/scheduler/tool-modifier.ts`
- `packages/core/src/scheduler/confirmation.ts`
- `packages/core/src/utils/editor.ts`
- `packages/core/src/utils/editor-common.ts`
- `packages/core/src/utils/editor-diff.ts`
- `packages/core/src/utils/editor-selection.ts`
- `packages/core/src/index.ts`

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

- Create `packages/core/src/tools/modifiable-tool-temp-files.ts`.
- Move the current private temp-file helpers from `modifiable-tool.ts` into the
  new module:
  - `createTempFilesForModify`
  - `getUpdatedParams`
  - `deleteTempFiles`
- Keep behavior identical:
  - temp directory prefix remains `gemini-cli-tool-modify-`
  - temp file names remain `gemini-cli-modify-<fileName>-old-<timestamp><ext>`
    and `gemini-cli-modify-<fileName>-new-<timestamp><ext>`
  - directory mode remains `0o700`
  - file mode remains `0o600`
  - missing old/new temp files still resolve to empty string only for `ENOENT`
  - cleanup still logs and suppresses unlink/rmdir errors
  - diff creation still uses basename, `Current`, `Proposed`, and
    `DEFAULT_DIFF_OPTIONS`
- Avoid a runtime import cycle from the helper back into `modifiable-tool.ts`;
  use a local structural type in the helper if needed instead of importing
  `ModifyContext` at runtime.
- Do not export the helper from package barrels unless a test or caller strictly
  requires it.
- Prefer preserving existing test behavior through `modifyWithEditor`; do not
  add new public API just for tests.

## Discard Criteria

Discard or stop if the slice requires any of the following:

- behavior changes outside moving helper ownership
- changes to `modifyWithEditor` signature, return shape, or override semantics
- changes to editor invocation through `openDiff`
- changes to temp permissions, temp naming, missing-file behavior, cleanup
  logging, or diff options
- changes to scheduler, confirmation, editor-selection, editor-common, or
  editor-diff behavior
- new circular imports or matching circular paths involving `modifiable-tool` or
  the new helper
- edits to protected surfaces or non-scoped files

## Required Validation

Run these commands after the extraction:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/modifiable-tool.test.ts --coverage.enabled=false
npm run build --workspace @google/gemini-cli-core
npm --workspace @google/gemini-cli-core exec -- eslint src/tools/modifiable-tool.ts src/tools/modifiable-tool-temp-files.ts src/tools/modifiable-tool.test.ts --max-warnings 0
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/modifiable-tool.ts --target tools/modifiable-tool-temp-files.ts --target utils/editor-diff.ts --target utils/editor-common.ts --top 25
```

The circular evidence must include `0 new cycles beyond baseline` and
helper-target zero-match evidence with `matchingCycles: []`.

If focused validation passes and time permits, run broader confirmation:

```bash
npm --workspace @google/gemini-cli-core exec -- vitest run --coverage.enabled=false
```

If broader validation fails, record exact remaining failures and do not expand
scope unless directly caused by this temp-file extraction.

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
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md
```

Stage only scoped files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md
```

Commit message if validated:

```bash
git commit -m "refactor(core): extract modifiable temp files helper"
```

After commit, verify:

```bash
git status --short --branch
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-15_MODIFIABLE_TOOL_TEMP_FILES.md
npm run docs:rerank-circular -- --top 25
```

## What Changed

- Added `packages/core/src/tools/modifiable-tool-temp-files.ts` as the narrow
  helper module for modifiable-tool temp-file lifecycle work.
- Moved `createTempFilesForModify`, `getUpdatedParams`, and `deleteTempFiles`
  out of `packages/core/src/tools/modifiable-tool.ts`.
- Kept `modifyWithEditor`, public modifiable-tool interfaces, editor invocation,
  temp-file naming, permissions, missing-file handling, cleanup logging, and
  diff creation behavior stable.

## Validation

- validated for current modifiable-tool-temp-files:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/modifiable-tool.test.ts --coverage.enabled=false`
    passed: 1 test file passed, 12 tests passed.
  - `npm run build --workspace @google/gemini-cli-core` passed.
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/modifiable-tool.ts src/tools/modifiable-tool-temp-files.ts src/tools/modifiable-tool.test.ts --max-warnings 0`
    passed with no warnings.
  - `npm run autoresearch:eval:circular` passed: no circular imports found, 0
    new cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target tools/modifiable-tool.ts --target tools/modifiable-tool-temp-files.ts --target utils/editor-diff.ts --target utils/editor-common.ts --top 25`
    passed with `cycleCount: 0`; helper-name circular evidence for
    `tools/modifiable-tool-temp-files.ts`: `matchingCycles: []`; additional
    target evidence for `tools/modifiable-tool.ts`, `utils/editor-diff.ts`, and
    `utils/editor-common.ts`: `matchingCycles: []`.

## Workflow Friction

Normal `git diff --name-only` does not list the untracked helper file until it
is staged; use `git status --short --branch` when confirming the complete dirty
scope before commit.

## Outcome

Focused validation passed. Slice is ready for process closeout guards and
commit.

## Open Issues

None known.

## Next Step

Commit the active slice with
`refactor(core): extract modifiable temp files helper`; then run the post-commit
current-slice check and rerank the next circular-import candidate.
