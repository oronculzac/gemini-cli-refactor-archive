# Session Handoff: Terminal Editor Return Lifecycle Helper

## Current Slice

Extract the `ExternalEditorClosed` terminal mode restoration body from
`AppContainer` into the existing CLI-local terminal lifecycle helper while
preserving screen-reader, alternate-buffer, mouse, line-wrapping,
supported-mode, and clear-terminal behavior.

## Status

Completed.

## Context

The terminal cleanup lifecycle helper is now extracted and validated. The next
adjacent terminal-mode seam is editor-return restoration after external editor
close. `AppContainer` currently owns the event subscription timing, while the
handler body restores terminal modes after editor return.

The existing terminal mode lifecycle baseline tests already cover editor-close
behavior across screen-reader and alternate-buffer cases. Use those tests as the
behavior lock before moving code.

## Goal

Move the editor-return restoration sequence into the terminal lifecycle helper
module without changing runtime behavior. `AppContainer` should continue to own
`coreEvents.on(CoreEvent.ExternalEditorClosed, ...)` subscription timing and
pass concrete runtime dependencies into the helper.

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
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`

## Explicit Non-Scope

- No broader terminal controller/facade extraction.
- No changes to `coreEvents` subscription timing.
- No screen-reader or alternate-buffer behavior changes.
- No keypress ordering changes.
- No terminal setup, notification, prompt, MCP, tool registry, scheduler,
  IDE/VSCode protocol, auth, policy, trust, or sandbox edits.
- No package split.

## Required Implementation Notes

- Keep the helper CLI-local under `packages/cli/src/ui/utils`.
- Preserve the current `ExternalEditorClosed` behavior exactly:
  - re-enter alternate screen only when alternate buffer is enabled and screen
    reader mode is disabled;
  - re-enable mouse events and disable line wrapping only in that same path;
  - keep terminal clear behavior unchanged;
  - keep `terminalCapabilityManager.enableSupportedModes()` behavior unchanged.
- Prefer dependency injection into the helper for side effects such as alternate
  screen entry, mouse enablement, line wrapping, terminal clear writes, and
  supported-mode enablement.
- Add focused helper tests for editor-return behavior if the helper is changed.
- If extracting the handler requires changing event subscription timing or
  screen-reader/alternate-buffer behavior, stop and record the blocker.

## Discard Criteria

Discard the product extraction if it would:

- change the baseline editor-return assertions in `AppContainer.test.tsx`;
- alter screen-reader, alternate-buffer, mouse, line-wrapping, clear-terminal,
  or terminal capability behavior;
- move or change the `ExternalEditorClosed` event subscription owner;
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
- `npm run docs:rerank-circular -- --target utils/terminalModeLifecycle.ts --top 25`
- Helper-name circular evidence for `terminalModeLifecycle`: after the current
  circular run,
  `rg "terminalModeLifecycle" .artifacts/autoresearch/circular.json` should
  return no matches, or the handoff must explain why the artifact is
  unavailable.
- If `terminalEventFixture.ts` is modified, include helper-name circular
  evidence for `terminalEventFixture` as well.
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Stage only scoped product/process files.
- Commit as `refactor(cli): extract terminal editor return lifecycle helper` if
  validation passes.

## What Changed

Extracted the editor-return terminal restoration logic into
`runTerminalEditorReturnLifecycle` inside
`packages/cli/src/ui/utils/terminalModeLifecycle.ts` and rewired `AppContainer`
to invoke that helper from the existing `CoreEvent.ExternalEditorClosed`
subscription. The new helper now takes injected callbacks for alternate-screen
entry, mouse re-enable, line wrapping disable, supported-mode enabling, and
terminal refresh, preserving existing behavior and ordering.

Also expanded `terminalModeLifecycle.test.ts` with focused editor-return
coverage for:

- alternate-screen re-entry path
- non-alternate-screen path

## Validation

- validated for current terminal editor return lifecycle helper:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.test.ts --coverage.enabled=false`:
    PASS, 3 files passed and 119 tests passed.
  - `npm run build --workspace @google/gemini-cli`: PASS.
  - `npm --workspace @google/gemini-cli exec -- eslint src/ui/AppContainer.tsx src/ui/AppContainer.test.tsx src/ui/utils/terminalModeLifecycle.ts src/ui/utils/terminalModeLifecycle.test.ts src/test-utils/terminalEventFixture.ts src/test-utils/terminalEventFixture.test.ts --max-warnings 0`:
    PASS.
  - `npm run autoresearch:eval:circular`: PASS, no circular imports found; 0 new
    circular import cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`: PASS,
    cycleCount: 0, target `utils/terminal.ts` matchingCount: 0, matchingCycles:
    [].
  - `npm run docs:rerank-circular -- --target utils/terminalModeLifecycle.ts --top 25`:
    PASS, cycleCount: 0, target `utils/terminalModeLifecycle.ts` matchingCount:
    0, matchingCycles: [].
  - `rg "terminalModeLifecycle" .artifacts/autoresearch/circular.json`: returned
    no matches after the current circular run.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`:
    PASS.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`:
    PASS, sourceMode: clean, no active groups, no product scope drift.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_EDITOR_RETURN_LIFECYCLE_HELPER.md`:
    PASS before the product commit.

## Workflow Friction

None.

## Outcome

Scope stayed within allowed files with no auth/policy/trust/sandbox or event
subscription ownership changes. Behavior-focused tests indicate unchanged
editor-close terminal lifecycle order for both alternate-screen and
non-alternate-screen paths.

## Open Issues

None.

## Next Step

Select and start a follow-up terminal mode lifecycle reassessment slice before
further runtime extraction. The follow-up should be process-only unless it
identifies a grouped, behavior-preserving terminal lifecycle seam with focused
test coverage and circular evidence.
