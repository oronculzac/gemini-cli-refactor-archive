# Next Session Prompt

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- current HEAD: `b5ec2c7654030927b77d184529c4c66c3ee4ad67`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: narrow `packages/vscode-ide-companion/**`
  public-export swap with one supporting root export in
  [packages/core/src/index.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/index.ts)
- hypothesis: the remaining `vscode-ide-companion` deep imports of
  `@google/gemini-cli-core/src/ide/types.js` and
  `@google/gemini-cli-core/src/ide/detect-ide.js` can be replaced with supported
  root exports from `@google/gemini-cli-core`, with only one tiny
  `packages/core/src/index.ts` re-export needed for `detectIdeFromEnv`, reducing
  cross-package coupling without changing IDE companion behavior

## Next Step

- close out the current seam intentionally in two guarded commits:
  1. the tiny
     [packages/core/src/index.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/index.ts)
     root-export addition
  2. the `packages/vscode-ide-companion/**` import-swap files, with matching
     `docs/process/**` sidecars refreshed as needed between commits
- if the draft architecture sidecars are not wanted in history, leave or discard
  `.artifacts/autoresearch/**` separately from the package/code closeout
- refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the resume docs after future handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
