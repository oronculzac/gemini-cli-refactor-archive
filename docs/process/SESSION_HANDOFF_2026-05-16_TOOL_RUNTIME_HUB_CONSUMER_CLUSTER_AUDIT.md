# Session Handoff: Tool Runtime Hub Consumer Cluster Audit

## Current Slice

Audit the remaining `tools.ts` runtime-hub consumer clusters as one grouped pass
after the execution-options lane closed.

## Status

Active. Grouped process-only audit selected; no product files are writable in
this slice.

## Context

The tool execution-options lane now has a protocol contract and a grouped
consumer sweep decision. The remaining pressure is not another `ExecuteOptions`
seam; `tools.ts` still owns high-fan-in runtime exports such as
`BaseToolInvocation`, `BaseDeclarativeTool`, `DeclarativeTool`, and `isTool`.
Earlier one-export attempts were blocked or produced cycles, so the next useful
step is a grouped consumer-cluster audit rather than another small helper split.

This slice should classify direct runtime-hub consumers by cluster and identify
whether one grouped product slice can remove a cluster from `tools.ts`, or
whether the lane should stop until broader runtime ownership changes are
planned.

This advances the Pi-aligned tool contract/runtime boundary and
extension/tool-registration boundary while preserving shell, hook, confirmation,
sandbox, policy, trust, MCP, browser/IDE, config, package-public, and CLI
behavior.

## Goal

Build a current grouped map of `tools.ts` runtime-hub consumers and decide
whether a grouped, behavior-preserving follow-up exists. Prefer clusters over
micro-slices.

## Allowed Product Scope

Read-only product context only:

- `packages/core/src/tools/tools.ts`
- `packages/core/src/tools/base-tool-invocation.ts`
- `packages/core/src/protocol/tool-declarative-contract.ts`
- `packages/core/src/tools/tool-registry.ts`
- `packages/core/src/test-utils/mock-tool.ts`
- `packages/core/src/agents/subagent-tool.ts`
- `packages/core/src/agents/subagent-tool-wrapper.ts`
- `packages/core/src/agents/browser/analyzeScreenshot.ts`
- `packages/core/src/agents/browser/mcpToolWrapper.ts`
- `packages/core/src/tools/memoryTool.ts`
- `packages/core/src/tools/modifiable-tool.ts`
- representative built-in tool files found by the hub map

No product file is writable in this slice.

## Allowed Process Scope

- `docs/process/ACTIVE_SLICE_SCOPE.json`
- `docs/process/CURRENT_SLICE.md`
- `docs/process/GIT_PREFLIGHT.md`
- `docs/process/NEXT_SESSION_PROMPT.md`
- `docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md`

## Explicit Non-Scope

Do not edit product code in this slice.

Do not move `BaseToolInvocation`, `BaseDeclarativeTool`, `DeclarativeTool`,
`isTool`, tool registry behavior, shell behavior, hook behavior, confirmation
behavior, sandbox behavior, policy/trust behavior, MCP behavior, browser/IDE
behavior, config/index behavior, package-public exports, or CLI behavior.

Do not add dependencies through `config.ts` or `index.ts`, and do not touch
auth, package management, package split behavior, or protected autoresearch
surfaces.

## Required Implementation Notes

- Generate the current tools hub import map.
- Classify direct importers into grouped clusters, for example:
  - built-in tools,
  - agent/browser wrappers,
  - subagent runtime,
  - registry/contribution paths,
  - test utilities/tests,
  - memory/modifiable-tool coupling.
- For each cluster, record which runtime-owned exports are used and why a direct
  move is safe or unsafe.
- Prefer a grouped follow-up that removes a coherent cluster from the broad hub
  over any one-file alias or helper-only edit.
- If every cluster is blocked by `config.ts`, `index.ts`, MCP, policy/trust,
  browser, or package-public compatibility, stop and record that decision.

## Discard Criteria

Discard any follow-up product edit if:

- circular imports increase above baseline
- the proposed slice requires new dependency flow through `config.ts` or
  `index.ts`
- package-public compatibility would break
- MCP, browser/IDE, shell, scheduler, hook, confirmation, sandbox, policy,
  trust, config, or CLI behavior would change
- the implementation would be a broad runtime rewrite rather than one grouped,
  reviewable cluster
- the proposal is only another micro-slice around one small helper without
  reducing a cluster

## Required Validation

Run after recording the grouped audit decision:

```bash
node scripts/autoresearch/eval/map-tools-hub.js
npm run build --workspace @google/gemini-cli-core
npm run autoresearch:eval:circular
npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target agents/subagent-tool.ts --target test-utils/mock-tool.ts --target agents/browser/mcpToolWrapper.ts --target tools/memoryTool.ts --top 25
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
```

Validation evidence must include `0 new cycles beyond baseline` or the exact
new-cycle metric if it differs, plus per-target `matchingCount: 0`,
`matchingCycles: []` evidence for the rerank targets.

## Process Closeout

After the grouped audit decision, update:

- `## What Changed`
- `## Validation`
- `## Workflow Friction`
- `## Outcome`
- `## Open Issues`
- `## Next Step`

Then sync process docs:

```bash
npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
```

Stage only scoped process files and run:

```bash
npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md
```

Suggested commit message if validated:

```bash
docs(process): audit tool runtime hub consumer clusters
```

## What Changed

Not started.

## Validation

Not run yet for this slice.

## Workflow Friction

Not started.

## Outcome

Not started.

## Open Issues

The next decision must avoid micro-slices. Either define one grouped,
behavior-preserving product cluster or stop the runtime-hub lane until a broader
redesign is explicitly scoped.

## Next Step

Run `docs/process/NEXT_SESSION_PROMPT.md continue` to execute the grouped
process-only runtime-hub consumer cluster audit, then decide whether one grouped
product follow-up is safe.
