# Session Handoff: Terminal Rendering Contract Design

## Current Slice

Design the grouped terminal rendering/capability contract boundary before any
product extraction across CLI bootstrap, `AppContainer`, terminal capability
setup, keypress/notification consumers, layouts, and core terminal primitives.

## Status

Planned.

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

Continue from this handoff and complete the grouped terminal rendering contract
design without product edits.
