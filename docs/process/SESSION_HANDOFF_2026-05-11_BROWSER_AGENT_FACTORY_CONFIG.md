# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_BROWSER_MANAGER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_MANAGER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: replace concrete `Config` type usage in the browser
  agent factory with a local factory config contract
- writable scope:
  - `packages/core/src/agents/browser/browserAgentFactory.ts`
  - `packages/core/src/agents/browser/browserAgentFactory.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_BROWSER_AGENT_FACTORY_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused browser factory tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `agents/browser/browserAgentFactory.ts` in a cycle
  - the slice changes browser MCP setup, tool wrapping, policy registration,
    visual-tool gating, browser definition output, or session cleanup behavior
  - the slice edits `packages/core/src/agents/generalist-agent.ts` or retries
    the discarded config-side lazy import for subagent registration

## Candidate Analysis

Fresh rerank from a clean tree reports `17` live madge cycles.

Selected narrow candidate:

- `agents/browser/browserAgentFactory.ts + config/config.ts`:
  `matchingCount: 1`.

Rationale:

- `browserAgentFactory.ts` imports the full `Config` type but uses a bounded
  browser-agent factory surface: browser settings, policy engine access,
  content-generator auth type, model capability context, and the config
  contracts already extracted for `BrowserManager`, `BrowserAgentDefinition`,
  and `AnalyzeScreenshot`.
- Localizing this contract should clear the remaining browser-factory config
  edge without changing runtime behavior.

## Fix Plan

1. Add/export a local `BrowserAgentFactoryConfig` contract in
   `browserAgentFactory.ts`.
2. Retype `createBrowserAgentDefinition(...)` to that local contract.
3. Import `AuthType` from `contentGeneratorTypes.js`, avoiding the heavier
   `contentGenerator.js` runtime module.
4. Update `browserAgentFactory.test.ts` mock typing to the local contract and a
   test-only extension for policy spy setup.
5. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `browserAgentFactory.ts`.

## Next Step

- Browser agent factory config-contract slice is already committed in
  `1bba3083e`.
- If `git status --short --branch` is clean, do not rerun this slice; rerank the
  next candidate from the clean tree with
  `npm run docs:rerank-circular -- --top 25`.
- Prefer a deliberate design handoff before editing the remaining broad
  subagent/browser/scheduler chain.

## Validation

- validated for current browser agent factory config handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/browser/browserAgentFactory.test.ts --coverage.enabled=false`
    exited 0 and passed `21` tests.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/browser/browserAgentFactory.ts src/agents/browser/browserAgentFactory.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `32 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `agents/browser/browserAgentFactory.ts`:
    live madge helper check returned
    `{"target":"agents/browser/browserAgentFactory.ts","cycleCount":16,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `agents/browser/browserAgentFactory.ts + config/config.ts`: live madge
    target check returned
    `{"target":"agents/browser/browserAgentFactory.ts + config/config.ts","cycleCount":16,"matchingCycles":[]}`.

## What Changed

- Added/exported `BrowserAgentFactoryConfig` in
  `packages/core/src/agents/browser/browserAgentFactory.ts`.
- Retyped `createBrowserAgentDefinition(...)` to use the local browser factory
  config contract instead of concrete `Config`.
- Retargeted `AuthType` import to `core/contentGeneratorTypes.js`.
- Updated `browserAgentFactory.test.ts` mock typing to use
  `BrowserAgentFactoryConfig`.

## Outcome

- decision: implemented and committed in `1bba3083e`.
- rationale: scoped target evidence for
  `agents/browser/browserAgentFactory.ts + config/config.ts` is now zero-match,
  focused tests/build/eslint passed, and runtime behavior was not changed.

## Open Issues

- The broad subagent/browser/scheduler chain remains the main circular-debt
  source and needs a deliberate runtime-boundary design before product edits.
- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.
