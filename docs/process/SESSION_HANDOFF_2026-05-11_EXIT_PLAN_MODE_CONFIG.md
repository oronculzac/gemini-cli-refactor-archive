# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_ENTER_PLAN_MODE_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_ENTER_PLAN_MODE_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type import in
  `tools/exit-plan-mode.ts` with a local plan-exit config contract
- writable scope:
  - `packages/core/src/tools/exit-plan-mode.ts`
  - `packages/core/src/tools/exit-plan-mode.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_EXIT_PLAN_MODE_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused exit-plan-mode tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `tools/exit-plan-mode.ts + config/config.ts` in a
    cycle
  - the slice changes confirmation behavior, plan validation, approved-plan path
    handling, approval-mode transition, telemetry emission, tool schema
    resolution, or user-facing return text
  - the slice edits `config/config.ts`, `core/client.ts`, `core/geminiChat.ts`,
    `packages/core/src/agents/generalist-agent.ts`, subagent/browser runtime,
    scheduler runtime, MCP runtime, or telemetry logger implementations

## Candidate Analysis

Clean rerank after the enter-plan-mode config slice reports `28` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

High-count surfaces still present but not selected:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 16`; broad
  subagent/browser runtime chain, reserve for deliberate runtime extraction.
- `config/config.ts + agents/registry.ts` and
  `agents/generalist-agent.ts + config/agent-loop-context.ts`: known
  Generalist/registry loop; do not retry as a narrow type-only or lazy dynamic
  import seam.
- scheduler hook/tool-executor pairs: reserve for a deliberate scheduler-runtime
  slice.
- `config/config.ts + tools/mcp-client-manager.ts`: MCP runtime surface, reserve
  for deliberate MCP extraction.
- `tools/tool-registry.ts + config/config.ts`: `matchingCount: 1`, but the file
  owns discovered-tool execution and registry cloning, so it is less bounded
  than the plan-exit tool.

Selected probe:

- `tools/exit-plan-mode.ts + config/config.ts`: `matchingCount: 1`.

Cause:

- `tools/exit-plan-mode.ts` imports the concrete `Config` type.
- The tool only needs:
  - `storage.getPlansDir()` for path validation, descriptions, and path
    resolution.
  - `setApprovalMode(...)` and `setApprovedPlanPath(...)` after approval.
  - `isInteractive()` to choose the policy-allow fallback mode.
  - the existing runtime config object for `logPlanExecution(...)`.
- A local structural contract should remove the tool-to-config type edge without
  changing Plan Mode exit behavior or touching `config/config.ts`.

## Fix Plan

1. Add local `ExitPlanModeStorage` and `ExitPlanModeConfig` contracts in
   `tools/exit-plan-mode.ts`.
2. Replace concrete `Config` type usage in `ExitPlanModeTool` and
   `ExitPlanModeInvocation` with the local contract.
3. Preserve confirmation behavior, validation, approval-mode transition,
   approved plan path persistence, telemetry event emission, schema resolution,
   and return text.
4. Keep telemetry logger behavior local to the tool boundary. If
   `logPlanExecution(...)` still requires the broad telemetry config type, use a
   narrow local bridge/cast at that callsite instead of editing telemetry logger
   implementations or widening this slice.
5. Update `exit-plan-mode.test.ts` mocks only for the local contract shape.
6. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `tools/exit-plan-mode.ts + config/config.ts`.

## Next Step

- Commit the validated exit-plan-mode config slice, then rerank the remaining
  circular candidates from a clean tree.

## Validation

- validated for current exit plan mode config handoff:
  - command:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/exit-plan-mode.test.ts --coverage.enabled=false`
    exited 0 and passed 23 tests.
  - command: `npm run build --workspace @google/gemini-cli-core` exited 0.
  - command:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/exit-plan-mode.ts src/tools/exit-plan-mode.test.ts --max-warnings 0`
    exited 0.
  - command: `npm run autoresearch:eval:circular` exited non-zero and reported
    `38 new circular import cycle(s) detected beyond baseline` (known repo-wide
    baseline debt).
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `27` live madge cycles.
  - helper-name circular evidence: command:
    `npm run docs:rerank-circular -- --target tools/exit-plan-mode.ts+config/config.ts --target tools/exit-plan-mode.ts --top 20`
    exited 0 and reported `tools/exit-plan-mode.ts + config/config.ts` with
    `matchingCount: 0` and `matchingCycles: []`, plus `tools/exit-plan-mode.ts`
    with `matchingCount: 0` and `matchingCycles: []`.
  - command:
    `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-11_EXIT_PLAN_MODE_CONFIG.md`
    exited 0 and passed using staged files.

## What Changed

- In `packages/core/src/tools/exit-plan-mode.ts`, replaced concrete `Config`
  usage with `ExitPlanModeStorage`/`ExitPlanModeConfig` contracts.
- In `packages/core/src/tools/exit-plan-mode.test.ts`, updated mocks/imports to
  match the local `ExitPlanModeConfig` contract.
- kept behavior unchanged for confirmation flow, validation, approval
  transitions, approved-plan persistence, telemetry event emission, and return
  messaging.

## Outcome

- decision: Completed the `tools/exit-plan-mode.ts` local config contract
  extraction slice with scoped validation pass.
- rationale: The slice successfully removed direct `Config` coupling while
  preserving tool behavior and reaching zero-match circular evidence for
  `tools/exit-plan-mode.ts + config/config.ts`.

## Open Issues

- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, MCP manager
  seam, and tool-registry runtime surface for deliberate runtime extraction
  slices.
