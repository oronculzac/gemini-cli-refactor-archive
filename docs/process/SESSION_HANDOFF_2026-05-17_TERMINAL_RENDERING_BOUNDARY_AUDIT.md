# Session Handoff: Terminal Rendering Boundary Audit

## Current Slice

Audit the terminal rendering and capability boundary as one grouped process-only
lane across CLI Ink entrypoints, layout/rendering utilities, terminal capability
setup, notifications, and the core terminal utility seam.

## Status

Audit complete.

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

Completed a read-only terminal rendering boundary audit across the scoped CLI UI
and terminal files. No product files were edited.

Ownership mapping:

- `interactiveCli.tsx` owns Ink bootstrap lifecycle responsibilities:
  screen-reader-aware alternate buffer selection, mouse enablement policy,
  terminal render hook registration, and initial window-title writes.
- `App.tsx` owns layout routing between screen-reader and default terminal
  rendering paths.
- `DefaultAppLayout.tsx` owns the normal rendering tree and scrollbar-aware
  height handling in alternate-buffer mode plus integration with flicker
  detection.
- `ScreenReaderAppLayout.tsx` owns the screen-reader-focused rendering tree and
  retains flicker detection.
- `useFlickerDetector.ts` owns flicker telemetry policy for root-layout overflow
  (`recordFlickerFrame` + event emission).
- `terminalCapabilityManager.ts` owns startup capability detection/state
  (`kitty` protocol, `modifyOtherKeys`, terminal name/background), plus
  capability-driven enablement logic and `supportsOsc9Notifications`.
- `terminalSetup.ts` owns terminal setup orchestration for VS Code-family
  environments (detection, keybinding configuration, consent, and prompt
  gating).
- `terminalNotifications.ts` owns notification payload shaping and emission
  strategy (`BEL` fallback and `OSC9` path when supported).
- `packages/core/src/utils/terminal.ts` owns low-level terminal escape helpers
  and remains a shared primitive (`enter/exitAlternateScreen`,
  mouse/wrapping/kitty/modify toggles, line-wrap control,
  `shouldEnterAlternateScreen`).

Coupling notes:

- Alternate-buffer and screen-reader behavior are coordinated outside this scope
  in `AppContainer.tsx`, including alternate-screen transitions, mouse mode
  toggles, line-wrap updates, and cleanup hooks.
- Capability signals are reused across multiple runtime touchpoints
  (`terminalSetup`, `terminalNotifications`, `terminalContext`, `keypress`
  handling), which creates shared state dependency rather than a single seam.
- Layout behavior is coupled to terminal dimensions, background-color polling,
  and notifications via `AppContainer` and contexts, so a controller split would
  require a broader grouped extraction, not a small helper move.

## Validation

- validated for current terminal rendering boundary audit:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/hooks/useFlickerDetector.test.ts src/ui/layouts/DefaultAppLayout.test.tsx src/ui/utils/terminalCapabilityManager.test.ts src/ui/utils/terminalSetup.test.ts src/utils/terminalNotifications.test.ts --coverage.enabled=false`
    - PASS: 5 files, 54 tests.
  - `npm run build --workspace @google/gemini-cli`
    - FAIL with pre-existing CLI type/API errors unrelated to this audit:
      command code and tests still expect `AgentLoopGeminiClient` methods such
      as `getChat`, `resetChat`, `tryCompressChat`, `setHistory`, and
      `getChatRecordingService`, plus implicit-any diagnostics in command files.
  - `npm run build --workspace @google/gemini-cli-core`
    - PASS
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`
    - PASS
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`
    - PASS (`sourceMode: "dirty"`, process-workflow group only,
      `activeGroupIds: []`, `productScopeDrift.scopeStateStatus: "not-needed"`)
  - `npm run autoresearch:eval:circular`
    - PASS: `no circular imports found.`
  - `npm run docs:rerank-circular -- --target utils/terminal.ts --top 25`
    - `cycleCount: 0`
    - `matchingCount: 0`
    - `utils/terminal.ts: matchingCycles: []`
    - `0 new cycles beyond baseline`
  - `npx eslint packages/cli/src/interactiveCli.tsx packages/cli/src/ui/App.tsx packages/cli/src/ui/layouts/DefaultAppLayout.tsx packages/cli/src/ui/layouts/ScreenReaderAppLayout.tsx packages/cli/src/ui/hooks/useFlickerDetector.ts packages/cli/src/ui/utils/terminalCapabilityManager.ts packages/cli/src/ui/utils/terminalSetup.ts packages/cli/src/ui/utils/terminalUtils.ts packages/cli/src/utils/terminalNotifications.ts packages/core/src/utils/terminal.ts --max-warnings 0`
    - PASS
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-17_TERMINAL_RENDERING_BOUNDARY_AUDIT.md`
    - PASS

## Workflow Friction

Main friction is coupling depth, not testability:

- Terminal rendering responsibilities are distributed across CLI bootstrap,
  `AppContainer.tsx`, and multiple terminal-context hooks, so no small seam is
  ready for a safe isolated extraction.
- Any contract-based follow-up would need to preserve alternate-buffer,
  screen-reader, and cleanup behavior before extracting a controller boundary.
- CLI product validation remains partially blocked by existing
  `@google/gemini-cli` build failures in unrelated types.

## Outcome

No safe narrow product extraction is identified in this slice. A
`TerminalRenderController` is not yet actionable without first isolating the
full terminal lifecycle currently shared by UI bootstrap and `AppContainer`.

## Open Issues

Open issues before any follow-up product work:

- Existing CLI build failures remain unresolved (`packages/cli` type mismatches
  and API drift).
- `AppContainer.tsx` owns complementary terminal lifecycle responsibilities that
  are outside this audit scope but required for any extraction.
- No follow-up boundary handoff is yet defined for the terminal rendering
  contract.

## Next Step

Do not start product edits in this slice. Open the next follow-up handoff as a
grouped terminal contract-first slice only when a narrow extraction boundary can
be agreed that includes:

- terminal bootstrap/lifecycle owners in `interactiveCli.tsx` +
  `AppContainer.tsx`
- capability setup/negotiation (`terminalCapabilityManager`, `terminalSetup`,
  and related keypress/notification consumers)
- screen-reader layout contract behavior
