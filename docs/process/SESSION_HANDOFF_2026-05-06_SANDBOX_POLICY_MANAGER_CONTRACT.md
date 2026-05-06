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
  - `packages/core/src/services/sandboxManager.ts`
  - `packages/core/src/services/sandboxManager.test.ts`
  - `packages/core/src/sandbox/linux/LinuxSandboxManager.ts`
  - `packages/core/src/sandbox/linux/LinuxSandboxManager.test.ts`
  - `packages/core/src/sandbox/macos/MacOsSandboxManager.ts`
  - `packages/core/src/sandbox/macos/seatbeltArgsBuilder.ts`
  - `packages/core/src/sandbox/macos/seatbeltArgsBuilder.test.ts`
  - `packages/core/src/sandbox/windows/WindowsSandboxManager.ts`
  - `packages/core/src/sandbox/windows/WindowsSandboxManager.test.ts`
  - `packages/core/src/policy/sandboxPolicyManager.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_POLICY_MANAGER_CONTRACT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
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

Clean tree after `b52311165` reports
`75 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Strict live madge with type imports included reports one direct 2-node cycle:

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

- Reranked the next candidate after the telemetry runtime edge repair.
- Selected a narrow sandbox policy-manager contract slice instead of the larger
  `AgentLoopContext` or `AgentRegistry` cycles because those would require a
  wider runtime-context design pass.

## Validation

- validated for current SandboxPolicyManagerContract rerank:
  - focused test command/result skipped: no product files edited in this rerank
    preparation commit.
  - touched package build command/result skipped: no product files edited in
    this rerank preparation commit.
  - targeted eslint command/result skipped: no product files edited in this
    rerank preparation commit.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `75 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence skipped: no new source helper file was added.
  - target-cycle circular evidence for the chosen candidate: live madge target
    check returned
    `{"target":"services/sandboxManager.ts + policy/sandboxPolicyManager.ts","cycleCount":112,"matchingCount":1,"matchingCycles":[["services/sandboxManager.ts","policy/sandboxPolicyManager.ts"]]}`.

## Outcome

- decision: prepare this as the next bounded product slice.
- rationale: this is a direct 2-node cycle with a small type-contract fix and
  low behavior risk. Larger remaining cycle families around `Config`,
  `AgentRegistry`, and `AgentLoopContext` should wait for a deliberate design
  slice.

## Open Issues

- The remaining `Config` and `AgentLoopContext` cycles are structurally larger.
  Do not use them as opportunistic fallback work for this slice.
- If the focused sandbox type-contract change does not reduce
  `autoresearch:eval:circular`, discard and rerank rather than expanding into
  platform sandbox implementation details.

## Next Step

- Start the sandbox policy-manager contract slice, implement only the narrow
  `policyManager` structural contract in `sandboxManager.ts`, validate, close,
  commit, then rerank from the clean tree.
