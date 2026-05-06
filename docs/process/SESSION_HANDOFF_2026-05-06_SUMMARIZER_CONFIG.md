# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_RIPGREP_IGNORE_CONSTANTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_RIPGREP_IGNORE_CONSTANTS.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `config/config.ts -> tools/shell.ts -> utils/summarizer.ts` cycle by removing
  the `utils/summarizer.ts` dependency on concrete `Config`
- writable scope:
  - `packages/core/src/utils/summarizer.ts`
  - `packages/core/src/utils/summarizer.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_SUMMARIZER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused summarizer tests fail
  - touched shell summarization tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `utils/summarizer.ts + config/config.ts` in a cycle
  - the slice changes summarization prompt text, shell execution behavior, model
    config resolution behavior, runtime-hub exports, auth, policy, trust,
    sandbox, or MCP behavior

## Candidate Analysis

Clean tree after `0da86b51c` reports
`66 new circular import cycle(s) detected beyond baseline` from clean-tree
rerank analysis.

The ripGrep target edge is gone:

- `config/config.ts + tools/ripGrep.ts`: live madge target check returned
  `{"target":"config/config.ts + tools/ripGrep.ts","matchingCount":0,"sample":[]}`.
- `tools/ripGrep.ts + utils/ignorePatterns.ts`: live madge target check returned
  `{"target":"tools/ripGrep.ts + utils/ignorePatterns.ts","matchingCount":0,"sample":[]}`.

Next safe candidate:

- `config/config.ts + tools/shell.ts + utils/summarizer.ts`: live madge target
  check returned
  `{"target":"config/config.ts + tools/shell.ts + utils/summarizer.ts","cycleCount":93,"matchingCount":1,"sample":[["config/config.ts","tools/shell.ts","utils/summarizer.ts"]]}`

Cause:

- `tools/shell.ts` imports `summarizeToolOutput` from `utils/summarizer.ts`.
- `utils/summarizer.ts` imports concrete `Config`, but only needs
  `config.modelConfigService.getResolvedConfig(modelConfigKey).generateContentConfig.maxOutputTokens`.
- `Config` imports/registers `ShellTool`, which creates the cycle.

## Fix Plan

1. In `packages/core/src/utils/summarizer.ts`, remove the type import from
   `../config/config.js`.
2. Add a file-local structural contract such as:
   `type SummarizerConfig = { readonly modelConfigService: { getResolvedConfig(modelConfigKey: ModelConfigKey): { generateContentConfig: { maxOutputTokens?: number } } } };`
3. Update the exported `Summarizer` type, `defaultSummarizer`, and
   `summarizeToolOutput()` signatures to use the local contract.
4. Do not change summarization prompt text, model key values, or shell execution
   behavior.
5. Validate with focused summarizer tests, the shell summarization test file,
   package build, targeted eslint, `npm run autoresearch:eval:circular`, and
   live madge zero-match evidence for `utils/summarizer.ts + config/config.ts`.

## What Changed

- Reranked from a clean tree after committing the ripGrep ignore-constants
  import retarget.
- Selected the summarizer config seam because it is a local type-contract
  cleanup with a clear one-method dependency and a direct target cycle.

## Validation

- Pending.

## Outcome

- Pending.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice. A real fix there
  needs a wider prompt ownership plan around `core/prompts.ts`,
  `prompts/promptProvider.ts`, and `config/agent-loop-context.ts`.
- Keep `EditTool` and `WriteFileTool` config seams as later candidates; they
  have more runtime surface than this summarizer type-contract slice.

## Next Step

- Start this product slice with the declared scope and replace the concrete
  `Config` type in `utils/summarizer.ts` with a local structural
  `SummarizerConfig` contract.
