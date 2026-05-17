# Session Handoff: Terminal Rendering Contract Design

## Current Slice

Design the grouped terminal rendering/capability contract boundary before any
product extraction across CLI bootstrap, `AppContainer`, terminal capability
setup, keypress/notification consumers, layouts, and core terminal primitives.

## Status

Designed.

## Context

The terminal rendering boundary audit found that a tiny helper extraction is not
safe: terminal behavior is spread across Ink bootstrap, `AppContainer`, layout
selection, flicker telemetry, capability detection/setup, keypress handling,
notifications, and low-level core escape helpers.

The CLI build blocker found during that audit has now been repaired, so this
lane can resume from a green `@google/gemini-cli` build baseline. This slice is
still process-only: its job is to define the contract shape and discard criteria
before any code movement.

## Goal

Produce a contract-first design handoff that answers:

- which responsibilities belong in a future terminal render/controller contract;
- which responsibilities must remain in CLI runtime/bootstrap edges;
- how screen-reader, alternate-buffer, cleanup, terminal capability, keypress,
  notification, and low-level escape behavior stay stable;
- whether a small follow-up product slice is safe, and exactly which files it
  would own.

## Allowed Product Scope

Read-only audit/design scope only; do not edit product files in this slice.

- `packages/cli/src/interactiveCli.tsx`
- `packages/cli/src/ui/AppContainer.tsx`
- `packages/cli/src/ui/App.tsx`
- `packages/cli/src/ui/layouts/DefaultAppLayout.tsx`
- `packages/cli/src/ui/layouts/ScreenReaderAppLayout.tsx`
- `packages/cli/src/ui/hooks/useKeypress.ts`
- `packages/cli/src/ui/hooks/useTerminalSize.ts`
- `packages/cli/src/ui/contexts/TerminalContext.tsx`
- `packages/cli/src/ui/utils/terminalCapabilityManager.ts`
- `packages/cli/src/ui/utils/terminalSetup.ts`
- `packages/cli/src/ui/utils/terminalUtils.ts`
- `packages/cli/src/utils/terminalNotifications.ts`
- `packages/core/src/utils/terminal.ts`

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`

## Explicit Non-Scope

- No product edits.
- No rendering behavior changes.
- No terminal package split.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode, auth, policy, trust, or
  sandbox edits.
- No changes to screen-reader or alternate-buffer behavior.

## Required Implementation Notes

- Treat this as a read-only design slice.
- Define a grouped boundary, not a helper-level seam.
- Preserve screen-reader and alternate-buffer behavior as hard compatibility
  constraints.
- If proposing a product follow-up, include exact writable files, tests, builds,
  eslint, circular checks, and discard criteria.
- If no safe product follow-up exists, park the terminal lane and record why.

## Discard Criteria

Discard any follow-up product recommendation if it would:

- change render timing, alternate-buffer entry/exit, line wrapping, mouse mode,
  or screen-reader layout behavior before tests are identified;
- hide terminal capability state behind a contract that cannot represent current
  keypress/notification consumers;
- move low-level escape helpers into CLI-only code prematurely;
- require touching prompt, MCP, tool runtime, scheduler, IDE, auth, policy,
  trust, sandbox, or package-management surfaces;
- increase circular imports above baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/hooks/useFlickerDetector.test.ts src/ui/layouts/DefaultAppLayout.test.tsx src/ui/utils/terminalCapabilityManager.test.ts src/ui/utils/terminalSetup.test.ts src/utils/terminalNotifications.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Keep product files unmodified.
- Stage only allowed process files.
- Commit as `docs(process): design terminal rendering contract` if accepted.

## What Changed

Completed terminal rendering/capability design without changing product
behavior. The grouped seam is now defined as a `terminal runtime contract`
boundary with three ownership lanes and explicit non-goals.

- Runtime ownership split:
  - **CLI bootstrap/runtime entry seam** (`interactiveCli.tsx`, plus the
    upstream `setupTerminalAndTheme` call site): alternate-buffer decision,
    initial mouse/line-wrapping setup, Ink mode flags, and process-level
    cleanup. This lane owns lifecycle timing.
  - **UI orchestration seam** (`AppContainer.tsx`, `App.tsx`, layouts, hook
    callsites): terminal-size-driven layout behavior, alternate/screen-reader
    presentation selection, keymap wiring, focus/suspend flows, and theme-change
    triggers.
  - **Terminal capability seam** (`terminalCapabilityManager.ts`,
    `TerminalContext.tsx`, `terminalNotifications.ts`, `terminalSetup.ts`,
    `terminalUtils.ts`): startup capability probing, kitty/modifyOtherKeys
    enablement, OSC11 query-response flow, OSC9 support policy, and terminal
    capability/setup prompts.
- Low-level ANSI control side effects remain grouped in
  `packages/core/src/utils/terminal.ts` and only consumed by terminal-facing
  modules; keep this as the edge of the contract, not copied logic.
- Screen-reader hard constraints remain explicit in `App` layout and bootstrap:
  no alternate-buffer enablement when screen reader mode is active, and no
  alternate-screen-dependent geometry assumptions.

Contract proposal for a future follow-up slice:

- Keep bootstrap and render-loop ownership where today, and introduce a new
  terminal-runtime facade that provides a single contract object for:
  - initialize capability probes once (currently spread across setup/theme entry
    points),
  - provide background-query + event subscription,
  - apply/restore terminal modes on enter/suspend/resume/editor reopen.
- Proposed contract owners (non-executed in this slice):
  `packages/cli/src/ui/terminal/` (facade + provider boundary) + existing
  `TerminalContext`/`KeypressContext` consumers.
- Discard this follow-up if the facade must also absorb auth/policy/sandbox/tool
  behavior, alters alternate-buffer timing, or bypasses screen-reader layout
  invariants.

Process decision:

- No product edits were made. Follow-up stays as a scoped proposal only because:
  `interactiveCli.tsx` and `AppContainer.tsx` jointly mutate terminal modes in
  timing-sensitive ways that are currently coupled to render state and
  focus/suspend logic.

## Validation

- validated for current `Terminal Rendering Contract Design`:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/hooks/useFlickerDetector.test.ts src/ui/layouts/DefaultAppLayout.test.tsx src/ui/utils/terminalCapabilityManager.test.ts src/ui/utils/terminalSetup.test.ts src/utils/terminalNotifications.test.ts --coverage.enabled=false`
    - PASS: 5 test files passed; 54 tests passed.
  - `npm run build --workspace @google/gemini-cli`
    - PASS.
  - `npm run build --workspace @google/gemini-cli-core`
    - PASS.
  - Targeted eslint:
    - Not run: no product source or test files were edited in this process-only
      design slice.
  - `npm run autoresearch:eval:circular`
    - PASS: no circular imports found; 0 new cycles beyond baseline.
  - `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
    - PASS: `cycleCount: 0`.
    - `utils/terminal.ts`: `matchingCount: 0`, `matchingCycles: []`.
  - Helper-name circular evidence skipped: no new helper/source file was added.
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`
    - PASS: process docs are synchronized with this handoff.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`
    - PASS: process-workflow group only; no out-of-scope product drift.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_CONTRACT_DESIGN.md`
    - PASS: slice pre-commit check passed using staged files.

