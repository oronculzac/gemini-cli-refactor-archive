# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_BROWSER_AGENT_DEFINITION_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_BROWSER_AGENT_DEFINITION_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> tools/ripGrep.ts -> utils/ignorePatterns.ts` cycle by
  importing shared ignore constants from the existing leaf
  `utils/ignoreConstants.ts`
- writable scope:
  - `packages/core/src/tools/ripGrep.ts`
  - `packages/core/src/tools/ripGrep.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_RIPGREP_IGNORE_CONSTANTS.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused ripGrep tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `tools/ripGrep.ts + utils/ignorePatterns.ts` in a
    cycle
  - the slice changes ripgrep acquisition behavior, search output formatting,
    ignore pattern values, runtime-hub exports, auth, policy, trust, sandbox, or
    MCP behavior

## Candidate Analysis

Clean tree after `3f2d9bcbb` reports
`66 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Safer rerank candidate:

- `config/config.ts + tools/ripGrep.ts`: live madge target check returned
  `{"target":"config/config.ts + tools/ripGrep.ts","matchingCount":1,"sample":[["config/config.ts","tools/ripGrep.ts","utils/ignorePatterns.ts"]]}`
- `tools/ripGrep.ts + utils/ignorePatterns.ts`: live madge target check returned
  `{"target":"tools/ripGrep.ts + utils/ignorePatterns.ts","matchingCount":1,"sample":[["config/config.ts","tools/ripGrep.ts","utils/ignorePatterns.ts"]]}`

Cause:

- `tools/ripGrep.ts` imports `COMMON_DIRECTORY_EXCLUDES` from
  `utils/ignorePatterns.ts`.
- `COMMON_DIRECTORY_EXCLUDES` is defined in the existing leaf module
  `utils/ignoreConstants.ts`.
- `utils/ignorePatterns.ts` imports concrete `Config`, so routing a constant
  import through it creates an avoidable product cycle.

## Fix Plan

1. In `packages/core/src/tools/ripGrep.ts`, change the
   `COMMON_DIRECTORY_EXCLUDES` import from `../utils/ignorePatterns.js` to
   `../utils/ignoreConstants.js`.
2. Do not change ignore pattern values or ripgrep acquisition behavior.
3. Update tests only if the direct import affects existing test mocks.
4. Validate with focused ripGrep tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `tools/ripGrep.ts + utils/ignorePatterns.ts`.

## What Changed

- Reranked from a clean tree after committing the browser-agent definition
  config slice.
- Selected the ripGrep ignore-constants retarget because it is a direct import
  cleanup to an existing leaf module and should have no behavior change.

## Validation

- Pending.

## Outcome

- Pending.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface than this import retarget.

## Next Step

- Start this product slice with the declared scope and retarget ripGrep's
  `COMMON_DIRECTORY_EXCLUDES` import to `utils/ignoreConstants.ts`.
