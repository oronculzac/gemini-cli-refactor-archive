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
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: startup-path memory helper import fix in
  [packages/cli/src/config/config.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/config/config.ts)
  and
  [packages/cli/src/ui/AppContainer.tsx](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/ui/AppContainer.tsx)
- hypothesis: the CLI startup path can stop deep-importing
  `@google/gemini-cli-core/src/tools/memory-file-config.js` and use the public
  `@google/gemini-cli-core` export surface instead, fixing the `dist`
  `ERR_MODULE_NOT_FOUND` regression without widening into broader config or ACP
  contract work

## Next Step

- stop here unless you are ready to open a broader fresh seam; the remaining
  protocol-contract work is still concentrated in `config.ts` and `acpClient.ts`
- if continuing immediately, declare a new narrow scope around either
  [packages/cli/src/config/config.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/config/config.ts)
  for the remaining `ApprovalMode` config contract now that the memory-helper
  startup regression is closed, or
  [packages/cli/src/acp/acpClient.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/acp/acpClient.ts)
  for the larger ACP-owned `Kind` / `ApprovalMode` cluster, but not both at once
- keep `.artifacts/autoresearch/**` as advisory sidecars and do not mix them
  into the package seam commit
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
