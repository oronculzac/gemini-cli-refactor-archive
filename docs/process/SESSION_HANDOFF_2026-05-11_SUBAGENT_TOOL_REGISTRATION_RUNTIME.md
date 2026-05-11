# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_TELEMETRY_SDK_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_TELEMETRY_SDK_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: break the static
  `config/config.ts -> agents/subagent-tool.ts` registration edge by lazy
  loading `SubagentTool` during async tool-registry creation
- writable scope:
  - `packages/core/src/config/config.ts`
  - `packages/core/src/config/config.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_REGISTRATION_RUNTIME.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused config/subagent registration tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `config/config.ts + agents/subagent-tool.ts` in a
    cycle
  - the slice changes which subagent tools register/unregister, agent enablement
    semantics, policy behavior, message bus wiring, or registry sorting
  - the slice edits `agents/subagent-tool.ts`,
    `agents/subagent-tool-wrapper.ts`, browser-agent runtime,
    local/remote-invocation runtime, scheduler runtime, MCP runtime,
    `tools/tool-registry.ts`, or `packages/core/src/agents/generalist-agent.ts`

## Candidate Analysis

Clean rerank after the telemetry SDK config slice reports `24` live madge cycles
from `npm run docs:rerank-circular -- --top 30`.

Dominant remaining pressure:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 16`.
- The cycles flow through
  `config/config.ts -> agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`
  and then into browser/local/scheduler runtime surfaces.

Rejected alternatives for this slice:

- Editing `agents/subagent-tool.ts` or `agents/subagent-tool-wrapper.ts`
  directly would immediately enter the broad subagent/browser/scheduler runtime
  chain.
- Browser-manager/model-availability/analyze-screenshot targets are downstream
  of the same subagent/browser chain.
- `tools/tool-registry.ts + config/config.ts` has only `matchingCount: 1`, but
  it sits on the Generalist/registry/tool-registry loop and is not the dominant
  current edge.
- `config/config.ts + tools/mcp-client-manager.ts` is MCP runtime and remains
  reserved for a deliberate MCP extraction.

Selected probe:

- `config/config.ts + agents/subagent-tool.ts`: `matchingCount: 16`.

Cause:

- `config/config.ts` statically imports `SubagentTool` for registration and
  `instanceof` checks.
- `createToolRegistry(...)` is already async, so `registerSubAgentTools(...)`
  can become async and dynamically import `SubagentTool` inside that
  registration path.
- Removing the static import should break the high-count static graph edge
  without changing subagent runtime files.

## Fix Plan

1. Remove the static `SubagentTool` import from `config/config.ts`.
2. Make `registerSubAgentTools(...)` async and dynamically import
   `../agents/subagent-tool.js` inside that method.
3. Await `registerSubAgentTools(...)` from the existing async tool registry
   creation path.
4. Preserve current unregister behavior, `instanceof SubagentTool` checks, agent
   enablement/override filtering, message bus wiring, and registration ordering.
5. Update `config.test.ts` only if the existing
   `vi.mock('../agents/subagent-tool.js')` setup or async call path requires
   adjustment.
6. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `config/config.ts + agents/subagent-tool.ts`.

## Next Step

- Implement the scoped subagent tool registration runtime slice, then run
  focused validation and closeout.

## Validation

- validated for current subagent tool registration runtime handoff:
  - command: `git status --short --branch` exited 0 with clean branch
    `codex/refactor/main` before this handoff was created.
  - command: `npm run docs:rerank-circular -- --top 30` exited 0 and reported
    `24` live madge cycles.
  - command:
    `npm run docs:rerank-circular -- --target config/config.ts+agents/subagent-tool.ts --target agents/subagent-tool.ts --target agents/subagent-tool-wrapper.ts --target agents/browser/browserAgentInvocation.ts --target config/config.ts+tools/mcp-client-manager.ts --target tools/tool-registry.ts+config/config.ts --top 20`
    exited 0 and reported `config/config.ts + agents/subagent-tool.ts`
    `matchingCount: 16`.

## What Changed

- Created this scoped handoff from a clean-tree rerank.
- No product files have been edited in this handoff yet.

## Outcome

- decision: Ready to start a deliberate subagent registration runtime slice.
- rationale: The selected edge is the dominant remaining cycle source. The
  proposed implementation targets the config-side static import only and avoids
  changing the subagent/browser runtime files.

## Open Issues

- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- This is a runtime seam. Keep it strictly to the config-side registration edge;
  discard if it expands into subagent, browser, scheduler, MCP, tool-registry,
  or Generalist runtime behavior.
