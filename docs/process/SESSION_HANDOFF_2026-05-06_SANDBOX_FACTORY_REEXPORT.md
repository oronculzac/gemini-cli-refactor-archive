# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `services/sandboxManager.ts → services/sandboxManagerFactory.ts` re-export
  edge while preserving the root package export for `createSandboxManager`
- writable scope:
  - `packages/core/src/services/sandboxManager.ts`
  - `packages/core/src/services/sandboxManagerFactory.ts`
  - `packages/core/src/services/sandboxManager.test.ts`
  - `packages/core/src/services/sandboxManager.integration.test.ts`
  - `packages/core/src/index.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_FACTORY_REEXPORT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused sandbox manager tests fail
  - touched package build fails
  - targeted eslint fails
  - root package export for `createSandboxManager` is removed
  - live madge still shows
    `services/sandboxManager.ts + services/sandboxManagerFactory.ts` in a cycle
  - the slice changes sandbox manager factory logic, platform manager behavior,
    sandbox policy semantics, persistent approvals, command safety, denial
    parsing, shell execution, config initialization, trust, auth, MCP, or agent
    runtime behavior

## Candidate Analysis

Clean tree after `974ef03dd` reports
`75 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

The previous slice removed the direct
`services/sandboxManager.ts ↔ policy/sandboxPolicyManager.ts` 2-node cycle.
Rerank now shows a bounded sandbox edge remains:

- `services/sandboxManager.ts + services/sandboxManagerFactory.ts`: live madge
  target check returned
  `{"target":"services/sandboxManager.ts + services/sandboxManagerFactory.ts","cycleCount":111,"matchingCount":16,...}`.

Cause:

- `services/sandboxManagerFactory.ts` imports shared sandbox types and local
  manager classes from `services/sandboxManager.ts`.
- `services/sandboxManager.ts` re-exports `createSandboxManager` from
  `services/sandboxManagerFactory.ts`.
- That re-export makes the shared sandbox type/implementation module depend on
  the factory, and the factory depends back on the shared module and platform
  managers.

## Fix Plan

1. Remove the bottom re-export
   `export { createSandboxManager } from './sandboxManagerFactory.js';` from
   `packages/core/src/services/sandboxManager.ts`.
2. Preserve the root package API by adding an explicit export from
   `packages/core/src/index.ts`:
   `export { createSandboxManager } from './services/sandboxManagerFactory.js';`
3. Do not edit platform managers or factory implementation unless TypeScript
   proves the re-export adjustment is insufficient.
4. Validate with focused sandbox manager tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `services/sandboxManager.ts + services/sandboxManagerFactory.ts`.

## What Changed

- Reranked from the clean tree after the sandbox policy-manager contract commit.
- Selected the sandbox factory re-export seam as the next bounded slice because
  it is a narrow API-routing issue with measurable cycle participation and less
  risk than the remaining `Config`, `AgentRegistry`, and `AgentLoopContext`
  cycle families.
- Removed the `createSandboxManager` re-export from
  [sandboxManager.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sandboxManager.ts),
  then preserved the package API by exporting it from
  [index.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/index.ts).

## Validation

- validated for current sandbox factory-reexport slice:
  - focused sandbox test command result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/services/sandboxManager.test.ts src/services/sandboxManager.integration.test.ts --coverage.enabled=false`
    passed (`42` passed).
  - touched package build command result:
    `npm run build --workspace @google/gemini-cli-core` passed.
  - targeted eslint command result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/index.ts src/services/sandboxManager.ts src/services/sandboxManagerFactory.ts src/services/sandboxManager.test.ts src/services/sandboxManager.integration.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `71 new circular import cycle(s) detected beyond baseline`
    (known branch-level baseline).
  - helper-name circular evidence skipped: no new source helper file was added
    in this slice.
  - target-cycle circular zero-match evidence: live madge check returned
    `{"target":"services/sandboxManager.ts + services/sandboxManagerFactory.ts","cycleCount":118,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: prepare this as the next bounded product slice.
- rationale: the re-export edge is narrow, behavior-preserving, and avoids the
  large runtime-context design work needed for the remaining top cycle families.

## Open Issues

- Do not remove the root package export for `createSandboxManager`; preserve it
  through `packages/core/src/index.ts`.
- Do not use the remaining `Config`, `AgentRegistry`, or `AgentLoopContext`
  cycles as fallback work inside this slice.

## Next Step

- Start the sandbox factory re-export slice, remove only the `sandboxManager.ts`
  factory re-export, preserve the root export through `index.ts`, validate,
  close, commit, then rerank from the clean tree.
