# Session Handoff: Terminal Event Behavior Fixture

## Current Slice

Add a small CLI test-only terminal event behavior fixture that can replay
ordered input, resize, suspend/resume, and cleanup events before any terminal
rendering ownership extraction is attempted.

## Status

Complete.

## Context

The grouped terminal rendering contract design concluded that product extraction
is not safe until terminal input and resize behavior can be replayed explicitly.
Current terminal behavior depends on ordering across bootstrap, `AppContainer`,
keypress handling, terminal-size state, suspend/editor recovery, notifications,
and screen-reader/alternate-buffer constraints.

This slice should add only a fixture/harness and tests. It should not move
runtime ownership or change shipped terminal behavior.

## Goal

Create a reusable CLI test fixture that future terminal-runtime slices can use
to describe and replay ordered terminal events without relying on ad hoc mocks.

The fixture should make it easy for follow-up tests to express:

- keypress/input event ordering;
- resize event snapshots;
- suspend/resume/editor-return transitions;
- cleanup expectations for terminal modes;
- screen-reader and alternate-buffer constraints as explicit scenario metadata.

## Allowed Product Scope

Writable test-only scope:

- `packages/cli/src/test-utils/terminalEventFixture.ts`
- `packages/cli/src/test-utils/terminalEventFixture.test.ts`

Read-only context, if needed:

- `packages/cli/src/ui/contexts/KeypressContext.tsx`
- `packages/cli/src/ui/contexts/TerminalContext.tsx`
- `packages/cli/src/ui/AppContainer.tsx`
- `packages/cli/src/interactiveCli.tsx`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`

## Explicit Non-Scope

- No runtime product behavior changes.
- No edits to `AppContainer`, keypress/runtime contexts, terminal setup, or
  terminal capability owners.
- No extraction of a terminal controller/facade in this slice.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode, auth, policy, trust, or
  sandbox edits.
- No package split.

## Required Implementation Notes

- Keep the fixture test-only under `packages/cli/src/test-utils`.
- Prefer plain data types and deterministic replay helpers over React/runtime
  coupling.
- The fixture should be useful to future tests without importing Ink or mutating
  real process/stdin state.
- Include unit tests for ordering, resize snapshots, suspend/resume markers, and
  cleanup expectation recording.
- If implementing the fixture requires runtime edits, stop and record the
  blocker instead of broadening the slice.

## Discard Criteria

Discard or stop if the fixture would:

- require modifying terminal runtime behavior;
- require importing Ink, raw stdin, process-level terminal mutation, or real
  terminal escape writes;
- require edits outside the writable product scope;
- weaken screen-reader, alternate-buffer, keypress, or cleanup invariants;
- increase circular imports above baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm --workspace @google/gemini-cli exec -- eslint src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- Helper-name circular evidence for `terminalEventFixture`: after the current
  circular run,
  `rg "terminalEventFixture" .artifacts/autoresearch/circular.json` should
  return no matches, or the handoff must explain why the artifact is
  unavailable.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Stage only scoped fixture/process files.
- Commit as `test(cli): add terminal event behavior fixture` if validation
  passes.

## What Changed

Added `packages/cli/src/test-utils/terminalEventFixture.ts` with a typed
`TerminalEventFixture` model and deterministic replay API for ordered terminal
events:

- terminal metadata (`screenReaderMode`, `useAlternateBuffer`, optional
  description),
- input events (including special-key payloads),
- resize snapshots,
- suspend/resume markers,
- cleanup markers,
- replay result summaries (`orderedEventTypes`, `resizeSnapshots`,
  `cleanupMarkers`, `suspendResumeSequence`),
- and a `createTerminalEventFixture` factory.

Added `packages/cli/src/test-utils/terminalEventFixture.test.ts` covering:

- ordered event replay (including mixed event streams),
- stable resize snapshot indexing,
- suspend/resume sequence assertions,
- cleanup marker recording and replay collection.

## Validation

- validated for current `Terminal Event Behavior Fixture`:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
    - PASS: 1 test file passed; 4 tests passed.
  - `npm run build --workspace @google/gemini-cli`
    - PASS.
  - `npm --workspace @google/gemini-cli exec -- eslint src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`
    - PASS.
  - `npm run autoresearch:eval:circular`
    - PASS: no circular imports found; 0 new cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
    - PASS: `cycleCount: 0`.
    - `utils/terminal.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - Helper-name circular evidence for `terminalEventFixture`:
    `rg "terminalEventFixture" .artifacts/autoresearch/circular.json` returned
    no matches.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`
    - PASS.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`
    - PASS.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EVENT_BEHAVIOR_FIXTURE.md`
    - PASS before commit `ba121b9db`.

## Workflow Friction

One lint compatibility quirk while typing replay summary arrays:
`@typescript-eslint/array-type` requires `readonly T[]` for simple types but
`ReadonlyArray<T>` for non-simple unions, which required one follow-up tweak to
`ReplayResult.suspendResumeSequence`.

## Outcome

The test-only terminal event behavior fixture is committed and validated. It
provides deterministic replay primitives for terminal input, resize,
suspend/resume, cleanup markers, and screen-reader/alternate-buffer scenario
metadata without changing runtime terminal behavior.

## Open Issues

None.

## Next Step

Start a follow-up test-only terminal mode lifecycle baseline slice that uses the
fixture to characterize AppContainer/key input/resize behavior before any
runtime extraction.
