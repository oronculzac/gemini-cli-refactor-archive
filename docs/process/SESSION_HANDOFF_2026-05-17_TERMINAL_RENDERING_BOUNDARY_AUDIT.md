# Session Handoff: Terminal Rendering Boundary Audit

## Current Slice

Audit the terminal rendering and capability boundary as one grouped process-only
lane across CLI Ink entrypoints, layout/rendering utilities, terminal capability
setup, notifications, and the core terminal utility seam.

## Status

Planned.

## Context

The prior grouped IDE/diff capability audit parked IDE product movement because
the core/client and VSCode companion server contract needs an explicit
architecture lane before safe edits.

The Pi reference highlights terminal rendering and flicker as a separate
CLI/UI/editor boundary: Pi's TUI direction uses explicit rendering ownership,
viewport-aware updates, and synchronized output. Gemini CLI currently keeps
terminal behavior spread across Ink entrypoints, app layouts, flicker telemetry,
terminal capability setup, notification handling, and a small core terminal
utility. This slice should classify those owners before any product change.

This is intentionally grouped so the lane does not continue as isolated tiny
seams.

## Goal

Produce a process-only boundary audit that answers:

- which files own terminal render orchestration, terminal capability setup,
  alternate-buffer/screen-reader behavior, flicker telemetry, notifications, and
  core terminal primitives;
- whether a future `TerminalRenderController` or terminal capability contract is
  viable without changing shipped CLI rendering behavior;
- which validation gates must be green before any follow-up product edit.

## Allowed Product Scope

Read-only audit scope only; do not edit product files in this slice.

- `packages/cli/src/interactiveCli.tsx`
- `packages/cli/src/ui/App.tsx`
- `packages/cli/src/ui/layouts/DefaultAppLayout.tsx`
- `packages/cli/src/ui/layouts/ScreenReaderAppLayout.tsx`
- `packages/cli/src/ui/hooks/useFlickerDetector.ts`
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
- `docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`

## Explicit Non-Scope

- No product edits.
- No replacement of Ink rendering behavior.
- No alternate-buffer, screen-reader, or flicker behavior changes.
- No prompt, MCP, tool registry, scheduler, IDE/VSCode, auth, policy, trust, or
  sandbox edits.
- No package split or new terminal package.

## Required Implementation Notes

- Treat this as a read-only architecture audit.
- Classify owners and coupling points rather than extracting helpers.
- Preserve screen-reader and alternate-buffer behavior as hard compatibility
  constraints in the audit decision.
- If a future product lane looks viable, define it as a grouped contract-first
  slice, not as a tiny helper extraction.
- Record any missing or failing focused terminal tests exactly; do not convert
  failures into product edits in this slice.

## Discard Criteria

Discard any product follow-up recommendation from this slice if it would:

- require changing Ink render behavior before a contract exists;
- weaken screen-reader, alternate-buffer, terminal capability, or notification
  behavior;
- route new dependencies through prompt, MCP, tool registry, scheduler, IDE, or
  core config paths;
- require touching auth, policy, trust, sandbox, or package-management surfaces;
- increase circular imports above the current baseline.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/hooks/useFlickerDetector.test.ts src/ui/layouts/DefaultAppLayout.test.tsx src/ui/utils/terminalCapabilityManager.test.ts src/ui/utils/terminalSetup.test.ts src/utils/terminalNotifications.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`

## Process Closeout

- Fill `## What Changed`, `## Validation`, `## Workflow Friction`, `## Outcome`,
  `## Open Issues`, and `## Next Step`.
- Keep product files unmodified.
- Stage only allowed process files.
- Commit as `docs(process): audit terminal rendering boundary` if accepted.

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

Continue from this handoff and complete the grouped terminal rendering boundary
audit without product edits.
