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

1. Read [AGENTS.md](/home/tehbobas/Documents/dev/Codex/gem-cli/AGENTS.md), this
   file, and
   [GIT_PREFLIGHT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/GIT_PREFLIGHT.md).
2. Run `git status --short --branch`; confirm dirty files match expected
   sidecars before editing.
3. If the next step is ambiguous, open
   [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md);
   open the full handoff only for details not present there.
4. If editing, run
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md --scope <relative-path>`
   with every intended writable path, including the source file, direct test
   file, and any new helper file.
5. Continue only the next step below; do not switch product-code seams on top of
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
- the product validation evidence guard is checkpointed in commit `b5807db05`
- the skill frontmatter parsing helper slice is closed after the kept commit:
  [skillLoader.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/skills/skillLoader.ts)
  delegates frontmatter parsing to
  [skillFrontmatter.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/skills/skillFrontmatter.ts),
  with
  [skillLoader.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/skills/skillLoader.test.ts)
  as the direct focused gate
- the error classes extraction helper slice is closed after the kept commit:
  [errors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errors.ts)
  delegates custom Error definitions to
  [errorClasses.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errorClasses.ts),
  with
  [errors.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errors.test.ts)
  as the direct focused gate
- the error normalization helper slice is closed after the kept commit:
  [errors.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errors.ts)
  delegates normalization and predicates to
  [errorNormalization.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errorNormalization.ts),
  with
  [errors.test.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/utils/errors.test.ts)
  as the direct focused gate
- the latest read-only candidate list now includes several completed slices
  (`stream-json-formatter.ts`, `ideContext.ts`, `skillLoader.ts`, and the
  `errors.ts` helper extractions); run a fresh candidate rerank before opening
  another product-code seam
- do not reopen `packages/core/src/ide/ideContext.ts`; IDE context normalization
  is already checkpointed in commit `b5961cb56`
- avoid the routing model-resolution helper extraction unless the
  `config/config.ts` to routing strategy cycle is addressed first
- do not open `glob.ts`, `sessionSummaryService.ts`, or `retry.ts` while their
  focused tests fail before collection
- continue leaving `.artifacts/autoresearch/**` and `.codex` unstaged unless a
  future task explicitly owns those sidecars

## Slice Lifecycle

1. Start with `docs:start-slice` and exact `--scope` values.
2. Read the target source and direct test; run the focused test once before
   editing when practical.
3. Make the smallest behavior-preserving extraction; keep public APIs stable.
4. Validate with the focused test, touched package build, targeted eslint, and
   circular-import advisory plus a helper-name grep in
   `.artifacts/autoresearch/circular.json`.
5. Update the active handoff and run
   `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`.
6. Run
   `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
   and
   `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`.
7. Stage only the active product files and generated `docs/process/*` files,
   then run
   `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md`
   before committing.

## Guardrails

- Keep `.artifacts/autoresearch/**` and `.codex` unstaged unless the task
  explicitly owns them.
- Do not edit protected surfaces: `program.md`, `results.tsv`, `baseline/**`,
  `harness/**`, `scripts/autoresearch/**`, or `docs/refactor/**`.
- Product/package slice commits fail precommit unless `## Validation` records
  focused test, touched package build, targeted eslint, circular advisory, and
  helper-name grep evidence, or an explicit skipped rationale for any item that
  does not apply.
- Avoid blocked seams named in `## Next Step`; do not use routing
  model-resolution, `glob.ts`, `sessionSummaryService.ts`, or `retry.ts` as
  fallback targets unless their blockers are fixed first.
- Prefer the proven workspace test form:
  `npm --workspace @google/gemini-cli-core exec -- vitest run <test> --coverage.enabled=false`.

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
