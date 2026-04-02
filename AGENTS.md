# AGENTS.md

## Mission

Bootstrap and refactor this repo in small, reviewable slices while keeping the
shipped Gemini CLI behavior stable.

## Repo-Specific Rules

1. Treat `codex/baseline-upstream` as the frozen upstream baseline and
   `codex/refactor/main` as the integration branch for scaffold and slice work.
2. Keep the autoresearch evaluation surface read-only once it lands:
   - `program.md`
   - `results.tsv`
   - `baseline/**`
   - `harness/**`
   - `scripts/autoresearch/**`
3. Prefer extraction over deletion:
   - keep auth abstraction
   - keep policy, trust, and sandbox behavior
   - keep project config loading
   - extract MCP and other integrations before considering removal
4. Start with the current package layout (`cli`, `core`, `sdk`, `devtools`,
   `a2a-server`) and evolve toward cleaner boundaries incrementally.
5. First structural target is shared contracts in and around `packages/core`; do
   not attempt a repo-wide package split in one slice.
6. Use narrow validation first:
   - touched package build/tests
   - targeted smoke checks
   - targeted policy/trust checks
   - broader root build/test when the slice warrants it

## Default Slice Shape

1. Define one small hypothesis.
2. Limit edits to one writable scope.
3. Run the required validation from `harness/run-config.json`.
4. Record the result in `results.tsv`.
5. Keep only slices that pass the required gates.

## Runtime Hub Rule

When the target seam is a runtime-owned export from
`packages/core/src/tools/tools.ts`, do not start by extracting helpers or
classes speculatively.

Required order:

1. inspect the runtime hub map
2. generate the current import map
3. define discard criteria up front
4. run fast build plus circular checks before broader validation

Discard immediately if:

- circular imports increase above baseline
- the slice forces new dependencies through `config.ts` or `index.ts`
- the slice expands into auth, policy, sandbox, trust, or MCP behavior

## Companion Docs

- `docs/process/SLICE_TEMPLATE.md`
- `docs/process/RUNTIME_SLICE_TEMPLATE.md`
- `docs/process/MERGE_CHECKLIST.md`
- `docs/process/SESSION_HANDOFF_TEMPLATE.md`
- `docs/process/MANUAL_TEST_TEMPLATE.md`
- `docs/refactor/lean-gemini-checklist.md`
- `docs/refactor/runtime-hub-map.md`
