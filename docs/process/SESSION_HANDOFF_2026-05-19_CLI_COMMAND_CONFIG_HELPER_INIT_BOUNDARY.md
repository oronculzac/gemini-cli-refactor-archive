# Session Handoff: CLI Command Config Helper Init Boundary

## Current Slice

Extract a narrow command-config helper for the `/init` command only, after the
command session-client and tool-registry helper boundaries landed.

## Status

In progress. Code and helper extraction implemented; final validation is being
closed.

## Context

The CLI command agent-context audit classified command consumers by capability.
The chat/session group now uses `getCommandSessionClient(...)`, and the
tool-registry-only `/tools` command now uses `getCommandToolRegistry(...)`.

The next safe command-config step is `/init`: it only needs
`agentContext.config.getTargetDir()` and already has focused tests for existing
file, new file, and missing config behavior. Broader config command groups are
intentionally not included here because several touch model switching,
policy/hook state, IDE detection, extension/skill loading, quota refreshes, or
other behavior-sensitive surfaces.

This advances the Pi-aligned CLI orchestration boundary by naming the minimum
command config access shape without moving core config implementation, runtime
classes, MCP, policy, trust, sandbox, auth, IDE, or package exports.

## Goal

- Add a narrow helper for command-side config access.
- Update only `initCommand.ts` to use that helper.
- Preserve `/init` behavior exactly:
  - missing config returns `Configuration not available.`;
  - target directory and `GEMINI.md` path handling stay unchanged;
  - existing/new `GEMINI.md` behavior stays unchanged;
  - `performInit(...)` result handling stays unchanged.

## Allowed Product Scope

- `packages/cli/src/ui/commands/initCommand.ts`
- `packages/cli/src/ui/commands/initCommand.test.ts`
- `packages/cli/src/ui/commands/getCommandConfig.ts`

No other command files are writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`

## Explicit Non-Scope

- Do not edit other config-using commands such as `about`, `agents`, `hooks`,
  `memory`, `model`, `oncall`, `plan`, `policies`, `stats`, `setupGithub`, or
  `upgrade`.
- Do not edit `mcpCommand.ts`, extension commands, skill commands, IDE commands,
  policy/hook behavior, auth, scheduler/runtime, prompt, terminal, browser,
  package-public exports, package-management files, or core config
  implementation.
- Do not introduce dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad runtime barrels.

## Required Implementation Notes

- Prefer a helper shaped like `getCommandConfig(context)` that reads only
  `context.services.agentContext?.config`.
- Keep the helper CLI-local under `packages/cli/src/ui/commands/`.
- Avoid importing runtime values from `@google/gemini-cli-core`; derive the
  helper return type from `CommandContext` or use type-only imports only.
- Preserve the current null/missing-config behavior in `/init`.
- Tests should remain behavior-focused; update them only if import or helper
  shape requires it.

## Discard Criteria

Discard or park the slice if it:

- changes `/init` user-facing messages or file behavior;
- requires editing broader config command families;
- requires moving core config implementation, runtime classes, or package
  exports;
- adds any runtime dependency path through `config.ts`, `index.ts`, or
  `tools.ts`;
- increases circular imports beyond baseline;
- expands into auth, policy, sandbox, trust, MCP, IDE, extension, skill,
  terminal, browser, model switching, quota refresh, or package-management
  surfaces.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/initCommand.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/initCommand.ts src/ui/commands/initCommand.test.ts src/ui/commands/getCommandConfig.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandConfig.ts`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus helper-name target evidence for
`packages/cli/src/ui/commands/getCommandConfig.ts` with `matchingCycles: []`.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit product changes as `refactor(cli): extract command config helper`.
- If this slice is completed, choose the next handoff from current graph
  pressure evidence and avoid behavior-sensitive command families unless they
  have their own audit.

## What Changed

- Added `packages/cli/src/ui/commands/getCommandConfig.ts` to expose the command
  config accessor as `getCommandConfig(context)`, returning
  `context.services.agentContext?.config || null`.
- Updated `packages/cli/src/ui/commands/initCommand.ts` to use
  `getCommandConfig(context)` while preserving the existing `/init` control
  flow, UI messages, `GEMINI.md` path logic, and `performInit(...)` handling.

## Validation

- validated for current CLI command config-helper `/init` boundary:
  - `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/initCommand.test.ts --coverage.enabled=false`
    - 3 tests passed
  - `npm run build --workspace @google/gemini-cli`
    - package build completed
  - `npm run build --workspace @google/gemini-cli-core`
    - package build completed
  - `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/initCommand.ts src/ui/commands/initCommand.test.ts src/ui/commands/getCommandConfig.ts --max-warnings 0`
    - completed with no warnings
  - `npm run autoresearch:eval:circular`
    - `PASS: no circular imports found.`
  - `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandConfig.ts`
    - `17` total cycles scanned
    - `0 new cycles beyond baseline`
    - helper-name circular evidence:
      - `packages/cli/src/ui/commands/getCommandConfig.ts`: `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
    - verified CURRENT_SLICE, NEXT_SESSION_PROMPT, and GIT_PREFLIGHT alignment
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
    - scope matched with no out-of-scope edits; grouped close result recorded

## Workflow Friction

- None.

## Outcome

- Successful extraction with behavior preserved.

## Open Issues

- Other config-using commands remain unmodified and should be handled as
  separate, behavior-aware slices.

## Next Step

- Run
  `npm run docs:closeout-assist -- --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`
  to select the next safe handoff for config/helper boundaries.
