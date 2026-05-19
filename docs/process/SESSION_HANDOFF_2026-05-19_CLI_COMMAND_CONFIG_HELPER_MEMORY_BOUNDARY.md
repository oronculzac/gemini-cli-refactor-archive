# Session Handoff: CLI Command Config Helper Memory Boundary

## Current Slice

Migrate the `/memory` command to the existing command-config helper after the
`/init` config helper extraction landed.

## Status

Completed. `/memory` config-helper extraction is implemented and validated.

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

- Added `getCommandConfig(context)` usage in
  `packages/cli/src/ui/commands/memoryCommand.ts` for `/memory show`,
  `/memory reload`, and `/memory list`; retained `/memory add` logic unchanged.
- No behavior changes to missing-config handling or output flow.

## Validation

- validated for current `CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY`:
  - focused test command/result:
    `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/memoryCommand.test.ts --coverage.enabled=false`
    exited 0; 1 test file passed, 11 tests passed.
  - touched CLI package build command/result:
    `npm run build --workspace @google/gemini-cli` exited 0; package build
    completed with `Successfully copied files.`
  - touched core package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0; package build
    completed with `Successfully copied files.`
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/memoryCommand.ts src/ui/commands/memoryCommand.test.ts src/ui/commands/getCommandConfig.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 0 with `0 new cycles beyond baseline` and
    `PASS: no circular imports found.`
  - target rerank command/result:
    `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandConfig.ts --target src/ui/commands/memoryCommand.ts`
    exited 0 with `cycleCount: 17` and target evidence
    `{"target":"src/ui/commands/getCommandConfig.ts","matchingCount":0,"matchingCycles":[]}`
    plus
    `{"target":"src/ui/commands/memoryCommand.ts","matchingCount":0,"matchingCycles":[]}`.
  - helper-name circular evidence for
    `packages/cli/src/ui/commands/getCommandConfig.ts` and
    `packages/cli/src/ui/commands/memoryCommand.ts`: `{"matchingCycles": []}`.
  - docs current-slice check:
    `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
    exited 0 and verified `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and
    `GIT_PREFLIGHT.md`.
  - docs close-slice check:
    `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
    exited 0 with `sourceMode: "clean"`, no out-of-scope paths, and no active
    change groups.
  - closeout assistant:
    `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
    exited 0 with no actionable dirty files found.
  - docs pre-commit guard:
    `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_MEMORY_BOUNDARY.md`
    exited 0 during slice commit.

## Workflow Friction

- None.

## Outcome

- Completed: `/memory` config-helper extraction slice.

## Open Issues

- Other config-using commands remain unmodified and should be handled as
  separate, behavior-aware slices.

## Next Step

- Next selected handoff:
  `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_REMAINING_AUDIT.md`.
  Continue from `docs/process/NEXT_SESSION_PROMPT.md`.
