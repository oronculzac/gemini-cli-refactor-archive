# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_AGENT_LOOP_GEMINI_CLIENT_CONTRACT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_AGENT_LOOP_GEMINI_CLIENT_CONTRACT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: replace concrete `Config` type usage in the browser
  visual-analysis helper with local contracts
- writable scope:
  - `packages/core/src/agents/browser/analyzeScreenshot.ts`
  - `packages/core/src/agents/browser/analyzeScreenshot.test.ts`
  - `packages/core/src/agents/browser/modelAvailability.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_VISUAL_MODEL_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused browser visual-analysis tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `agents/browser/analyzeScreenshot.ts` in a cycle
  - the slice changes browser MCP behavior, screenshot capture behavior, visual
    model selection behavior, or content-generator call shape
  - the slice edits `packages/core/src/agents/generalist-agent.ts` or retries
    the discarded config-side lazy import for subagent registration

## Candidate Analysis

Fresh rerank from a clean tree reports `20` live madge cycles.

Dominant remaining pressure is still the broad subagent/browser/runtime chain:

- `config/config.ts -> agents/subagent-tool.ts`: `16` edge occurrences.
- `agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`: `15`.
- `agents/subagent-tool-wrapper.ts -> agents/browser/browserAgentInvocation.ts`:
  `15`.

This slice intentionally avoids that broad registration/runtime boundary.

Selected narrow candidate:

- `agents/browser/analyzeScreenshot.ts + config/config.ts`: `matchingCount: 3`.

Rationale:

- `analyzeScreenshot.ts` imports the full `Config` type but uses only
  `getContentGenerator()` plus the visual-model browser config surface.
- `modelAvailability.ts` imports the full `Config` type but uses only
  `getBrowserAgentConfig().customConfig.visualModel`.
- Localizing those contracts removes a browser-chain config edge while keeping
  runtime behavior unchanged.

## Fix Plan

1. Add a local/exported visual-model config contract in `modelAvailability.ts`.
2. Retype `getVisualAgentModel(...)` to that local contract.
3. Add a local `AnalyzeScreenshotConfig` contract in `analyzeScreenshot.ts`.
4. Retype the invocation, tool, and factory to the local contract.
5. Update `analyzeScreenshot.test.ts` mock typing to the new local contract.
6. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for the browser visual helper target.

## Next Step

- Implement this browser visual model config-contract slice, validate, close,
  commit, then rerank the next candidate from a clean tree.

## Validation

- validated for current browser visual model config handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/browser/analyzeScreenshot.test.ts src/agents/browser/browserAgentFactory.test.ts --coverage.enabled=false`
    exited 0 and passed `28 tests`.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/browser/analyzeScreenshot.ts src/agents/browser/analyzeScreenshot.test.ts src/agents/browser/modelAvailability.ts src/agents/browser/browserAgentFactory.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `34 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `agents/browser/analyzeScreenshot.ts`:
    live madge helper check returned
    `{"target":"agents/browser/analyzeScreenshot.ts","cycleCount":18,"matchingCycles":[]}`.
  - helper-name circular evidence for `agents/browser/modelAvailability.ts`:
    live madge helper check returned
    `{"target":"agents/browser/modelAvailability.ts","cycleCount":18,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/analyzeScreenshot.ts + config/config.ts`: live madge target
    check returned
    `{"target":"agents/browser/analyzeScreenshot.ts + config/config.ts","cycleCount":18,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/browserAgentFactory.ts + agents/browser/analyzeScreenshot.ts`:
    live madge target check returned
    `{"target":"agents/browser/browserAgentFactory.ts + agents/browser/analyzeScreenshot.ts","cycleCount":18,"matchingCycles":[]}`.

## What Changed

- `packages/core/src/agents/browser/modelAvailability.ts` now exports and uses a
  local `BrowserVisualModelConfig` contract instead of importing the concrete
  `Config` type.
- `packages/core/src/agents/browser/analyzeScreenshot.ts` now uses local
  `AnalyzeScreenshotConfig` and `ScreenshotProvider` contracts instead of
  importing concrete `Config` and `BrowserManager` types.
- `packages/core/src/agents/browser/analyzeScreenshot.test.ts` now types the
  mock config against `AnalyzeScreenshotConfig`.

## Outcome

- decision: implemented; ready for closeout/commit.
- rationale: the browser visual-analysis target now has zero live madge matches
  and the live cycle count dropped from `20` to `18`, while screenshot capture
  and visual model invocation behavior stayed unchanged.

## Open Issues

- The broad subagent/browser/scheduler chain remains the main circular-debt
  source and needs a deliberate runtime-boundary design before product edits.
- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.
