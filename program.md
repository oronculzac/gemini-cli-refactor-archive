# Refactor Program: Gemini CLI -> Lean Layered Monorepo

## Objective

Refactor the codebase toward clearer boundaries while preserving current
behavior:

- future `packages/protocol` for shared contracts
- future `packages/llm` for model transport and auth providers
- future `packages/agent` for runtime orchestration
- future `packages/tools` for built-in tools
- existing `packages/cli` as the user-facing entrypoint

The current upstream repo does not have those package boundaries yet. Early runs
must work within the existing package layout, especially `packages/core` and
`packages/cli`.

## Hard Rules

1. Do not edit the evaluation harness or baseline artifacts during refactor
   runs.
2. Do not widen the writable scope for the current run.
3. Do not delete security, trust, sandbox, or approval behavior early.
4. Do not collapse auth modes unless a run explicitly allows it.
5. Do not remove workspace or project config loading unless a run explicitly
   allows it.
6. Keep diffs small and reviewable.
7. Prefer extraction and adapters before deletion.
8. A run is only `keep` if all required gates pass.

## Read-Only Paths

These files may be read but not modified during bounded refactor runs:

- `program.md`
- `results.tsv`
- `baseline/**`
- `harness/**`
- `scripts/autoresearch/**`
- `docs/refactor/**`

If a required change would modify one of these paths, the run should be marked
`discard` and replanned.

## Writable Scope Policy

The orchestrator sets one narrow writable scope per run. Early valid scopes
include:

- `packages/core/**`
- `packages/cli/**`
- `packages/sdk/**`
- a new package directory when explicitly created for that run

Allowed boundary edits for a run:

- package-local `package.json`
- package-local `tsconfig.json`
- the smallest necessary import rewires
- root workspace manifest only if `allowRootManifestChanges` is true in
  `harness/run-config.json`

## Required Validation Surface

Run the commands listed in `harness/run-config.json`. The default harness
entrypoints are:

- `npm run autoresearch:smoke:core`
- `npm run autoresearch:smoke:tools`
- `npm run autoresearch:security:policy`
- `npm run autoresearch:security:trust`
- `npm run autoresearch:eval:circular`

Auth matrix checks are optional by default and should only be required when auth
or startup behavior changes.

## Acceptance Policy

A run is `keep` only when:

- required build checks pass
- required targeted tests pass
- required smoke checks pass
- required policy/trust checks pass
- no new circular imports are introduced
- no forbidden files were edited

A run is `discard` when the repo stays evaluable but required gates fail.

A run is `crash` when the repo cannot be evaluated or scope rules are violated.

## Optimization Order

Prefer improvements in this order:

1. clearer dependency direction
2. smaller package surface area
3. fewer cross-package imports
4. less duplicated code
5. smaller startup complexity

Do not trade away correctness or safety to improve these.
