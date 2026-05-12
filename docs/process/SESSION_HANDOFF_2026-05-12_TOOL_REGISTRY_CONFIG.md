# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-12_LOCAL_LITERT_LM_CLIENT_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-12_LOCAL_LITERT_LM_CLIENT_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: replace the concrete `Config` type dependency in
  `tools/tool-registry.ts` with a local tool-registry config contract
- writable scope:
  - `packages/core/src/tools/tool-registry.ts`
  - `packages/core/src/tools/tool-registry.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-12_TOOL_REGISTRY_CONFIG.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - focused `tool-registry` tests fail for slice-introduced reasons
  - touched package build or targeted eslint fails for slice-introduced reasons
  - live madge still shows `tools/tool-registry.ts + config/config.ts` in a
    cycle after the slice
  - the slice edits MCP runtime files, `core/client.ts`, `config/config.ts`, or
    `packages/core/src/agents/generalist-agent.ts`
  - the slice changes tool discovery, tool-call command execution, sandbox
    preparation, active-tool filtering, plan-mode schema text, MCP qualified
    names, or alias behavior

## Candidate Analysis

Fresh clean-tree rerank after the LocalLiteRt client config slice:

- command: `npm run docs:rerank-circular -- --top 25`
- result: `2` live madge cycles.
- remaining cycles:
  - `config/config.ts -> core/client.ts`
  - `config/config.ts -> tools/mcp-client-manager.ts -> tools/mcp-client.ts -> tools/tool-registry.ts`

Target probe:

- command:
  `npm run docs:rerank-circular -- --target config/config.ts+core/client.ts --target config/config.ts+tools/mcp-client-manager.ts --target tools/mcp-client-manager.ts+tools/mcp-client.ts --target tools/mcp-client.ts+tools/tool-registry.ts --target tools/tool-registry.ts+config/config.ts --top 25`
- result: `2` live madge cycles.
- `tools/tool-registry.ts + config/config.ts`: `matchingCount: 1`.
- `config/config.ts + core/client.ts`: `matchingCount: 1`.

Rationale:

- `core/client.ts` is still a broad runtime owner with many config, telemetry,
  retry, fallback, hook, and chat dependencies.
- `tools/tool-registry.ts` imports concrete `Config` for registry-owned
  operations only: discovered tool commands, sandbox preparation, exclude-tool
  filtering, topic narration, plan-mode approval/storage, and main-agent tool
  selection.
- A local structural contract in `tool-registry.ts` should remove the
  `tool-registry.ts -> config/config.ts` edge without changing MCP runtime
  behavior.

## Fix Plan

1. Add a local `ToolRegistryConfig` contract in `tools/tool-registry.ts` with
   only the methods/properties used by `ToolRegistry`, `DiscoveredTool`, and
   `DiscoveredToolInvocation`.
2. Replace concrete `Config` constructor/property types in `ToolRegistry`,
   `DiscoveredTool`, and `DiscoveredToolInvocation` with that local contract.
3. Update `tool-registry.test.ts` mock typing to use the local contract.
4. Verify focused tests, build, eslint, circular advisory, and zero-match
   evidence for `tools/tool-registry.ts + config/config.ts`.

## Next Step

- Implement and validate the `ToolRegistryConfig` slice, then commit and rerank
  from a clean tree.

## Validation

- validated for current tool registry config handoff:
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/tools/tool-registry.test.ts --coverage.enabled=false`
    - result: `30 passed`
  - `npm --workspace @google/gemini-cli-core run build`
    - result: `exit 0`
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/tools/tool-registry.ts src/tools/tool-registry.test.ts`
    - result: `exit 0`
  - skipped circular import advisory command plus new-cycle metric: no
    `check-circular-imports` baseline delta check was run for this slice because
    this slice scope is a single-target proofing workflow.
  - `npm run docs:rerank-circular -- --target tools/tool-registry.ts+config/config.ts`
    - result: `cycleCount=1` and `0 new cycles beyond baseline` for the targeted
      probe
    - helper-name circular evidence: `tools/tool-registry.ts + config/config.ts`
      -> `matchingCycles: []`
  - `npm run docs:rerank-circular -- --target tools/tool-registry.ts`
    - helper-name circular evidence: `tools/tool-registry.ts` ->
      `matchingCycles: []`

## What Changed

- Added a local `ToolRegistryConfig` interface in
  `packages/core/src/tools/tool-registry.ts` and replaced concrete `Config`
  constructor/property usage in `ToolRegistry`, `DiscoveredTool`, and
  `DiscoveredToolInvocation` with that contract.
- Kept behavior-preserving calls to tool discovery, execution, filtering, and
  plan-mode shaping intact by delegating through the local contract.

## Outcome

- pass.

## Open Issues

- `core/client.ts + config/config.ts` remains the other live cycle before this
  slice.
- After this slice, the remaining cycle is expected to be the broader
  `core/client.ts` runtime/config seam.
