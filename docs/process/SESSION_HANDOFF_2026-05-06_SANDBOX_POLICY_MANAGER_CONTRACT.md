# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_TELEMETRY_RUNTIME_EDGE_REPAIR.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_TELEMETRY_RUNTIME_EDGE_REPAIR.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `services/sandboxManager.ts ↔ policy/sandboxPolicyManager.ts` type cycle by
  narrowing `GlobalSandboxOptions.policyManager` to the method contract consumed
  by sandbox managers
- writable scope:
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
  - `docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`
  - `packages/core/src/services/sandboxManager.ts`
- discard criteria:
  - focused sandbox tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `services/sandboxManager.ts + policy/sandboxPolicyManager.ts` in a cycle
  - the slice changes sandbox policy semantics, persistent approvals, command
    safety, denial parsing, sandbox manager factory behavior, or platform
    sandbox behavior
  - the slice expands into config, shell execution, policy engine, trust, auth,
    MCP, or agent runtime behavior

## Candidate Analysis

Pre-edit check after `b52311165` reports
`75 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Pre-edit live madge with type imports included reported one direct 2-node cycle:

- `{"target":"services/sandboxManager.ts + policy/sandboxPolicyManager.ts","cycleCount":112,"matchingCount":1,"matchingCycles":[["services/sandboxManager.ts","policy/sandboxPolicyManager.ts"]]}`

The service layer imports `SandboxPolicyManager` only as the type of
`GlobalSandboxOptions.policyManager`. Platform managers only call
`policyManager?.getCommandPermissions(commandName)`. The policy manager imports
`sanitizePaths` from `services/sandboxManager.ts`, so the concrete policy type
in the service contract creates an avoidable back edge.

### Fix Plan

1. In `packages/core/src/services/sandboxManager.ts`, replace the concrete
   `SandboxPolicyManager` type import with a local or leaf structural contract
   exposing only:
   - `getModeConfig(mode: 'plan' | 'accepting_edits' | 'default' | string): SandboxModeConfig`
   - `getCommandPermissions(commandName: string): SandboxPermissions`
2. Keep `GlobalSandboxOptions.policyManager` structurally compatible with the
   existing `SandboxPolicyManager` instance created by `Config`.
3. Do not move `sanitizePaths` in this slice unless TypeScript or live madge
   proves the narrow contract is insufficient. If moving it becomes necessary,
   use a zero-runtime leaf and preserve the existing `sandboxManager.ts`
   re-export for compatibility.
4. Run focused sandbox manager and platform manager tests, package build,
   targeted eslint, `npm run autoresearch:eval:circular`, and a live madge
   zero-match check for
   `services/sandboxManager.ts + policy/sandboxPolicyManager.ts`.

## What Changed

- Implemented the narrow type-contract fix in
  [sandboxManager.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/services/sandboxManager.ts)
  by removing the concrete `SandboxPolicyManager` import and adding a local
  `SandboxPolicyManagerContract` with only the methods consumed through
  `GlobalSandboxOptions.policyManager`: `getModeConfig` and
  `getCommandPermissions`.
- Updated `GlobalSandboxOptions.policyManager` to depend on the structural
  contract so policy manager instances remain assignable without importing the
  concrete policy class from `policy/sandboxPolicyManager.ts`.

## Validation

- validated for current sandbox policy-contract slice:
  - focused sandbox test command result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/services/sandboxManager.test.ts src/sandbox/linux/LinuxSandboxManager.test.ts src/sandbox/macos/seatbeltArgsBuilder.test.ts src/sandbox/windows/WindowsSandboxManager.test.ts --coverage.enabled=false`
    passed (`79` passed, `2` skipped).
  - touched package build command result:
    `npm run build --workspace @google/gemini-cli-core` passed.
  - targeted eslint command result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/services/sandboxManager.ts src/services/sandboxManager.test.ts src/sandbox/linux/LinuxSandboxManager.ts src/sandbox/linux/LinuxSandboxManager.test.ts src/sandbox/macos/MacOsSandboxManager.ts src/sandbox/macos/seatbeltArgsBuilder.ts src/sandbox/macos/seatbeltArgsBuilder.test.ts src/sandbox/windows/WindowsSandboxManager.ts src/sandbox/windows/WindowsSandboxManager.test.ts --max-warnings 0`
    passed.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `75 new circular import cycle(s) detected beyond baseline`
    (known branch-level baseline).
  - helper-name circular evidence skipped: no new helper/source file was added
    in this slice.
  - target-cycle circular zero-match evidence: live madge check with
    `skipTypeImports: false` returned
    `{"target":"services/sandboxManager.ts + policy/sandboxPolicyManager.ts","cycleCount":111,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: keep and close this slice after commit.
- rationale: this is a narrow type-contract seam, behavior preserving, and it
  removes the direct back-edge target from live target-cycle evidence.

## Open Issues

- The remaining `Config` and `AgentLoopContext` cycles are structurally larger.
  Do not use them as opportunistic fallback work for this slice.
- If the focused sandbox type-contract change does not reduce
  `autoresearch:eval:circular`, discard and rerank rather than expanding into
  platform sandbox implementation details.

## Next Step

- stage and commit the narrow change
  (`packages/core/src/services/sandboxManager.ts`) after running
  `npm run docs:pre-commit-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`,
  then rerank from the clean tree using
  `docs/process/SESSION_BOOTSTRAP_PROMPT.md`.
