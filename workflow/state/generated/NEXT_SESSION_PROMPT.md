# Next Session Prompt

Use this file as the compact RefactorFlow resume entrypoint. If an
older copied prompt disagrees, follow this file and live git state.

## Start Here

1. Run `git status --short --branch` before editing or committing.
2. Read the workflow state in this order:

- `workflow/manifest.yaml`
- `workflow/state/active-session.yaml`
- `workflow/policy/protected-surfaces.yaml`
- `workflow/policy/validation-matrix.yaml`
- `workflow/policy/risk-map.yaml`
- `workflow/policy/runtime-hubs.yaml`
- `workflow/lanes/core-import-cleanup.yaml`

3. Run `scripts/workflow bootstrap --json`.
4. Continue only the suggested next command below.

## Current State

Current state: `seeded`
Active lane: `core-import-cleanup`
Active slice ID: `not yet recorded`
Active hypothesis: not yet recorded
Hypothesis check: not yet recorded
Hypothesis outcome: not yet recorded
Writable scope: not yet recorded
Suggested next command: `begin-slice`
Reason: No active hypothesis is recorded yet.

## Guardrails

- Keep one writable scope and one primary file group per slice.
- Do not stage `.codex`, workflow lock files, or mixed `.artifacts/autoresearch/**` sidecars.
- Run `scripts/workflow precommit --strict --json` before commit.
- Product/package slices need focused test, touched build, targeted eslint, circular new-cycle metric, and helper-name zero-match evidence or explicit skipped rationale.
