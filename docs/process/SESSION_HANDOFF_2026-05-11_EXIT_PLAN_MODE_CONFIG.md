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

- Implement the scoped exit-plan-mode config contract slice, then run focused
  validation and closeout.

## Validation

- validated for current exit plan mode config handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main` before this handoff was created.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `28` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target tools/exit-plan-mode.ts --target tools/exit-plan-mode.ts+config/config.ts --target tools/tool-registry.ts+config/config.ts --target config/config.ts+agents/subagent-tool.ts --top 20`
    exited 0 and reported `tools/exit-plan-mode.ts + config/config.ts`
    `matchingCount: 1`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited in this handoff yet.

## Outcome

- decision: Ready to start the `tools/exit-plan-mode.ts` local config contract
  extraction as the next bounded product slice.
- rationale: The selected target is a one-match config edge with a small,
  behavior-preserving contract surface and a known telemetry boundary bridge.

## Open Issues

- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Keep the subagent/browser runtime chain, scheduler runtime chain, MCP manager
  seam, and tool-registry runtime surface for deliberate runtime extraction
  slices.
