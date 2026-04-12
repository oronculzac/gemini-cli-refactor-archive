# Git Preflight

- refreshed at: `2026-04-12T10:26:13.805Z`
- branch: `codex/refactor/main`
- current HEAD: `edb899866ddd0d2af1b2910121030771767bc560`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Working Tree

```text
## codex/refactor/main
 M .artifacts/autoresearch/architecture-score.json
 M .artifacts/autoresearch/circular.json
 M .artifacts/autoresearch/deep-imports.json
 M .artifacts/autoresearch/layer-boundaries.json
M  docs/process/CURRENT_SLICE.md
M  docs/process/GIT_PREFLIGHT.md
M  docs/process/NEXT_SESSION_PROMPT.md
M  docs/process/PLAN_VS_REALITY.md
A  docs/process/SESSION_BOOTSTRAP_PROMPT.md
MM docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md
M  package.json
 M packages/a2a-server/src/http/app.test.ts
 M packages/a2a-server/src/utils/testing_utils.ts
A  scripts/close-slice.js
A  scripts/closeout-assist.js
A  scripts/pre-commit-slice.js
M  scripts/pre-commit.js
M  scripts/update-current-slice.js
?? .codex
```

## Continue Safely

- keep one writable scope at a time
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- when bootstrapping a dirty worktree, run
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
  and let the scope guard fail fast if you are trying to switch packages on top
  of unrelated dirty files
- before choosing a commit split, run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
  to get suggested change groups and non-destructive closeout options
- before committing on a refactor branch, run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
  or let the `pre-commit` hook enforce the same staged-slice checks
  automatically
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
