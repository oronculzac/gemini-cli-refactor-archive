# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_BROWSER_VISUAL_MODEL_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_VISUAL_MODEL_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: replace concrete `Config` type usage in the browser
  manager with a local browser-manager config contract
- writable scope:
  - `packages/core/src/agents/browser/browserManager.ts`
  - `packages/core/src/agents/browser/browserManager.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_MANAGER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused browser manager tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `agents/browser/browserManager.ts` in a cycle
  - the slice changes browser lifecycle, session-mode/profile behavior,
    allowed-domain enforcement, usage-statistics flags, overlay/input-blocker
    behavior, or MCP connection behavior
  - the slice edits `packages/core/src/agents/generalist-agent.ts` or retries
    the discarded config-side lazy import for subagent registration

## Candidate Analysis

Fresh rerank from a clean tree reports `18` live madge cycles.

Selected narrow candidate:

- `agents/browser/browserManager.ts + config/config.ts`: `matchingCount: 1`.
- `agents/browser/browserAgentFactory.ts + agents/browser/browserManager.ts`:
  `matchingCount: 1`.

Rationale:

- `browserManager.ts` imports the full `Config` type but uses only browser agent
  settings, input-disable settings, and usage-statistics settings.
- Replacing that concrete type with a local contract should remove the remaining
  browser-manager edge from the broad browser chain without changing runtime
  behavior.

## Fix Plan

1. Add/export a local `BrowserManagerConfig` contract in `browserManager.ts`.
2. Retype `BrowserManager.getInstanceKey(...)`, `getInstance(...)`, constructor,
   and stored config to that contract.
3. Update `browserManager.test.ts` mock typing to the local contract.
4. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `browserManager.ts`.

## Next Step

- Implement this browser manager config-contract slice, validate, close, commit,
  then rerank the next candidate from a clean tree.

## Validation

- validated for current browser manager config handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/browser/browserManager.test.ts src/agents/browser/browserAgentFactory.test.ts --coverage.enabled=false`
    exited 0 and passed `71 tests`.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/browser/browserManager.ts src/agents/browser/browserManager.test.ts src/agents/browser/browserAgentFactory.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `33 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `agents/browser/browserManager.ts`: live
    madge helper check returned
    `{"target":"agents/browser/browserManager.ts","cycleCount":17,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/browserManager.ts + config/config.ts`: live madge target
    check returned
    `{"target":"agents/browser/browserManager.ts + config/config.ts","cycleCount":17,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/browserAgentFactory.ts + agents/browser/browserManager.ts`:
    live madge target check returned
    `{"target":"agents/browser/browserAgentFactory.ts + agents/browser/browserManager.ts","cycleCount":17,"matchingCycles":[]}`.

## What Changed

- `packages/core/src/agents/browser/browserManager.ts` now exports and uses a
  local `BrowserManagerConfig` contract instead of importing the concrete
  `Config` type.
- `packages/core/src/agents/browser/browserManager.test.ts` now uses the local
  browser-manager contract and a test-only extension for the isolation assertion
  that spies on `getMcpClientManager()`.

## Outcome

- decision: implemented; ready for closeout/commit.
- rationale: the browser manager target now has zero live madge matches and the
  live cycle count dropped from `18` to `17`, while browser lifecycle and MCP
  behavior stayed unchanged.

## Open Issues

- The broad subagent/browser/scheduler chain remains the main circular-debt
  source and needs a deliberate runtime-boundary design before product edits.
- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.
