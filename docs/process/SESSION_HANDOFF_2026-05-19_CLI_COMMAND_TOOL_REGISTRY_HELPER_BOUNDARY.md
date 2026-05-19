# Session Handoff: CLI Command Tool Registry Helper Boundary

## Current Slice

Extract a narrow command-tool-registry helper for the `/tools` command only,
after the CLI command `agentContext` audit and session-helper extraction.

## Status

Completed. Tool-registry helper extraction for `/tools` is implemented and
verified.

## Context

The CLI command agent-context audit classified command consumers by required
capability. The session/chat command group now uses
`getCommandSessionClient(...)` from a dedicated helper module.

The remaining tool-registry-only command path is `/tools`. The `/mcp` command
also reads the tool registry, but it mixes MCP server lifecycle, config, runtime
`geminiClient`, and tool-registry behavior, so it is explicitly out of scope for
this first registry-helper slice.

This advances the Pi-aligned CLI orchestration boundary by naming the minimum
tool-registry capability used by a command without moving tool runtime, MCP,
policy, trust, sandbox, auth, or public package exports.

## Goal

- Add a narrow helper for command-side tool-registry access.
- Update only `toolsCommand.ts` to use that helper.
- Preserve `/tools`, `/tools list`, `/tools desc`, and `descriptions` argument
  compatibility exactly.
- Keep MCP and mixed runtime/config command behavior untouched.

## Allowed Product Scope

- `packages/cli/src/ui/commands/toolsCommand.ts`
- `packages/cli/src/ui/commands/toolsCommand.test.ts`
- `packages/cli/src/ui/commands/getCommandToolRegistry.ts`

No other command files are writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_SESSION_HELPER_BOUNDARY.md`
- `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`

## Explicit Non-Scope

- Do not edit `mcpCommand.ts` or MCP tests.
- Do not touch extension, skill, IDE, policy, trust, sandbox, auth, scheduler,
  runtime, prompt, terminal, browser, package-public export, or package
  management behavior.
- Do not move or rename `ToolRegistry`, tool runtime classes, MCP tools, or
  registry implementation files.
- Do not introduce dependencies through `packages/core/src/config/config.ts`,
  `packages/core/src/index.ts`, or broad runtime barrels.

## Required Implementation Notes

- Prefer a helper shaped like `getCommandToolRegistry(context)` that reads only
  `context.services.agentContext?.toolRegistry`.
- Keep the helper CLI-local under `packages/cli/src/ui/commands/`.
- Avoid importing runtime values from `@google/gemini-cli-core`; if a type is
  needed, use a type-only import or derive the return type from
  `CommandContext`.
- Leave filtering behavior in `toolsCommand.ts` unchanged, including the current
  MCP-tool exclusion check based on `serverName`.
- Tests should remain behavior-focused; update them only if import/mocking shape
  requires it.

## Discard Criteria

Discard or park the slice if it:

- changes `/tools` output or argument/subcommand compatibility;
- requires editing `/mcp` or MCP-related tests;
- requires moving tool registry implementation, core runtime classes, or public
  exports;
- adds any runtime dependency path through `config.ts`, `index.ts`, or
  `tools.ts`;
- increases circular imports beyond baseline;
- expands into auth, policy, sandbox, trust, MCP, IDE, extension, skill,
  terminal, browser, or package-management surfaces.

## Required Validation

- `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/toolsCommand.test.ts --coverage.enabled=false`
- `npm run build --workspace @google/gemini-cli`
- `npm run build --workspace @google/gemini-cli-core`
- `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/toolsCommand.ts src/ui/commands/toolsCommand.test.ts src/ui/commands/getCommandToolRegistry.ts --max-warnings 0`
- `npm run autoresearch:eval:circular`
- `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandToolRegistry.ts`
- `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
- `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
- `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus helper-name target evidence for
`packages/cli/src/ui/commands/getCommandToolRegistry.ts` with
`matchingCycles: []`.

## Process Closeout

- Fill in What Changed, Validation, Workflow Friction, Outcome, Open Issues, and
  Next Step.
- Run the docs current/check/close/pre-commit flow against this handoff.
- Commit product changes as
  `refactor(cli): extract command tool registry helper`.
- If this slice is completed, choose the next handoff from current graph
  pressure evidence, not from the behavior-sensitive MCP command path.

## What Changed

- Added `packages/cli/src/ui/commands/getCommandToolRegistry.ts` to isolate
  command-side tool-registry access.
- Updated `packages/cli/src/ui/commands/toolsCommand.ts` to consume
  `getCommandToolRegistry(context)` instead of reading
  `context.services.agentContext?.toolRegistry` inline.
- Preserved `/tools`, `/tools list`, `/tools desc`, and `descriptions`
  compatibility.

## Validation

- validated for current CLI command tool-registry helper boundary slice:
  - focused test command/result:
    `npm --workspace @google/gemini-cli exec -- vitest run src/ui/commands/toolsCommand.test.ts --coverage.enabled=false`
    exited 0; 1 test file passed, 9 tests passed.
  - touched CLI package build command/result:
    `npm run build --workspace @google/gemini-cli` exited 0; package build
    completed with `Successfully copied files.`
  - touched core package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0; package build
    completed with `Successfully copied files.`
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli exec -- eslint src/ui/commands/toolsCommand.ts src/ui/commands/toolsCommand.test.ts src/ui/commands/getCommandToolRegistry.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 0 with `0 new cycles beyond baseline` and
    `PASS: no circular imports found.`
  - helper-target rerank command/result:
    `npm run docs:rerank-circular -- --source packages/cli/src --target src/ui/commands/getCommandToolRegistry.ts`
    exited 0 and returned target evidence with
    `{"target":"src/ui/commands/getCommandToolRegistry.ts","matchingCount":0,"matchingCycles":[]}`.
  - helper-name circular evidence for
    `packages/cli/src/ui/commands/getCommandToolRegistry.ts`:
    `{"matchingCycles": []}`
  - docs current-slice check:
    `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
    exited 0 and verified `CURRENT_SLICE.md`, `NEXT_SESSION_PROMPT.md`, and
    `GIT_PREFLIGHT.md`.
  - docs close-slice check:
    `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
    exited 0.
  - docs pre-commit guard:
    `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_TOOL_REGISTRY_HELPER_BOUNDARY.md`
    exited 0 during slice commit.

## Workflow Friction

- None yet.

## Outcome

- Completed: tool-registry helper boundary extraction slice.

## Open Issues

- `/mcp` remains mixed-capability and intentionally parked outside this slice.

## Next Step

- Next selected handoff:
  `docs/process/SESSION_HANDOFF_2026-05-19_CLI_COMMAND_CONFIG_HELPER_INIT_BOUNDARY.md`.
  Continue from `docs/process/NEXT_SESSION_PROMPT.md`.
