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
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md --scope <relative-path>`
   with every intended writable path, including the source file, direct test
   file, and any new helper file.
5. Continue only the next step below; do not switch product-code seams on top of
   unrelated dirty process work.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md)
- details:
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
- authority: trust this file and the active handoff over copied session prompts
  outside `docs/process/`

## Next Step

- after this process-hardening slice is committed, resume circular dependency
  reduction from
  [SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-02_CIRCULAR_A2A_CORE.md):
  target `config/config.ts` by moving `createToolRegistry` logic to a factory to
  break dependencies on all tools
- keep avoiding routing model-resolution, `glob.ts`, `sessionSummaryService.ts`,
  and `retry.ts` unless their blockers are fixed

## Slice Lifecycle

1. Start with `docs:start-slice` and exact `--scope` values.
2. Read the target source and direct test; run the focused test once before
   editing when practical.
3. Make the smallest behavior-preserving extraction; keep public APIs stable.
4. Validate after the final edit with the focused test, touched package build,
   targeted eslint, and circular-import advisory with a new-cycle metric plus
   helper-name zero-match evidence. Record the commands in `## Validation` under
   a `- validated for current <slice>:` block. Prefer a grep against
   `.artifacts/autoresearch/circular.json` when it reflects the current run;
   otherwise record a live madge helper check with `matchingCycles: []`.
5. Update the active handoff and run
   `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`.
6. Run
   `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
   and
   `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`.
7. Stage only the active product files and generated `docs/process/*` files,
   then run
   `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
   before committing.

## Guardrails

- Keep `.artifacts/autoresearch/**` and `.codex` unstaged unless the task
  explicitly owns them.
- Do not edit protected surfaces: `program.md`, `results.tsv`, `baseline/**`,
  `harness/**`, `scripts/autoresearch/**`, or `docs/refactor/**`.
- Product/package slice commits fail precommit unless `## Validation` has a
  `- validated for current <slice>:` block that records concrete focused test,
  touched package build, targeted eslint, circular advisory with a new-cycle
  metric, and helper-name zero-match evidence, or an explicit skipped rationale
  for any item that does not apply.
- Avoid blocked seams named in `## Next Step`; do not use routing
  model-resolution, `glob.ts`, `sessionSummaryService.ts`, or `retry.ts` as
  fallback targets unless their blockers are fixed first.
- Prefer the proven workspace test form:
  `npm --workspace @google/gemini-cli-core exec -- vitest run <test> --coverage.enabled=false`.

## RefactorFlow Sidecar

- Existing `docs:*` commands remain authoritative in this repo until
  RefactorFlow is promoted.
- `npm run docs:refactorflow-status`, `npm run docs:refactorflow-check`, and
  `npm run docs:refactorflow-compare -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
  are advisory compatibility checks.
- Do not use `workflow/state/generated/NEXT_SESSION_PROMPT.md` as the primary
  resume prompt while the side-by-side integration is still seeded.

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md --scope <relative-path>`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-03_WORKFLOW_HARDENING.md`
