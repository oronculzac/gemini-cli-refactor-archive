# Next Session Prompt

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md), [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md), [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md), [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md), [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md), and [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>` before editing; if the worktree is dirty, declare the intended writable scope and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff: [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: core-owned `ApprovalMode` identity seam in
  [packages/core/src/protocol/approval-mode.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/protocol/approval-mode.ts),
  [packages/core/package.json](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/package.json),
  [packages/core/tsconfig.json](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/tsconfig.json),
  and
  [package-lock.json](/home/tehbobas/Documents/dev/Codex/gem-cli/package-lock.json)
- hypothesis: core can re-export `ApprovalMode` from
  `@google/gemini-cli-protocol` and declare the dependency directly, so enum
  identity is shared at the package boundary and the later CLI cast-removal
  slice can stay narrow

## Next Step

- if continuing immediately, remove the now-redundant CLI `ApprovalMode` bridge
  casts in
  [packages/cli/src/config/config.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/config/config.ts)
  and
  [packages/cli/src/acp/acpClient.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/acp/acpClient.ts)
- after that, open the sibling `Kind` seam around
  [packages/core/src/protocol/tool-contracts.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/protocol/tool-contracts.ts)
  and
  [packages/cli/src/acp/acpClient.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/cli/src/acp/acpClient.ts)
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
