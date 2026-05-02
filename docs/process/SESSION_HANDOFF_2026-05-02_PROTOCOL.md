# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Archived detailed history:

- [SESSION_HANDOFF_2026-04-30_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-30_PROTOCOL.md)

## Current Slice

- branch: `codex/refactor/main`
- active correction slice: stabilize the config decomposition checkpoint and
  keep newly extracted config type leaves out of circular-import paths
- trigger: commit `23387a2f0`
  (`refactor(core): decompose config.ts into types.ts and schema.ts`) existed,
  but its reported validation was inaccurate: the core package build failed and
  circular advisory worsened
- writable scope used in practice:
  [config.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/config.ts),
  [types.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/types.ts),
  [mcpTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/mcpTypes.ts),
  [sandboxTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/sandboxTypes.ts),
  [authType.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/authType.ts),
  [types.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/billing/types.ts),
  [types.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/code_assist/experiments/types.ts),
  [oauthTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/mcp/oauthTypes.ts),
  [outputFormat.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/output/outputFormat.ts),
  and direct import consumers

## What Changed

- [authType.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/core/authType.ts)
  now owns `AuthType`; `contentGenerator.ts` imports and re-exports it for
  public API compatibility
- [types.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/billing/types.ts)
  now owns `OverageStrategy`; `billing.ts` re-exports the type
- [types.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/code_assist/experiments/types.ts)
  now owns the `Experiments` interface; `experiments.ts` re-exports it
- [mcpTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/mcpTypes.ts)
  now owns `MCPServerConfig`, `MCPServerConfigExtension`, and
  `AuthProviderType`, so MCP config consumers do not import the heavy
  `config.ts` class hub
- [oauthTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/mcp/oauthTypes.ts)
  now owns `MCPOAuthConfig`; `oauth-provider.ts` and `index.ts` re-export it for
  compatibility without forcing config type leaves through OAuth provider
  runtime code
- [sandboxTypes.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/config/sandboxTypes.ts)
  now owns `SandboxConfig`, avoiding sandbox services importing back through
  `config/types.ts`
- [outputFormat.ts](/home/tehbobas/Documents/dev/Codex/gem-cli/packages/core/src/output/outputFormat.ts)
  now owns `OutputFormat`, avoiding config and telemetry type imports through
  `output/types.ts`
- direct consumers in agents, MCP, code assist, telemetry, output, sandbox, and
  tool modules now import the narrower leaves while preserving existing public
  exports from `config.ts`, `contentGenerator.ts`, `billing.ts`,
  `oauth-provider.ts`, and `output/types.ts`

## Validation

- passed:
  - `npm --workspace @google/gemini-cli-core exec -- eslint src/config/config.ts src/config/types.ts src/config/schema.ts src/config/mcpTypes.ts src/config/sandboxTypes.ts src/core/authType.ts src/billing/types.ts src/billing/billing.ts src/core/contentGenerator.ts src/code_assist/experiments/types.ts src/code_assist/experiments/experiments.ts src/agents/types.ts src/code_assist/types.ts src/tools/mcp-client.ts src/tools/mcp-client-manager.ts src/code_assist/admin/mcpUtils.ts src/agents/agentLoader.ts src/mcp/google-auth-provider.ts src/mcp/sa-impersonation-provider.ts src/mcp/oauth-provider.ts src/mcp/oauth-utils.ts src/mcp/oauthTypes.ts src/index.ts src/output/types.ts src/output/outputFormat.ts src/services/sandboxManagerFactory.ts src/services/shellExecutionService.ts src/telemetry/types.ts`
  - `npm --workspace @google/gemini-cli-core exec -- vitest run src/config/config.test.ts --coverage.enabled=false`
    passed with `200` tests
  - `npm run build -w @google/gemini-cli-core`
  - live madge helper check returned `{"cycleCount":367,"matchingCycles":[]}`
    for
    `config/mcpTypes|config/sandboxTypes|mcp/oauthTypes|output/outputFormat|core/authType|billing/types|code_assist/experiments/types`
- advisory:
  - `npm run autoresearch:eval:circular` still fails against the frozen
    baseline, but the new cycle count is now `262`, an improvement over the
    previously reported accepted profile of `278`/`279` and the broken config
    split state of `299` to `327`
- skipped:
  - full root test suite; this was a build/type/circular correction slice

## Outcome

- decision: keep
- rationale: the correction restores package build stability, keeps public API
  compatibility, and makes the newly introduced config helper modules cycle-free
  by live helper evidence

## Open Issues

- circular advisory remains non-passing overall (`262` new cycles beyond the
  frozen baseline); treat that as a known branch-level refactor target, not as a
  reason to block the corrected config leaf split
- `.artifacts/autoresearch/**` files are generated advisory sidecars and should
  stay unstaged unless a future task explicitly owns them

## Next Step

- perform a targeted circular-anchor rerank before editing; prefer a small
  behavior-preserving leaf extraction that reduces the known `262` circular
  advisory count without crossing into protected auth, policy, trust, sandbox,
  or MCP runtime behavior
- avoid routing model-resolution, `glob.ts`, `sessionSummaryService.ts`, and
  `retry.ts` unless their blockers are fixed
