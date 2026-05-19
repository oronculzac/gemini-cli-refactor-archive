# Session Handoff: CLI Command Config Helper Remaining Audit

## Current Slice

Run a process-only audit of the remaining CLI command config-helper candidates
after the `/init` and `/memory` command slices landed.

## Status

Ready. Process-only audit selected; no product files are writable in this slice.

## Context

The CLI command agent-context audit split command usage into capability buckets.
The current helper lane has landed:

- `getCommandSessionClient(...)` for session/chat command compatibility;
- `getCommandToolRegistry(...)` for the `/tools` registry-only command;
- `getCommandConfig(...)` for `/init` and `/memory`.

Remaining direct `agentContext.config` consumers are mixed. Some may be small
helper migrations, but many touch behavior-sensitive areas such as model
switching, quota refresh, auth, browser launch, GitHub setup, agent registry,
policy, hooks, IDE, extension/skill loading, MCP, custom dialogs, and session
reset side effects. Before picking another product slice, classify the remaining
direct config consumers and choose only one safe follow-up, or park the lane.

This advances the Pi-aligned CLI orchestration boundary while avoiding a
speculative product edit through behavior-sensitive command surfaces.

## Goal

- Map remaining direct uses of `context.services.agentContext?.config`,
  `agentContext?.config`, and `agentContext.config` under
  `packages/cli/src/ui/commands`.
- Classify remaining command consumers by minimum config capability and behavior
  sensitivity:
  - simple config read;
  - config mutation;
  - model/quota/auth/browser;
  - policy/hook/IDE/extension/skill/MCP;
  - agent registry/custom dialog;
  - session-helper commands with mixed config side effects.
- Decide whether one bounded product follow-up can safely use
  `getCommandConfig(...)` without changing behavior.
- If no safe isolated follow-up exists, park the command config-helper lane and
  recommend returning to core graph-pressure work.

## Allowed Product Scope

Read-only product context only:

- `packages/cli/src/ui/commands/*.ts`
- `packages/cli/src/ui/commands/*.tsx`
- `packages/cli/src/ui/commands/*.test.ts`
- `packages/cli/src/ui/commands/*.test.tsx`
- `packages/cli/src/ui/commands/getCommandConfig.ts`
- `packages/cli/src/ui/commands/getCommandSessionClient.ts`
- `packages/cli/src/ui/commands/getCommandToolRegistry.ts`

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_REMAINING_AUDIT.md`

## Explicit Non-Scope

- Do not edit product code in this slice.
- Do not change command behavior, command tests, helper implementations, runtime
  behavior, scheduler behavior, tool execution, subagent behavior, prompt
  behavior, auth, policy, trust, sandbox, MCP, browser, IDE/VSCode, terminal
  behavior, package-public exports, or package-management files.
- Do not broaden into core config implementation or runtime barrels.

## Required Implementation Notes

- Start with static search for direct `agentContext.config` access under
  `packages/cli/src/ui/commands`.
- Compare remaining uses against the previous audit buckets and the helper
  slices already landed.
- Treat commands touching MCP, extension loading, skills, policy, hooks, IDE,
  auth, model switching, quota refresh, browser launch, GitHub setup, session
  reset, or agent registry reload as behavior-sensitive.
- Prefer a product follow-up only if it can be scoped to one command/test pair
  with existing focused coverage and no behavior-sensitive side effects.
- If the safe next step is another product handoff, create and commit that
  separate handoff setup after this audit; do not implement it here.

## Discard Criteria

Discard any product follow-up candidate if it would:

- change command behavior or command test semantics;
- require editing scheduler/runtime implementations, core config, auth, policy,
  trust, sandbox, MCP, IDE, extension/skill loading, model switching, browser,
  terminal, package exports, or package management;
- require changing many unrelated command families in one product slice;
- add dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad runtime barrels;
- increase circular imports beyond baseline.

## Required Validation

- `rg -n "agentContext\\?\\.config|agentContext\\.config|services\\.agentContext\\?\\.config|services\\.agentContext\\.config" packages/cli/src/ui/commands`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandConfig.ts --top 25`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_REMAINING_AUDIT.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_REMAINING_AUDIT.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_REMAINING_AUDIT.md`

If product files are edited despite the process-only plan, stop and report the
scope violation instead of expanding validation.

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus target evidence for
`packages/cli/src/ui/commands/getCommandConfig.ts` with `matchingCycles: []`.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit process-only audit results as
  `docs(process): audit remaining command config helper candidates`.
- If a safe follow-up product slice is identified, create and commit a separate
  handoff setup before implementation.

## What Changed

- Not started.

## Validation

- Not run yet.

## Workflow Friction

- None yet.

## Outcome

- Pending.

## Open Issues

- Remaining direct command config consumers may be behavior-sensitive; audit is
  required before another product helper migration.

## Next Step

- Run `docs/process/NEXT_SESSION_PROMPT.md continue` and complete only this
  process audit.