## Workflow Friction

- Terminal capability probing and startup theme/bootstrap are distributed across
  `gemini.tsx`/`terminalTheme.ts` and `AppContainer`-consumers, so a facade seam
  lacks a single current call boundary.
- Raw stdin handling (`KeypressContext`) and terminal capability writes
  (`terminalCapabilityManager.enableSupportedModes`) are currently coupled to
  input timing, key priority ordering, and editor/suspend recovery paths.
- Alternate-screen/mouse/wrapping behavior is split between bootstrap
  (`interactiveCli.tsx`) and recovery handlers in `AppContainer`
  (`handleEditorClose`, `useSuspend`), making extraction risky without broader
  behavior capture.
- Duplicate low-level escape sequences across core/cli boundaries must be
  resolved before a clean ownership transfer.

## Outcome

Decision: keep this slice as design-only.

Rationale: the seam boundaries are sufficiently characterized and documented for
a later, behavior-safe extraction, but current coupling patterns around raw
input, mode restoration, and screen-reader rendering timing create too much
behavioral surface area for a low-risk product rewrite in the next step.

## Open Issues

- No safe follow-up product edit was executed in this slice; a future terminal
  rendering contract slice needs an explicit input- and resize-event replay
  harness before moving ownership.
- Decide whether low-level terminal escape primitives should be consolidated
  under core or wrapped as a typed terminal service before introducing
  contract-level extraction.
- Validate whether `TerminalContext` subscriptions can be moved behind a stable
  runtime interface without regressing OSC11-based auto-theme behavior.

## Next Step

- Keep this design slice closed and restart with the next terminal-runtime
  extraction candidate only after an explicit terminal event-behavior fixture is
  added.
- If continuing terminal rendering extraction, preserve current behavior by:
  - keeping screen-reader + alternate-buffer constraints unchanged;
  - keeping startup/suspend/editor mode transitions centralized;
  - keeping keypress ordering/filters exactly as currently wired.
