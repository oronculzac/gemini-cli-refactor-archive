# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_REGISTRATION_RUNTIME.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-11_SUBAGENT_TOOL_REGISTRATION_RUNTIME.md)

## Current Slice

- branch: `codex/refactor/main`
- active product slice: replace the concrete `Config` type surface in
  `tools/mcp-client-manager.ts` with a local MCP manager config contract
- writable scope:
  - `packages/core/src/tools/mcp-client-manager.ts`
  - `packages/core/src/tools/mcp-client-manager.test.ts`
  - `packages/core/src/tools/mcp-client.ts`
  - `packages/core/src/tools/mcp-client.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-11_MCP_CLIENT_MANAGER_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused MCP client manager tests fail
  - touched package build fails
  - targeted eslint fails
  - live madge still shows `config/config.ts + tools/mcp-client-manager.ts` in a
    cycle
  - the slice changes MCP startup/discovery behavior, OAuth behavior, server
    block/allow semantics, context refresh scheduling, or registry
    registration/removal behavior
  - the slice edits subagent, browser, scheduler, Generalist, or MCP client
    runtime behavior outside the declared files

## Candidate Analysis

Fresh rerank from a clean tree reports `24` live madge cycles.

Dominant remaining pressure is still the broad subagent/browser/runtime chain:

- `config/config.ts -> agents/subagent-tool.ts`: `16` edge occurrences.
- `agents/subagent-tool.ts -> agents/subagent-tool-wrapper.ts`: `15`.
- `agents/subagent-tool-wrapper.ts -> agents/browser/browserAgentInvocation.ts`:
  `15`.

The previous config-side subagent registration attempt was discarded: replacing
the static `SubagentTool` import with a literal dynamic import kept tests green
but still returned `matchingCount: 16` for
`config/config.ts + agents/subagent-tool.ts`. Do not retry that approach.

Selected smaller candidate for this slice:

- `config/config.ts + tools/mcp-client-manager.ts`: `matchingCount: 2`.

Rationale:

- `mcp-client-manager.ts` imports the full `Config` type but uses only a small
  MCP-facing surface.
- After that manager edge is removed, `mcp-client.ts` still has one
  `Config`-typed discovery helper parameter that keeps
  `config/config.ts + tools/mcp-client-manager.ts` in one cycle through
  `tools/mcp-client.ts`.
- `tools/mcp-context.ts` already provides the core MCP diagnostic/trust contract
  used by `mcp-client.ts`.
- A local `McpClientManagerConfig` contract can extend that surface and add only
  the manager-specific methods without changing runtime behavior.
- This aligns with the longer-term goal of extracting MCP as an attachable
  integration, while remaining a narrow contract slice.

## Fix Plan

1. Replace `import type { Config } from '../config/config.js'` in
   `mcp-client-manager.ts` with a local exported `McpClientManagerConfig`
   interface.
2. Make `McpClientManagerConfig` extend `McpContext` and include only the
   methods used by the manager: `getAllowedMcpServers`, `getBlockedMcpServers`,
   `getMcpEnablementCallbacks`, `getWorkspaceContext`, `getDebugMode`,
   `getMcpServers`, `getMcpServerCommand`, and `refreshMcpContext`.
3. Retype the constructor and stored `cliConfig` field to the local contract.
4. Update `mcp-client-manager.test.ts` mocks to use the local contract instead
   of importing concrete `Config`.
5. Replace the remaining `Config` type parameter in `mcp-client.ts`'s
   `discoverMcpTools(...)` helper with `McpContext`, since it only forwards the
   value into MCP-context APIs.
6. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `config/config.ts + tools/mcp-client-manager.ts`.

## Next Step

- Commit this MCP client manager config slice, then rerank the next candidate
  from a clean tree. Do not retry the discarded config-side lazy import for
  subagent registration; if selecting the subagent chain, prepare a deliberate
  runtime-boundary design first.

## Validation

- validated for current MCP client manager config handoff:
  - focused test command/result:
    `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/mcp-client-manager.test.ts src/tools/mcp-client.test.ts --coverage.enabled=false`
    exited 0 and passed `101 tests`.
  - touched package build command/result:
    `npm run build --workspace @google/gemini-cli-core` exited 0.
  - targeted eslint command/result:
    `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/mcp-client-manager.ts src/tools/mcp-client-manager.test.ts src/tools/mcp-client.ts src/tools/mcp-client.test.ts --max-warnings 0`
    exited 0.
  - circular advisory command/result: `npm run autoresearch:eval:circular`
    exited 1 and reported
    `36 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence for `tools/mcp-client-manager.ts`: live madge
    helper check returned
    `{"target":"tools/mcp-client-manager.ts","cycleCount":22,"matchingCycles":[]}`.
  - helper-name circular evidence for `tools/mcp-client.ts`: live madge helper
    check returned
    `{"target":"tools/mcp-client.ts","cycleCount":22,"matchingCycles":[]}`.
  - target-cycle circular zero-match evidence for
    `config/config.ts + tools/mcp-client-manager.ts`: live madge target check
    returned
    `{"target":"config/config.ts + tools/mcp-client-manager.ts","cycleCount":22,"matchingCycles":[]}`.

## What Changed

- `packages/core/src/tools/mcp-client-manager.ts` now exposes and uses a local
  `McpClientManagerConfig` contract instead of the concrete `Config` type. The
  contract extends `McpContext` and lists only the manager-specific methods the
  class uses.
- `packages/core/src/tools/mcp-client.ts` now types `discoverMcpTools(...)`
  against `McpContext`, removing the remaining concrete `Config` type edge in
  the MCP discovery path.
- `packages/core/src/tools/mcp-client-manager.test.ts` now uses the local
  manager contract and direct prompt/resource registry stubs instead of relying
  on full `Config` test typing.

## Outcome

- decision: implemented; ready for closeout/commit.
- rationale: the targeted MCP manager seam now has zero live madge matches and
  the live cycle count dropped from `24` to `22`, while MCP runtime behavior
  remained unchanged.

## Open Issues

- The broad subagent/browser/runtime chain remains the main circular-debt source
  and needs a deliberate runtime-boundary design before product edits.
- Repo-wide circular evaluation remains noisy; use scoped zero-match target
  evidence for this slice.
- Do not touch `packages/core/src/agents/generalist-agent.ts`.
