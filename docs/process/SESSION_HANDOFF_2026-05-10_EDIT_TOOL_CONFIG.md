# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-07_CONSECA_TELEMETRY_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-07_CONSECA_TELEMETRY_CONFIG.md)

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
  - `docs/process/SESSION_HANDOFF_2026-05-10_EDIT_TOOL_CONFIG.md`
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

Clean rerank after `CONSECA_TELEMETRY_CONFIG` commit reports `59` total cycles
from `npm run docs:rerank-circular -- --top 25`.

Probe results after that rerank:

- `config/config.ts + tools/edit.ts`: `matchingCount: 3`
- `core/geminiChat.ts + telemetry/loggers.ts`: `matchingCount: 2`
- `code_assist/codeAssist.ts + config/config.ts`: `matchingCount: 2`
- `config/config.ts + tools/write-file.ts`: `matchingCount: 1`

Selected target-cycle preview:

- `{ "target":"config/config.ts + tools/edit.ts", "matchingCount":3, "matchingCycles":[["config/config.ts","tools/edit.ts"],["config/config.ts","tools/edit.ts","tools/jit-context.ts"],["config/config.ts","tools/edit.ts","utils/pathCorrector.ts"]] }`

Cause:

- `tools/edit.ts` still imports concrete `Config` directly.
- Two of the three target cycles pass through helper seams that also accept
  concrete `Config`: `tools/jit-context.ts` and `utils/pathCorrector.ts`.
- Existing `tools/tool-config.ts` intentionally excluded LLM-backed edit/write
  tools until a dedicated slice could handle their extra config surface. This is
  that dedicated slice.

## Fix Plan

1. Add a new `packages/core/src/tools/edit-tool-config.ts` leaf contract, or use
   an equally narrow file-local contract if a separate file proves unnecessary.
2. Move `tools/edit.ts` type usage from concrete `Config` to the edit contract
   without changing edit execution, confirmation, IDE diffing, or telemetry
   behavior.
3. Retype `utils/pathCorrector.ts` and `tools/jit-context.ts` to structural
   contracts for their actual method usage.
4. Keep `packages/core/src/tools/write-file.ts` out of scope unless validation
   proves this exact edit seam cannot be closed without it.
5. Do not edit `config/config.ts`.

## Next Step

- Start this product slice with the declared scope.
- Implement only the edit tool contract seam, then validate with focused tests,
  build, eslint, circular advisory, and target zero-match evidence.

## Validation

- validated for current EditToolConfig handoff:
  - process-only rerank handoff; product validation is not applicable yet.
  - rerank command/result: `npm run docs:rerank-circular -- --top 25` returned
    59 live madge cycles.
  - target probe command/result:
    `npm run docs:rerank-circular -- --target config/config.ts+tools/edit.ts --target core/geminiChat.ts+telemetry/loggers.ts --target code_assist/codeAssist.ts+config/config.ts --target config/config.ts+tools/write-file.ts --top 8`
    returned `{"target":"config/config.ts + tools/edit.ts","matchingCount":3}`.
  - helper-name circular evidence skipped: no product files were edited in this
    process-only rerank handoff.

## What Changed

- Created this process-only handoff for the next product slice.
- No product files were edited.

## Outcome

- decision: next product slice should target the edit tool config seam.
- rationale: it is the highest-count candidate outside the repeatedly blocked
  GeneralistAgent/registry path and has clear helper seams for the three listed
  cycles.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep `write-file.ts` as a separate candidate unless the edit seam proves
  inseparable.
