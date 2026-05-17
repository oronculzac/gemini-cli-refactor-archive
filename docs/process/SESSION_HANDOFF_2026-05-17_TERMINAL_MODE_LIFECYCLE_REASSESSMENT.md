# Session Handoff: Terminal Mode Lifecycle Reassessment

## Current Slice

Run a grouped, process-only reassessment of remaining terminal mode lifecycle
ownership after the cleanup lifecycle helper and editor-return lifecycle helper
landed. Decide whether there is a safe grouped terminal lifecycle product slice
left, or whether the terminal lane should park and return to core graph-pressure
work.

## Status

Ready.

## Context

Recent terminal rendering work created behavior fixtures, baseline lifecycle
tests, and two CLI-local helper extractions:

- `runTerminalCleanupLifecycle(...)` owns terminal cleanup on app shutdown.
- `runTerminalEditorReturnLifecycle(...)` owns terminal restoration after
  `ExternalEditorClosed`.

These were intentionally small slices. The next pass should group the remaining
terminal lifecycle review instead of creating another one-off helper by default.
This advances the Pi-aligned CLI/UI/editor boundary by clarifying which terminal
mode behavior is CLI presentation ownership and which, if any, is still mixed
with runtime orchestration.

## Goal

Classify the remaining terminal mode lifecycle paths and choose the next safe
move:

- identify whether remaining terminal mode responsibilities can be grouped into
  one behavior-preserving product extraction;
- preserve screen-reader behavior, alternate-buffer behavior, mouse events, line
  wrapping, clear-terminal behavior, IDE/editor return behavior, and cleanup
  ordering;
- avoid another narrow helper extraction unless it clearly reduces ownership
  pressure and is covered by existing or new focused tests;
- if no grouped product slice is safe, close this as process-only and park the
  terminal lane.

## Allowed Product Scope

Read-only unless the audit identifies a single grouped, behavior-preserving
terminal lifecycle seam that stays within these paths:

- `packages/cli/src/ui/AppContainer.tsx`
- `packages/cli/src/ui/AppContainer.test.tsx`
- `packages/cli/src/ui/utils/terminalModeLifecycle.ts`
- `packages/cli/src/ui/utils/terminalModeLifecycle.test.ts`
- `packages/cli/src/test-utils/terminalEventFixture.ts`
- `packages/cli/src/test-utils/terminalEventFixture.test.ts`
- `packages/cli/src/interactiveCli.tsx`
- `packages/cli/src/ui/contexts/KeypressContext.tsx`
- `packages/cli/src/ui/contexts/TerminalContext.tsx`
- `packages/core/src/utils/terminal.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_REASSESSMENT.md`

## Explicit Non-Scope

- Do not edit `packages/core/src/utils/terminal.ts` in this slice.
- Do not change terminal escape sequences, screen-reader policy,
  alternate-buffer policy, IDE/editor protocol behavior, or hook/event
  semantics.
- Do not touch auth, policy, sandbox, trust, MCP, browser, package management,
  VSCode companion, or `docs/refactor/**`.
- Do not start a repo-wide UI rendering rewrite or package split.

## Required Implementation Notes

- Start as a process-only audit.
- Inspect the current terminal lifecycle call sites and classify ownership
  before editing product code.
- Prefer a grouped decision over another single-line helper extraction.
- If product edits are proposed, keep them CLI-local and behavior-preserving,
  and record why existing baseline tests cover the change or add focused tests
  within the allowed test files.
- Keep `AppContainer` subscription ownership in `AppContainer` unless a broader
  handoff explicitly approves changing event ownership.

## Discard Criteria

Discard or keep process-only if:

- a candidate product change alters terminal behavior rather than moving
  ownership;
- the change requires editing `packages/core/src/utils/terminal.ts`;
- focused lifecycle tests or the CLI build fail;
- circular checks report any new cycles beyond baseline;
- the slice expands into IDE protocol, MCP, policy, trust, sandbox, browser, or
  package-management behavior.

## Required Validation

For process-only closeout:

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- `npm run docs:rerank-circular -- --target utils/terminalModeLifecycle.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_REASSESSMENT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_REASSESSMENT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_MODE_LIFECYCLE_REASSESSMENT.md`

If product files are edited, also run targeted eslint for every touched CLI file
and add exact helper-name circular evidence for any new helper/source file.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run `docs:current-slice -- --check`, `docs:close-slice -- --json --dirty`, and
  `docs:pre-commit-slice -- --staged` against this handoff.
- Commit process-only audit results as
  `docs(process): reassess terminal mode lifecycle`.
- If a grouped product slice is chosen instead, create a follow-up handoff with
  explicit writable product scope before implementation.

## What Changed

Not started.

## Validation

Not run.

## Workflow Friction

None yet.

## Outcome

Pending.

## Open Issues

- It is not yet known whether remaining terminal lifecycle ownership has a safe
  grouped product seam after the two helper extractions.

## Next Step

Run the process-only reassessment from `docs/process/NEXT_SESSION_PROMPT.md`,
classify the remaining terminal lifecycle paths, and either define one grouped
product follow-up or park the terminal lane with recorded rationale.
