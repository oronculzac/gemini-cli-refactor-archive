# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_SANDBOX_SHELL_RESULT_TYPE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_SHELL_RESULT_TYPE.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `agents/cli-help-agent.ts -> config/agent-loop-context.ts` type edge without
  changing CLI help agent behavior
- writable scope:
  - `packages/core/src/agents/cli-help-agent.ts`
  - `packages/core/src/agents/cli-help-agent.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_CLI_HELP_AGENT_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused CLI help agent test fails
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `agents/cli-help-agent.ts + config/agent-loop-context.ts` in a cycle
  - the slice imports `MessageBus` directly into `cli-help-agent.ts`, widens
    agent registry behavior, changes `GetInternalDocsTool`, changes prompt
    content, changes tool construction semantics, changes config,
    confirmation-bus, policy, trust, sandbox, MCP, auth, or runtime-hub behavior

## Candidate Analysis

Clean tree after `058816558` reports
`68 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Rerank shows a high-participation but narrow type edge:

- `agents/cli-help-agent.ts + config/agent-loop-context.ts`: live madge target
  check returned
  `{"target":"agents/cli-help-agent.ts + config/agent-loop-context.ts","cycleCount":123,"matchingCount":50,"matchingCycles":[["config/config.ts","agents/registry.ts","agents/cli-help-agent.ts","config/agent-loop-context.ts"],["config/config.ts","agents/registry.ts","agents/cli-help-agent.ts","config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/registry.ts","safety/conseca/conseca.ts"],["config/config.ts","agents/registry.ts","agents/cli-help-agent.ts","config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/registry.ts","safety/conseca/conseca.ts","safety/conseca/policy-enforcer.ts"]]}`

Cause:

- `cli-help-agent.ts` imports `AgentLoopContext` only to access
  `context.messageBus`.
- `AgentLoopContext` imports the full `Config` type, and `Config` imports
  `AgentRegistry`, which imports `CliHelpAgent`.
- Directly importing `MessageBus` into `cli-help-agent.ts` is not preferred
  because `confirmation-bus/message-bus.ts` itself participates in larger policy
  and safety cycles.

## Fix Plan

1. In `packages/core/src/agents/cli-help-agent.ts`, remove the type import from
   `../config/agent-loop-context.js`.
2. Add a file-local structural context type that exposes only the message bus
   needed by `GetInternalDocsTool`, for example:
   `type CliHelpAgentContext = { readonly messageBus: ConstructorParameters<typeof GetInternalDocsTool>[0]; };`
3. Change `CliHelpAgent(context: AgentLoopContext)` to
   `CliHelpAgent(context: CliHelpAgentContext)`.
4. Update `cli-help-agent.test.ts` only if the narrower type requires a more
   explicit fake context.
5. Validate with focused agent test, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge zero-match evidence for
   `agents/cli-help-agent.ts + config/agent-loop-context.ts`.

## What Changed

- Reranked from the clean tree after the sandbox shell-result type slice.
- Selected this seam because it is a small type-boundary correction with much
  higher live-cycle participation than the remaining 2-node `Config` tool
  cycles, while still avoiding runtime behavior changes.
- Product code has not been edited in this preparation commit.

## Validation

- validated for current CliHelpAgentContext preparation slice:
  - focused test skipped: docs-only preparation commit; product slice has not
    been implemented yet.
  - touched package build skipped: docs-only preparation commit; product slice
    has not been implemented yet.
  - targeted eslint skipped: docs-only preparation commit; product slice has not
    been implemented yet.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `68 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence skipped: no new source helper file was added.
  - target-cycle circular evidence before the product edit: live madge target
    check returned
    `{"target":"agents/cli-help-agent.ts + config/agent-loop-context.ts","cycleCount":123,"matchingCount":50}`.

## Outcome

- decision: prepared as the next product slice; do not close as implemented.
- rationale: the next session now has a concrete candidate and should not need
  manual reranking unless the worktree is no longer clean.

## Open Issues

- Do not replace the `AgentLoopContext` import with a direct `MessageBus`
  import. That would likely preserve avoidable live-cycle pressure through
  `confirmation-bus/message-bus.ts`.
- Do not use this slice to refactor `AgentRegistry`, `Config`,
  `GetInternalDocsTool`, prompts, policy, safety, or runtime-hub exports.

## Next Step

- Start and implement this slice:
  `npm run docs:start-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-06_CLI_HELP_AGENT_CONTEXT.md --scope packages/core/src/agents/cli-help-agent.ts --scope packages/core/src/agents/cli-help-agent.test.ts`
