# Git Preflight

- refreshed at: `2026-05-02T10:09:59.356Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md)

## Working Tree

```text
## codex/refactor/main
M  .artifacts/autoresearch/architecture-score.json
M  .artifacts/autoresearch/circular.json
M  .artifacts/autoresearch/deep-imports.json
M  .artifacts/autoresearch/layer-boundaries.json
M  docs/process/CURRENT_SLICE.md
M  docs/process/GIT_PREFLIGHT.md
M  docs/process/NEXT_SESSION_PROMPT.md
M  docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md
M  packages/core/src/code_assist/codeAssist.ts
M  packages/core/src/code_assist/oauth2.test.ts
M  packages/core/src/code_assist/oauth2.ts
M  packages/core/src/code_assist/server.ts
M  packages/core/src/config/config.ts
M  packages/core/src/context/toolDistillationService.ts
M  packages/core/src/core/contentGenerator.ts
A  packages/core/src/core/contentGeneratorTypes.ts
M  packages/core/src/core/loggingContentGenerator.ts
M  packages/core/src/index.ts
M  packages/core/src/mcp/oauth-token-storage.test.ts
M  packages/core/src/mcp/oauth-token-storage.ts
A  packages/core/src/mcp/token-storage/constants.ts
M  packages/core/src/mcp/token-storage/index.ts
M  packages/core/src/safety/conseca/policy-enforcer.ts
M  packages/core/src/safety/conseca/policy-generator.ts
M  packages/core/src/scheduler/tool-executor.test.ts
M  packages/core/src/scheduler/tool-executor.ts
M  packages/core/src/telemetry/config.test.ts
M  packages/core/src/telemetry/metrics.ts
M  packages/core/src/telemetry/sdk.test.ts
M  packages/core/src/telemetry/types.ts
M  packages/core/src/tools/web-fetch.ts
M  packages/core/src/utils/errorParsing.ts
M  packages/core/src/utils/tokenCalculation.ts
M  packages/core/src/utils/tool-utils.ts
?? .codex
?? packages/core/.geminiignore
?? packages/core/.gitignore
```

## Continue Safely

- keep one writable scope at a time
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- when bootstrapping a dirty worktree, run
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md --scope <relative-path>`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md`
