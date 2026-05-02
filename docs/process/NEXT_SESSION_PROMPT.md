# Next Session Prompt

Use this file as the compact resume entrypoint for continuing work. If an older
copied prompt or parent-directory note disagrees, follow this file.

## Resume Contract

The user prompt `docs/process/NEXT_SESSION_PROMPT.md continue` is sufficient. On
that prompt, read this file first, inspect the current dirty tree, then follow
`## Next Step`. Open
[CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
or the full handoff only when the next step needs more history.

## Start Here

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md) and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. If editing, run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
   with the intended writable scope before changing files.
3. Continue only the next step below; do not switch product-code seams on top of
   unrelated dirty process work.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md)
- details:
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
- authority: trust this file and the active handoff over copied session prompts
  outside `docs/process/`

## Next Step

- the side-by-side RefactorFlow process-workflow group is checkpointed in commit
  `c57bc2df1`
- the response formatter helper slice is closed after the kept commit:
  [responseFormatter.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/voice/responseFormatter.ts)
  delegates path abbreviation and JSON fenced-code body formatting to
  [responseFormatterFormatting.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/voice/responseFormatterFormatting.ts),
  with
  [responseFormatter.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/voice/responseFormatter.test.ts)
  as the direct focused gate
- run a fresh rerank before selecting the next seam; the previously listed
  `responseFormatter.ts` candidate has now been opened and closed
- avoid the routing model-resolution helper extraction unless the
  `config/config.ts` to routing strategy cycle is addressed first
- do not open `glob.ts`, `sessionSummaryService.ts`, or `retry.ts` while their
  focused tests fail before collection
- continue leaving `.artifacts/autoresearch/**` and `.codex` unstaged unless a
  future task explicitly owns those sidecars

## RefactorFlow Sidecar

- Existing `docs:*` commands remain authoritative in this repo until
  RefactorFlow is promoted.
- `npm run docs:refactorflow-status`, `npm run docs:refactorflow-check`, and
  `npm run docs:refactorflow-compare -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
  are advisory compatibility checks.
- Do not use `workflow/state/generated/NEXT_SESSION_PROMPT.md` as the primary
  resume prompt while the side-by-side integration is still seeded.

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
