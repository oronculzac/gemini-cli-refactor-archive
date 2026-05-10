# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_EDIT_TOOL_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_EDIT_TOOL_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the `config/config.ts` and `tools/edit.ts`
  cycle family by replacing concrete `Config` type edges in the edit tool seam
  with narrow structural contracts
- writable scope:
  - `packages/core/src/tools/edit.ts`
  - `packages/core/src/tools/edit.test.ts`
  - `packages/core/src/tools/edit-tool-config.ts`
  - `packages/core/src/tools/jit-context.ts`
  - `packages/core/src/tools/jit-context.test.ts`
  - `packages/core/src/utils/pathCorrector.ts`
  - `packages/core/src/utils/pathCorrector.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_EDIT_TOOL_CONFIG_PRODUCT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused edit, JIT context, or path correction tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `config/config.ts + tools/edit.ts` in a cycle
  - the slice changes edit behavior, LLM correction behavior, IDE diffing,
    policy/trust behavior, or `config/config.ts`

## Candidate Analysis

Process-only rerank handoff confirmed `59` total cycles from
`npm run docs:rerank-circular -- --top 25` and this target probe:

- `config/config.ts + tools/edit.ts`: `matchingCount: 3`
- `core/geminiChat.ts + telemetry/loggers.ts`: `matchingCount: 2`
- `code_assist/codeAssist.ts + config/config.ts`: `matchingCount: 2`
- `config/config.ts + tools/write-file.ts`: `matchingCount: 1`

Target-cycle preview:

- `{ "target":"config/config.ts + tools/edit.ts", "matchingCount":3, "matchingCycles":[["config/config.ts","tools/edit.ts"],["config/config.ts","tools/edit.ts","tools/jit-context.ts"],["config/config.ts","tools/edit.ts","utils/pathCorrector.ts"]] }`

Cause:

- `tools/edit.ts` still imports concrete `Config` directly.
- Two helper seams in scope (`tools/jit-context.ts`, `utils/pathCorrector.ts`)
  also import concrete `Config`.

## Next Step

- Commit this product slice, then rerank the next candidate from a clean tree.

## Fix Plan

1. Add or use a focused local contract in
   `packages/core/src/tools/edit-tool-config.ts` to replace concrete `Config`
   references in the edit seam.
2. Retype only `tools/edit.ts`, `tools/jit-context.ts`, and
   `utils/pathCorrector.ts` for their required methods.
3. Keep `packages/core/src/tools/write-file.ts` out of scope unless this seam is
   inseparable.
4. Keep edit execution behavior unchanged.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep `write-file.ts` as a separate candidate unless the edit seam proves
  inseparable.

## What Changed

- Added `packages/core/src/tools/edit-tool-config.ts` with narrow structural
  contracts for edit-JIT-path integration (`EditToolConfig`, `JitContextConfig`,
  `PathCorrectorConfig`, and helper interface types).
- Replaced `Config`-typed seams in:
  - `packages/core/src/tools/edit.ts`
  - `packages/core/src/tools/jit-context.ts`
  - `packages/core/src/utils/pathCorrector.ts`
- Updated typed mock helpers in:
  - `packages/core/src/tools/edit.test.ts`
  - `packages/core/src/tools/jit-context.test.ts`
  - `packages/core/src/utils/pathCorrector.test.ts`
- Kept behavior unchanged in edit execution, JIT context probing, and path
  correction while preserving logging/correction call flow.
- Consolidated legacy telemetry and LLM-fixer casts into local adapter helpers
  in `edit.ts` so the `EditToolConfig` seam stays explicit and reviewable.

## Validation

- validated for current EDIT_TOOL_CONFIG:
  - focused tests:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/edit.test.ts src/tools/jit-context.test.ts src/utils/pathCorrector.test.ts --coverage.enabled=false`
    passed (3 test files, 76 tests)
  - touched package build: `npm run build --workspace @google/gemini-cli-core`
    passed
  - targeted eslint:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/edit.ts src/tools/jit-context.ts src/utils/pathCorrector.ts src/tools/edit.test.ts src/tools/jit-context.test.ts src/utils/pathCorrector.test.ts --max-warnings 0`
    passed
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with 49 new cycles beyond baseline.
  - live madge helper check returned
    `{"target":"config/config.ts + tools/edit.ts","matchingCount":0,"matchingCycles":[]}`.
  - live madge helper check returned
    `{"target":"tools/jit-context.ts","matchingCount":0,"matchingCycles":[]}`.
  - live madge helper check returned
    `{"target":"utils/pathCorrector.ts","matchingCount":0,"matchingCycles":[]}`.
  - live madge helper check returned
    `{"target":"tools/edit-tool-config.ts","matchingCount":0,"matchingCycles":[]}`.

## Friction Points

- The first implementation used repeated inline casts for legacy telemetry and
  LLM-fixer callsites. These were replaced with local adapter helpers before
  validation.
- The edit config contract intentionally avoids importing `BaseLlmClient`
  because that type has config-adjacent graph pressure; the only cast is kept at
  the `FixLLMEditWithInstruction` boundary.

## Outcome

- decision: keep
- rationale: narrow contract seam compiles, tests/lint/build pass, and the
  target seam plus helper files now report zero matching cycles.
