# Next Session Prompt

Use this file as the compact resume entrypoint for continuing work. If an older
copied prompt or parent-directory note disagrees, follow this file.

## Resume Contract

The user prompt `docs/process/NEXT_SESSION_PROMPT.md continue` is sufficient. On
that prompt, read this file first, inspect the current dirty tree, then follow
`## Next Step`. Open
[CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
or the full handoff only when the next step needs more history.

If `git status --short --branch` is clean and `## Next Step` begins with
committing the active slice, treat that commit instruction as already satisfied;
do not rerun `docs:start-slice` or recommit stale files, and continue with the
post-commit clause such as reranking the next candidate.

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
   `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md --scope packages/core/src/tools/memory-invocation.test.ts --scope packages/core/src/tools/memory-invocation.ts --scope packages/core/src/tools/memoryTool.test.ts --scope packages/core/src/tools/memoryTool.ts`
   with every intended writable path, including the source file, direct test
   file, and any new helper file.
5. Continue only the next step below; do not switch product-code seams on top of
   unrelated dirty process work.

## Current Branch State

- branch: `codex/refactor/main`
- active handoff:
  [SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md)
- declared writable scopes:
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
  - `docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
  - `packages/core/src/tools/memory-invocation.test.ts`
  - `packages/core/src/tools/memory-invocation.ts`
  - `packages/core/src/tools/memoryTool.test.ts`
  - `packages/core/src/tools/memoryTool.ts`
- details:
  [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)
- authority: trust this file and the active handoff over copied session prompts
  outside `docs/process/`

## Next Step

- Executor: move `MemoryToolInvocation` into
  `packages/core/src/tools/memory-invocation.ts` with the smallest mechanical
  extraction.
- Keep `MemoryTool` in `memoryTool.ts` as the exported declarative tool and keep
  compatibility re-exports unchanged.
- Preserve existing behavior covered by `memoryTool.test.ts`, especially:
  - allowlist clear/access through `invocation.constructor` in tests
  - confirmation details and ProceedAlways allowlist updates
  - proposed content caching between confirmation and execution
  - fallback recomputation for auto-confirm flows
  - global/project path behavior and descriptions
- Add `memory-invocation.test.ts` only if it can cover invocation behavior more
  directly without widening exports or duplicating `memoryTool.test.ts`;
  otherwise record that existing `memoryTool.test.ts` is the direct behavior
  coverage.
- Suggested validation:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/memoryTool.test.ts --coverage.enabled=false`
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/memoryTool.ts src/tools/memoryTool.test.ts src/tools/memory-invocation.ts --max-warnings 0`
  - if `memory-invocation.test.ts` is added, include it in focused test and
    eslint commands
  - `npm run autoresearch:eval:circular`
  - `npm run docs:rerank-circular -- --target tools/memoryTool.ts --target tools/memory-invocation.ts --top 25`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`

## Open Issues

- none from this handoff setup.

## Slice Lifecycle

1. Start with `docs:start-slice` and exact `--scope` values.
2. Read the target source and direct test; run the focused test once before
   editing when practical.
3. Make the smallest behavior-preserving extraction; keep public APIs stable.
4. Validate after the final edit with the focused test, touched package build,
   targeted eslint, and circular-import advisory with a new-cycle metric plus
   helper-name zero-match evidence. Record the commands in `## Validation` under
   a `- validated for current <slice>:` block. Use exact metric wording such as
   `87 new cycles beyond baseline`, and keep each helper filename and its
   `matchingCycles: []` result in the same bullet or nested continuation block.
   For reranking and target-cycle proof, prefer
   `npm run docs:rerank-circular -- --target <file-or-file+file>`; use
   `.artifacts/autoresearch/circular.json` only if its `generatedAt` and summary
   match the current circular run.
5. Update the active handoff and run
   `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`.
6. Run
   `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
   and
   `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`.
7. Stage only the active product files and generated `docs/process/*` files,
   then run
   `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
   before committing.

## External Agent Acceptance

Before accepting a separate-agent report, compare its claimed scope with the
declared writable scopes above and require exact command/result evidence for
focused tests, targeted eslint, build, circular metrics, and precommit. Use
[EXTERNAL_AGENT_ACCEPTANCE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/EXTERNAL_AGENT_ACCEPTANCE.md)
as the checklist.

## Guardrails

- Keep `.artifacts/autoresearch/**` and `.codex` unstaged unless the task
  explicitly owns them.
- Product/package commits fail precommit if staged product files are outside the
  declared writable scopes recorded in `docs/process/ACTIVE_SLICE_SCOPE.json`.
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
  `npm run docs:refactorflow-compare -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
  are advisory compatibility checks.
- Do not use `workflow/state/generated/NEXT_SESSION_PROMPT.md` as the primary
  resume prompt while the side-by-side integration is still seeded.

## Default Commands

- `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md --scope docs/process/ACTIVE_SLICE_SCOPE.json --scope docs/process/CURRENT_SLICE.md --scope docs/process/GIT_PREFLIGHT.md --scope docs/process/NEXT_SESSION_PROMPT.md --scope docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md --scope packages/core/src/tools/memory-invocation.test.ts --scope packages/core/src/tools/memory-invocation.ts --scope packages/core/src/tools/memoryTool.test.ts --scope packages/core/src/tools/memoryTool.ts`
- `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
- `npm run docs:close-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
- `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
- `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-13_MEMORY_INVOCATION_EXTRACTION.md`
