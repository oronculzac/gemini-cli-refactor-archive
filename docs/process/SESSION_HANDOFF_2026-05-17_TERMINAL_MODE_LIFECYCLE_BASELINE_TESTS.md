# Session Handoff: Terminal Mode Lifecycle Baseline Tests

## Current Slice

Add test-only terminal mode lifecycle baseline coverage that uses the new
terminal event fixture to characterize startup, input/resize, suspend/resume,
editor-return, and cleanup ordering before any terminal runtime extraction.

## Status

Planned.

## Context

The terminal event behavior fixture now exists under
`packages/cli/src/test-utils`. The terminal rendering contract design still
blocks runtime extraction until behavior around terminal mode lifecycle and
event ordering is captured. This slice should consume the fixture in tests only
and avoid changing runtime terminal behavior.

## Goal

Use the fixture to establish baseline expectations for terminal mode lifecycle
behavior in the CLI UI layer. The goal is not to extract a controller; it is to
make future controller/facade work safer by documenting the event ordering and
cleanup invariants in tests.

The baseline should cover, as practical within the existing test structure:

- input ordering relative to resize events;
- suspend/resume and editor-return markers;
- cleanup/mode restoration markers;
- screen-reader + alternate-buffer scenario metadata constraints.

## Allowed Product Scope

Writable test-only scope:

- `packages/cli/src/ui/AppContainer.test.tsx`
- `packages/cli/src/test-utils/terminalEventFixture.ts`
- `packages/cli/src/test-utils/terminalEventFixture.test.ts`

Read-only context, if needed:

- `packages/cli/src/ui/AppContainer.tsx`
- `packages/cli/src/ui/contexts/KeypressContext.tsx`
- `packages/cli/src/ui/contexts/TerminalContext.tsx`
- `packages/cli/src/interactiveCli.tsx`
- `packages/core/src/utils/terminal.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_BASELINE_TESTS.md`

## Explicit Non-Scope

- No runtime product behavior changes.
- No edits to `AppContainer.tsx`, terminal contexts, terminal setup, terminal
  capability owners, or core terminal primitives.
- No terminal controller/facade extraction.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode, auth, policy, trust, or
  sandbox edits.
- No package split.

## Required Implementation Notes

- Prefer adding or adapting tests to use `createTerminalEventFixture` rather
  than building new ad hoc terminal-event arrays.
- If the fixture needs a small test-support method, keep it generic and covered
  in `terminalEventFixture.test.ts`.
- Do not import Ink or mutate real process/stdin state from the fixture.
- If meaningful baseline assertions require runtime product edits, stop and
  record the blocker instead of broadening scope.

## Discard Criteria

Discard or stop if the slice would:

- require runtime source edits;
- require modifying actual terminal mode behavior;
- require new dependencies through prompt, MCP, tool runtime, scheduler, IDE,
  auth, policy, trust, or sandbox surfaces;
- make AppContainer tests dependent on real terminal escape writes or raw stdin;
- increase circular imports above baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/AppContainer.test.tsx src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/AppContainer.test.tsx src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- If `terminalEventFixture.ts` is modified, include helper-name circular
  evidence for `terminalEventFixture`: after the current circular run,
  `rg "terminalEventFixture" .artifacts/autoresearch/circular.json` should
  return no matches, or the handoff must explain why the artifact is
  unavailable.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_BASELINE_TESTS.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_BASELINE_TESTS.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_BASELINE_TESTS.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Stage only scoped test/process files.
- Commit as `test(cli): add terminal mode lifecycle baseline` if validation
  passes.

## What Changed

Pending.

## Validation

Pending.

## Workflow Friction

Pending.

## Outcome

Pending.

## Open Issues

Pending.

## Next Step

Continue from this handoff and add test-only terminal mode lifecycle baseline
coverage before any terminal runtime extraction.
