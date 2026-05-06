# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-06_SANDBOX_SHELL_RESULT_TYPE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-06_SANDBOX_SHELL_RESULT_TYPE.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the
  `agents/cli-help-agent.ts -> config/agent-loop-context.ts` type edge without
  changing CLI help agent behavior, while preserving the inline internal-docs
  tool instance
- writable scope:
  - `packages/core/src/agents/cli-help-agent.ts`
  - `packages/core/src/agents/cli-help-agent.test.ts`
  - `packages/core/src/tools/get-internal-docs.ts`
  - `packages/core/src/tools/get-internal-docs.test.ts`
  - `packages/core/src/tools/tools.ts`
  - `packages/core/src/agents/browser/analyzeScreenshot.ts`
  - `packages/core/src/agents/browser/analyzeScreenshot.test.ts`
  - `packages/core/src/agents/browser/mcpToolWrapper.ts`
  - `packages/core/src/agents/browser/mcpToolWrapper.test.ts`
  - `packages/core/src/agents/browser/mcpToolWrapperConfirmation.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-06_CLI_HELP_AGENT_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused CLI help, internal-docs, or touched browser tool tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `agents/cli-help-agent.ts + config/agent-loop-context.ts` in a cycle
  - the slice imports `MessageBus` directly into `cli-help-agent.ts`, switches
    the docs tool to an unresolved string-only reference, widens agent registry
    behavior, changes prompt content, changes tool construction semantics,
    changes config, confirmation-bus, policy, trust, sandbox, MCP, auth, or
    runtime-hub behavior

## Candidate Analysis

Current tree for this slice reports
`68 new circular import cycle(s) detected beyond baseline` from
`npm run autoresearch:eval:circular`.

Rerank still prioritizes the target pair:

- `agents/cli-help-agent.ts + config/agent-loop-context.ts`: live madge target
  check now returns
  `{"target":"agents/cli-help-agent.ts + config/agent-loop-context.ts","cycleCount":123,"matchingCount":0,"matchingCycles":[]}`

Cause:

- `cli-help-agent.ts` previously imported `AgentLoopContext` only to access
  `context.messageBus`.
- `AgentLoopContext` imports the full `Config` type, and `Config` imports
  `AgentRegistry`, which imports `CliHelpAgent`.
- Directly importing `MessageBus` into `cli-help-agent.ts` remained a cycle-risk
  path.
- A string-only `GET_INTERNAL_DOCS_TOOL_NAME` reference is behaviorally wrong:
  `get_internal_docs` is not registered in the parent `ToolRegistry`, so the
  local executor would not attach or execute the tool.

## Fix Plan

1. In `packages/core/src/agents/cli-help-agent.ts`, remove the type import from
   `../config/agent-loop-context.js`.
2. Keep direct `GetInternalDocsTool` construction in `toolConfig`; it is not a
   globally registered core tool, so a string-only tool reference would not
   preserve runtime behavior.
3. Decouple the docs tool from the concrete `MessageBus` type by letting the
   base declarative tool surface use `ToolInvocationMessageBus`.
4. Reduce context to a narrow structural object required by `CliHelpAgent`,
   preserving construction call sites.
5. Update `cli-help-agent.test.ts` to validate the instantiated docs tool.
6. Validate with focused agent/tool tests, package build, targeted eslint,
   `npm run autoresearch:eval:circular`, and live madge target zero-match
   evidence for `agents/cli-help-agent.ts + config/agent-loop-context.ts`.

## What Changed

- Removed direct coupling from `CliHelpAgent` to runtime `AgentLoopContext` by
  narrowing the context shape.
- Preserved direct `GetInternalDocsTool` construction so the local agent still
  receives its docs tool even though `get_internal_docs` is not registered in
  the parent `ToolRegistry`.
- Changed the base declarative tool message-bus field from the concrete
  `MessageBus` type to the smaller `ToolInvocationMessageBus` contract.
- Updated `GetInternalDocsTool` to use the smaller message-bus contract, which
  removes its type edge to `confirmation-bus/message-bus.ts`.
- Updated the browser-agent declarative tool wrappers to pass the smaller
  message-bus contract into their invocation classes after the base type
  narrowing.
- Kept the agent definition behavior and prompt content unchanged.
- Updated the unit test to assert that the configured tool list contains an
  instantiated tool named `GET_INTERNAL_DOCS_TOOL_NAME`.

## Validation

- validated for current CliHelpAgentContext slice:
  - focused test:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/agents/cli-help-agent.test.ts src/tools/get-internal-docs.test.ts src/agents/browser/analyzeScreenshot.test.ts src/agents/browser/mcpToolWrapper.test.ts src/agents/browser/mcpToolWrapperConfirmation.test.ts --coverage.enabled=false`
    passed (`34` tests).
  - touched package build: `npm run build --workspace @google/gemini-cli-core`
    (pass)
  - targeted eslint:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/agents/cli-help-agent.ts src/agents/cli-help-agent.test.ts src/tools/get-internal-docs.ts src/tools/get-internal-docs.test.ts src/tools/tools.ts src/agents/browser/analyzeScreenshot.ts src/agents/browser/mcpToolWrapper.ts --max-warnings 0`
    (pass)
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `68 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence skipped: no new source helper file was added.
  - target-cycle circular zero-match evidence:
    `{"target":"agents/cli-help-agent.ts + config/agent-loop-context.ts","cycleCount":123,"matchingCount":0,"matchingCycles":[]}`
  - supporting circular zero-match evidence: live madge helper check returned
    `{"target":"tools/get-internal-docs.ts + confirmation-bus/message-bus.ts","cycleCount":123,"matchingCount":0,"matchingCycles":[]}`
    and
    `{"target":"tools/tools.ts + confirmation-bus/message-bus.ts","cycleCount":123,"matchingCount":0,"matchingCycles":[]}`.

## Outcome

- decision: implemented and committed for this slice.
- commit: `477b3688a refactor(core): decouple cli help agent context`
- rationale: cycle-relevant edges are broken while preserving the actual
  `GetInternalDocsTool` runtime instance, prompt, model settings, and output
  flow.

## Open Issues

- Do not replace the `AgentLoopContext` import with a direct `MessageBus`
  import. That would likely preserve avoidable live-cycle pressure through
  `confirmation-bus/message-bus.ts`.
- Do not replace the `GetInternalDocsTool` instance with
  `GET_INTERNAL_DOCS_TOOL_NAME` alone unless `get_internal_docs` is first
  registered in the parent `ToolRegistry`; otherwise the local executor will not
  attach the tool.
- Do not use this slice to refactor `AgentRegistry`, `Config`,
  `GetInternalDocsTool`, prompts, policy, safety, or runtime-hub exports.

## Next Step

- This slice is closed. Rerank the next candidate from the clean tree using
  [SESSION_BOOTSTRAP_PROMPT.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_BOOTSTRAP_PROMPT.md).
