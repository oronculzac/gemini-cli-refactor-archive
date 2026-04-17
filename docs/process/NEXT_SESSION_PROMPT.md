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
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
   before editing; if the worktree is dirty, declare the intended writable scope
   and let the guard block package switches on top of unrelated diffs.
3. Continue only the current slice or next step recorded in the active handoff.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)
- authority: trust this file,
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md),
  and the active handoff over any copied session prompt outside `docs/process/`

## Current Slice

- branch: `codex/refactor/main`
- writable scope used in practice: `packages/core/src/tools` with generated
  resume docs refreshed via
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- hypothesis: make the remaining filename-state helper re-exports explicitly
  read as compatibility surface on `memoryTool.ts` and `memory-public.ts`, so
  the memory-helper lane ends with clear in-code guidance instead of more
  blocked graph rewrites

## Next Step

- refresh the generated resume docs with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- if you want to keep this slice, stage and commit
  `packages/core/src/tools/memoryTool.ts` and
  `packages/core/src/tools/memory-public.ts`, then run
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- if you continue the memory lane after this, do not retry another small
  internal helper migration; choose either:
  - a deliberate public-compatibility policy slice around the package barrel, or
  - a different bounded refactor lane outside the memory helper surface entirely
- if the next slice changes deep imports, public exports, layer boundaries, or
  runtime/import-graph shape, run the draft architecture lane again and keep any
  resulting `.artifacts/autoresearch/**` outputs separate from the package seam
- after any future handoff edits, refresh
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
  and the other resume docs with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
