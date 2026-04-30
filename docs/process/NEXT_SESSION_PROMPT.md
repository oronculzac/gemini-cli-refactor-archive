# Next Session Prompt

Use this file and the active handoff as the source of truth for continuing work.
If an older copied prompt or parent-directory note disagrees, follow this file.

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md),
   [program.md](/home/tehbobas/Documents/dev/Codex/gem-cli/program.md),
   [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md),
   [PLAN_VS_REALITY.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/PLAN_VS_REALITY.md),
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
   and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md)
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice:
  [update-current-slice.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/update-current-slice.js),
  [workflow.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/workflow.js),
  [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md),
  generated resume docs under
  [docs/process](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process), and
  archived handoff history under
  [docs/process/archive](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/archive)
- hypothesis: compact the active process docs by rotating the old accumulated
  handoff into an archive, keeping only the current slice and next step in
  generated bootstrap docs, and preserving required pre-commit handoff sections
  plus closeout active-path inference
- previous kept slice:
  [workflow.js](/home/tehbobas/Documents/dev/Codex/gem-cli/scripts/workflow.js)
  hardened docs workflow command execution against false-positive sandbox
  `EPERM` from Node child-process calls
- previous kept code slice:
  [storage.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/storage.ts)
  split custom plans-dir resolution and containment into
  `resolveCustomPlansDir()`

## Next Step

- after committing this process-doc compaction slice, continue the
  user-requested code slice:
  [models.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/models.ts)
  scoped to `getDisplayString()` legacy display mapping
- focused validation for the next code slice:
  `npm --workspace @google/gemini-cli-core exec -- vitest run src/config/models.test.ts --coverage.enabled=false`
- discard the next code slice if it changes dynamic-config display-name
  precedence, exports the helper, touches model resolution/classifier behavior,
  or widens into auth, policy, sandbox, trust, MCP, or harness files

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
