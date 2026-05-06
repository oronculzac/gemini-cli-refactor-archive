# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_SUMMARIZER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SUMMARIZER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> utils/ignorePatterns.ts` cycle by removing the
  `utils/ignorePatterns.ts` dependency on concrete `Config`
- writable scope:
  - `packages/core/src/utils/ignorePatterns.ts`
  - `packages/core/src/utils/ignorePatterns.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_IGNORE_PATTERNS_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused ignorePatterns tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/ignorePatterns.ts + config/config.ts` in a
    cycle
  - the slice changes ignore pattern values, Gemini memory filename behavior,
    file discovery behavior, runtime-hub exports, auth, policy, trust, sandbox,
    or MCP behavior

## Candidate Analysis

Clean tree after `5c73f059a` reports
`65 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Candidate:

- `config/config.ts + utils/ignorePatterns.ts`: live madge target check returned
  `{"target":"config/config.ts + utils/ignorePatterns.ts","matchingCount":1,"sample":[["config/config.ts","utils/ignorePatterns.ts"]]}`

Cause:

- `utils/ignorePatterns.ts` imports concrete `Config`, but `FileExclusions` only
  calls optional `getCustomExcludes()`.
- Replacing that concrete type with a local structural contract should remove
  the direct config cycle without changing ignore behavior.

## Fix Plan

1. In `packages/core/src/utils/ignorePatterns.ts`, remove the type import from
   `../config/config.js`.
2. Add a file-local structural contract such as:
   `type FileExclusionsConfig = { getCustomExcludes?: () => string[] };`
3. Change the `FileExclusions` constructor to accept that local contract.
4. Update the direct test only if TypeScript requires narrower mock typing.
5. Validate with focused ignorePatterns tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `utils/ignorePatterns.ts + config/config.ts`.

## What Changed

- Reranked from a clean tree after committing the summarizer config contract
  slice.
- Selected the ignorePatterns config seam because it is a single optional method
  type contract and should have no behavior impact.

## Validation

- Pending.

## Outcome

- Pending.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface than this ignorePatterns type-contract slice.

## Next Step

- Start this product slice with the declared scope and replace the concrete
  `Config` type in `utils/ignorePatterns.ts` with a local structural
  `FileExclusionsConfig` contract.
