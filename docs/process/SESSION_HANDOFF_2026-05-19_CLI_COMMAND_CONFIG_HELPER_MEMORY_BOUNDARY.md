# Session Handoff: CLI Command Config Helper Memory Boundary

## Current Slice

Migrate the `/memory` command to the existing command-config helper after the
`/init` config helper extraction landed.

## Status

Ready. Product slice selected; implementation has not started.

## Context

The CLI command agent-context audit classified command consumers by capability.
The command helper lane now has:

- `getCommandSessionClient(...)` for session/chat command compatibility;
- `getCommandToolRegistry(...)` for the `/tools` registry-only command;
- `getCommandConfig(...)` introduced by the `/init` slice.

The next safe config-helper consumer is `/memory`: it has one production command
file, one focused test file, and currently reads
`context.services.agentContext?.config` in the `show`, `reload`, and `list`
subcommands. The `add` subcommand does not use config and should remain
unchanged.

This advances the Pi-aligned CLI orchestration boundary by moving another
command off direct `agentContext.config` access while keeping core memory
behavior, JIT context behavior, prompt behavior, runtime classes, MCP, policy,
trust, sandbox, auth, IDE, and package exports untouched.

## Goal

- Update only `memoryCommand.ts` to use `getCommandConfig(context)` for config
  access.
- Preserve `/memory show`, `/memory add`, `/memory reload`/`refresh`, and
  `/memory list` behavior exactly.
- Keep missing-config behavior unchanged:
  - `show` and `list` return without UI output when config is unavailable;
  - `reload` still emits the initial reload message and then returns without a
    reload result when config is unavailable.
- Do not change `addMemory`, `showMemory`, `refreshMemory`, `listMemoryFiles`,
  or any core memory implementation.

## Allowed Product Scope

- `packages/cli/src/ui/commands/memoryCommand.ts`
- `packages/cli/src/ui/commands/memoryCommand.test.ts`
- `packages/cli/src/ui/commands/getCommandConfig.ts`

No other command files are writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`

## Explicit Non-Scope

- Do not edit other config-using commands such as `about`, `agents`, `hooks`,
  `model`, `oncall`, `plan`, `policies`, `setupGithub`, `stats`, or `upgrade`.
- Do not edit core memory files, `memoryTool.ts`, prompt construction, context
  managers, MCP, extension/skill commands, IDE commands, policy/hook behavior,
  auth, scheduler/runtime, terminal, browser, package-public exports, or
  package-management files.
- Do not introduce dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad runtime barrels.

## Required Implementation Notes

- Import `getCommandConfig` from `./getCommandConfig.js`.
- Replace only the direct config reads in `memoryCommand.ts`; keep existing
  control flow and UI messages.
- Do not alter tests unless import/mocking shape requires it.
- Keep `getCommandConfig.ts` behavior and exported name stable.

## Discard Criteria

Discard or park the slice if it:

- changes `/memory` user-facing messages or missing-config behavior;
- requires editing core memory implementation or prompt/runtime behavior;
- requires editing broader config command families;
- requires moving runtime classes or package exports;
- adds any runtime dependency path through `config.ts`, `index.ts`, or
  `tools.ts`;
- increases circular imports beyond baseline;
- expands into auth, policy, sandbox, trust, MCP, IDE, extension, skill,
  terminal, browser, model switching, quota refresh, or package-management
  surfaces.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/memoryCommand.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/memoryCommand.ts src/ui/commands/memoryCommand.test.ts src/ui/commands/getCommandConfig.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandConfig.ts --target src/ui/commands/memoryCommand.ts`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus target evidence for
`packages/cli/src/ui/commands/getCommandConfig.ts` and
`packages/cli/src/ui/commands/memoryCommand.ts` with `matchingCycles: []`.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit product changes as
  `refactor(cli): use command config helper in memory command`.
- If this slice is completed, choose the next handoff from current graph
  pressure evidence and avoid behavior-sensitive command families unless they
  have their own audit.

## What Changed

- Not started.

## Validation

- Not run yet.

## Workflow Friction

- None yet.

## Outcome

- Pending.

## Open Issues

- Other config-using commands remain unmodified and should be handled as
  separate, behavior-aware slices.

## Next Step

- Run `docs/process/NEXT_SESSION_PROMPT.md continue` and implement only this
  `/memory` config-helper boundary.
