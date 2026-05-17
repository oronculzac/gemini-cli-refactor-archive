# Session Handoff: Terminal Cleanup Lifecycle Helper

## Current Slice

Extract the terminal exit-cleanup lifecycle body from `AppContainer` into a
small CLI-local helper while preserving cleanup ordering, screen-reader/
alternate-buffer behavior, and terminal event baseline tests.

## Status

Complete.

## Context

The terminal event fixture and terminal mode lifecycle baseline tests now exist.
They characterize input/resize ordering, editor-close alternate-screen behavior,
suspend/resume markers, and exit cleanup order. The next safe terminal runtime
step is a narrow extraction around the cleanup lifecycle already covered by the
baseline, not a broader controller/facade rewrite.

Current relevant runtime seam in `AppContainer.tsx`:

- registers exit cleanup via `registerCleanup(...)`;
- disables mouse events;
- kills background shell tasks via `ShellExecutionService.kill(pid)`;
- disconnects the IDE client;
- fires session-end hooks.

## Goal

Move the exit cleanup sequence into a testable CLI-local helper without changing
runtime behavior. `AppContainer` should continue to own registration timing and
runtime wiring, while the helper owns the ordered cleanup body.

## Allowed Product Scope

- `packages/cli/src/ui/AppContainer.tsx`
- `packages/cli/src/ui/AppContainer.test.tsx`
- `packages/cli/src/ui/utils/terminalModeLifecycle.ts`
- `packages/cli/src/ui/utils/terminalModeLifecycle.test.ts`
- `packages/cli/src/test-utils/terminalEventFixture.ts`
- `packages/cli/src/test-utils/terminalEventFixture.test.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`

## Explicit Non-Scope

- No broader terminal controller/facade extraction.
- No screen-reader or alternate-buffer behavior changes.
- No keypress ordering changes.
- No terminal capability setup or notification ownership changes.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode protocol, auth, policy,
  trust, or sandbox edits.
- No package split.

## Required Implementation Notes

- Keep the helper CLI-local under `packages/cli/src/ui/utils`.
- Preserve the existing cleanup order validated by `AppContainer.test.tsx`.
- Keep `AppContainer` responsible for `registerCleanup(...)` timing and passing
  concrete runtime dependencies into the helper.
- Prefer dependency injection into the helper for side effects such as mouse
  disable, shell kill, IDE disconnect, and session-end hook invocation.
- Add focused helper tests for ordering and failure propagation if the helper is
  introduced.
- If the extraction requires changing runtime cleanup behavior or adding broad
  dependencies, stop and record the blocker instead of forcing the split.

## Discard Criteria

Discard the product extraction if it would:

- change the cleanup order established by the baseline test;
- swallow errors that previously propagated, or introduce new unhandled errors;
- alter screen-reader, alternate-buffer, editor-close, suspend/resume, or
  keypress behavior;
- require edits outside the allowed product scope;
- introduce dependencies through prompt, MCP, tool runtime, scheduler, auth,
  policy, trust, or sandbox surfaces;
- increase circular imports above baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/AppContainer.tsx src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.ts src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- Helper-name circular evidence for `terminalModeLifecycle`: after the current
  circular run,
  `rg "terminalModeLifecycle" .artifacts/autoresearch/circular.json` should
  return no matches, or the handoff must explain why the artifact is
  unavailable.
- If `terminalEventFixture.ts` is modified, include helper-name circular
  evidence for `terminalEventFixture` as well.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Stage only scoped product/process files.
- Commit as `refactor(cli): extract terminal cleanup lifecycle helper` if
  validation passes.

## What Changed

Introduced a new CLI-local cleanup lifecycle helper and moved AppContainer
cleanup body into it:

- Added `packages/cli/src/ui/utils/terminalModeLifecycle.ts` with
  `runTerminalCleanupLifecycle(...)`, which owns the deterministic exit-cleanup
  sequence:
  1. disable mouse events,
  2. kill all background task pids,
  3. disconnect IDE,
  4. fire session-end hook.
- Injected dependencies into the helper from `AppContainer.tsx` so runtime
  behavior and timing remain in the container, including:
  - background task IDs from `backgroundTasksRef.current.keys()`
  - `disableMouseEvents`
  - `ShellExecutionService.kill`
  - IDE disconnect via `IdeClient.getInstance()`
  - `SessionEndReason.Exit` session-end callback.
- Added `packages/cli/src/ui/utils/terminalModeLifecycle.test.ts` to validate
  helper ordering and rejection behavior.

## Validation

- validated for current `Terminal Cleanup Lifecycle Helper`:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`
    - PASS: 3 test files passed; 117 tests passed.
  - `npm run build --workspace @google/gemini-cli`
    - PASS.
  - `npm --workspace @google/gemini-cli exec -- eslint src/ui/AppContainer.tsx src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.ts src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`
    - PASS.
  - `npm run autoresearch:eval:circular`
    - PASS: no circular imports found; 0 new cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
    - PASS: `cycleCount: 0`.
    - `utils/terminal.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - `npm run docs:rerank-circular -- --target utils/terminalModeLifecycle.ts --top 25`
    - PASS: `cycleCount: 0`.
    - `utils/terminalModeLifecycle.ts`: `matchingCount: 0`,
      `matchingCycles: []`.
  - Helper-name circular evidence for `terminalModeLifecycle`:
    `rg "terminalModeLifecycle" .artifacts/autoresearch/circular.json` returned
    no matches.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`
    - PASS: generated slice docs are up to date.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`
    - PASS: clean tree after commit `58d7f5c29`; no actionable dirty groups.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_CLEANUP_LIFECYCLE_HELPER.md`
    - PASS before commit `58d7f5c29`.

## Workflow Friction

None observed.

## Outcome

Cleanup lifecycle behavior was extracted into a dedicated helper with
behavior-preserving dependency injection and dedicated helper tests. Baseline
ordering assertions in `AppContainer.test.tsx` remain valid and all required
validations pass.

## Open Issues

None.

## Next Step

Start a narrow follow-up terminal editor-return lifecycle helper slice only if
it can preserve the existing ExternalEditorClosed behavior for screen-reader
mode, alternate-buffer mode, mouse events, line wrapping, supported terminal
modes, and terminal clear behavior.
