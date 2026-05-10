# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-10_A2A_CLIENT_MANAGER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-10_A2A_CLIENT_MANAGER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the `safety/context-builder.ts` and
  `config/agent-loop-context.ts` cycle by replacing the concrete
  `AgentLoopContext` constructor type with a local safety context contract
- writable scope:
  - `packages/core/src/safety/context-builder.ts`
  - `packages/core/src/safety/context-builder.test.ts`
  - `packages/core/src/safety/checker-runner.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-10_SAFETY_CONTEXT_BUILDER_CONTEXT.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused safety context/checker tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows
    `safety/context-builder.ts + config/agent-loop-context.ts` in a cycle
  - the slice changes safety context contents, checker execution behavior,
    policy behavior, or agent-loop runtime behavior

## Candidate Analysis

Clean rerank after the A2A client manager config slice reports `52` live madge
cycles from `npm run docs:rerank-circular -- --top 30`.

Probe results:

- `config/config.ts + agents/registry.ts`: still high count, but this is the
  known Generalist/registry loop and should not be retried as a narrow type-only
  seam.
- `config/config.ts + agents/subagent-tool.ts`: still broad and traverses
  subagent/browser runtime; reserve for a deliberate runtime extraction slice.
- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`, but the
  manager uses a broad MCP runtime config surface; keep for a deliberate MCP
  extraction slice.
- `safety/context-builder.ts + config/agent-loop-context.ts`: `matchingCount: 1`
  with a narrow local-contract candidate.
- `safety/checker-runner.ts + safety/context-builder.ts`: `matchingCount: 1`,
  same cycle surface; fixing the context-builder edge should address it.
- `core/client.ts + core/geminiChat.ts`: `matchingCount: 2`, but it is a core
  runtime seam and less suitable for a small external-agent slice.

Selected target-cycle preview:

- `{ "target":"safety/context-builder.ts + config/agent-loop-context.ts", "matchingCount":1, "matchingCycles":[["config/agent-loop-context.ts","confirmation-bus/message-bus.ts","policy/policy-engine.ts","safety/checker-runner.ts","safety/context-builder.ts"]] }`

Cause:

- `ContextBuilder` imports `type { AgentLoopContext }` but only uses a small
  subset: `geminiClient?.getHistory()`, `config.getQuestion()`, and
  `config.getWorkspaceContext().getDirectories()`.
- `AgentLoopContext` imports broad runtime surfaces, including `MessageBus`,
  which participates in the policy/safety cycle path.

## Fix Plan

1. Add a local exported `SafetyContextBuilderContext` interface in
   `safety/context-builder.ts` with only the methods/properties used by
   `ContextBuilder`.
2. Change `ContextBuilder` to accept `SafetyContextBuilderContext` instead of
   `AgentLoopContext`.
3. Update `context-builder.test.ts` and `checker-runner.test.ts` mocks to use
   the local contract instead of concrete `Config` casts.
4. Preserve context output exactly: current question injection, workspace list,
   and history-to-turn conversion must not change.

## Next Step

- This product slice is implemented and committed as
  `358351610 refactor(core): localize context builder config contract`.
- Start the next session by reranking from a clean tree via
  `docs/process/SESSION_BOOTSTRAP_PROMPT.md`; do not rerun this Safety
  ContextBuilder slice.

## Validation

- validated for current Safety ContextBuilder slice:
  - process rerank command: `npm run docs:rerank-circular -- --top 30` exited 0
    and reported `52` live madge cycles.
  - candidate probe command:
    `npm run docs:rerank-circular -- --target safety/context-builder.ts+config/agent-loop-context.ts --target safety/checker-runner.ts+safety/context-builder.ts --target safety/conseca/conseca.ts+config/agent-loop-context.ts --target safety/conseca/policy-enforcer.ts+safety/conseca/conseca.ts --target safety/conseca/policy-generator.ts+safety/conseca/conseca.ts --target config/agent-loop-context.ts+config/config.ts --target core/client.ts+core/geminiChat.ts --top 10`
    exited 0 and reported `matchingCount: 1`.
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/safety/context-builder.test.ts src/safety/checker-runner.test.ts --coverage.enabled=false`
    exited 0 and reported 16 tests passed.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/safety/context-builder.ts src/safety/context-builder.test.ts src/safety/checker-runner.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 with `42 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `safety/context-builder.ts`: record from
    live madge helper check returned
    `{"target":"safety/context-builder.ts","matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `safety/context-builder.ts + config/agent-loop-context.ts`: record from live
    madge target check returned
    `{"target":"safety/context-builder.ts + config/agent-loop-context.ts","matchingCycles":[]}`.
  - post-commit confirmation command:
    `npm run docs:rerank-circular -- --target safety/context-builder.ts+config/agent-loop-context.ts --target safety/context-builder.ts --target safety/checker-runner.ts+safety/context-builder.ts --top 8`
    exited 0 and reported `51` live madge cycles with
    `{"target":"safety/context-builder.ts + config/agent-loop-context.ts","matchingCount":0,"matchingCycles":[]}`,
    `{"target":"safety/context-builder.ts","matchingCount":0,"matchingCycles":[]}`,
    and
    `{"target":"safety/checker-runner.ts + safety/context-builder.ts","matchingCount":0,"matchingCycles":[]}`.

## What Changed

- Added exported `SafetyContextBuilderContext` in
  `packages/core/src/safety/context-builder.ts`.
- Changed `ContextBuilder` to depend on the local safety context contract
  instead of importing `AgentLoopContext`.
- Updated `context-builder.test.ts` and `checker-runner.test.ts` fixtures to use
  the local contract and removed concrete `Config` type dependency from the
  touched tests.

## Outcome

- decision: Keep the committed Safety ContextBuilder local-contract slice.
- rationale: Focused tests, touched package build, targeted eslint, and scoped
  target-cycle checks passed. Live madge no longer reports cycles for
  `safety/context-builder.ts + config/agent-loop-context.ts`,
  `safety/context-builder.ts`, or
  `safety/checker-runner.ts + safety/context-builder.ts`.

## Open Issues

- Do not retry the narrow GeneralistAgent type-only slice or the lazy dynamic
  import registry slice; both left target matches nonzero.
- Do not retry the bad Chat Compression Config approach that weakens
  `core/prompts.ts` or `utils/environmentContext.ts` to `any`; that attempt did
  not achieve target zero-match.
- Keep the subagent/browser runtime chain and MCP manager seam for deliberate
  runtime extraction slices.
