# Git Preflight

- refreshed at: `2026-05-02T08:03:35.276Z`
- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-02_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md)

## Working Tree

```text
## codex/refactor/main
 M .artifacts/autoresearch/architecture-score.json
 M .artifacts/autoresearch/circular.json
 M .artifacts/autoresearch/deep-imports.json
 M .artifacts/autoresearch/layer-boundaries.json
 M docs/process/CURRENT_SLICE.md
 M docs/process/GIT_PREFLIGHT.md
 M docs/process/NEXT_SESSION_PROMPT.md
 M docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md
 M packages/core/src/agents/agentLoader.ts
 M packages/core/src/agents/types.ts
 M packages/core/src/billing/billing.ts
 M packages/core/src/code_assist/admin/mcpUtils.ts
 M packages/core/src/code_assist/experiments/experiments.ts
 M packages/core/src/code_assist/experiments/types.ts
 M packages/core/src/code_assist/types.ts
 M packages/core/src/config/config.ts
 M packages/core/src/config/types.ts
 M packages/core/src/core/contentGenerator.ts
 M packages/core/src/index.ts
 M packages/core/src/mcp/google-auth-provider.ts
 M packages/core/src/mcp/oauth-provider.ts
 M packages/core/src/mcp/oauth-utils.ts
 M packages/core/src/mcp/sa-impersonation-provider.ts
 M packages/core/src/output/types.ts
 M packages/core/src/services/sandboxManagerFactory.ts
 M packages/core/src/services/shellExecutionService.ts
 M packages/core/src/telemetry/loggers.test.ts
 M packages/core/src/telemetry/types.ts
 M packages/core/src/tools/mcp-client-manager.ts
 M packages/core/src/tools/mcp-client.ts
?? .codex
?? packages/core/src/billing/types.ts
?? packages/core/src/config/mcpTypes.ts
?? packages/core/src/config/sandboxTypes.ts
?? packages/core/src/core/authType.ts
?? packages/core/src/mcp/oauthTypes.ts
?? packages/core/src/output/outputFormat.ts
```

## Continue Safely

- keep one writable scope at a time
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- when bootstrapping a dirty worktree, run
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md --scope <relative-path>`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-02_PROTOCOL.md`
