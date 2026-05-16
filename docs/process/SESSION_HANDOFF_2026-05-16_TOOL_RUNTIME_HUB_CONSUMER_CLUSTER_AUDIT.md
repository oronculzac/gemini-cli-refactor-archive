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

Completed grouped read-only audit of direct `tools.ts` consumers and captured
one fresh import-map snapshot.

Clusters identified from `node scripts/autoresearch/eval/map-tools-hub.js`:

- Built-in tools cluster: `tools/*.ts` plus `tools/topicTool.ts`,
  `tools/trackerTools.ts`, `tools/edit.ts`, and related built-ins (18+ files
  total) import `BaseDeclarativeTool` and/or `BaseToolInvocation`.
- Agent/browser wrapper cluster: `agents/browser/analyzeScreenshot.ts`,
  `agents/browser/browserAgentInvocation.ts`,
  `agents/browser/mcpToolWrapper.ts`, `agents/local-invocation.ts`,
  `agents/remote-invocation.ts` using `BaseToolInvocation` and `DeclarativeTool`
  (where applicable).
- Subagent runtime cluster: `agents/subagent-tool.ts`,
  `agents/subagent-tool-wrapper.ts`, `agents/subagent-tool.test.ts` using
  `BaseDeclarativeTool`, `BaseToolInvocation`, and `isTool`.
- Registry/utility/test cluster: `tools/tool-registry.ts`,
  `utils/tool-utils.ts`, `test-utils/mock-tool.ts`, `tools/tools.test.ts`,
  `tools/message-bus-integration.test.ts` using `BaseDeclarativeTool`,
  `BaseToolInvocation`, `DeclarativeTool`, and `isTool`.
- Memory/modifiable cluster: `tools/memoryTool.ts` and
  `tools/memory-invocation.ts` consume core exports.
- Additional direct consumers: `core/coreToolHookTriggers.test.ts` plus
  `agents/browser/analyzeScreenshot.ts` and `agents/browser/mcpToolWrapper.ts`,
  `tools/tool-registry.ts`.

Decision: no safe grouped product follow-up is open from this slice. Any
plausible cluster removal would touch blocked seams (CLI/package-public
compatibility, browser/MCP, shell/hook/confirmation behavior,
policy/trust/sandbox) or require broad runtime rewrites, so the lane is paused
pending broader ownership redesign.

## Validation

- validated for current `Tool Runtime Hub Consumer Cluster Audit`:
  - `node scripts/autoresearch/eval/map-tools-hub.js`
    - Hub: `packages/core/src/tools/tools.ts`
    - Export count: 49
    - Direct importing files: 36
    - Direct consumers with hub importers: `BaseToolInvocation` (`value` 33,
      `files=33`) and `isTool` (`value` 2).
  - `npm run build --workspace @google/gemini-cli-core`
    - passed.
  - `npm run build --workspace @google/gemini-cli-a2a-server`
    - passed.
  - `npm run autoresearch:eval:circular`
    - passed with `0 new cycles beyond baseline`
      (`PASS: no circular imports found.`).
  - `npm run docs:rerank-circular -- --target tools/tools.ts --target tools/tool-registry.ts --target agents/subagent-tool.ts --target test-utils/mock-tool.ts --target agents/browser/mcpToolWrapper.ts --target tools/memoryTool.ts --top 25`
    - `cycleCount: 0` (`0 new cycles beyond baseline`)
    - `tools/tools.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `tools/tool-registry.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `agents/subagent-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `test-utils/mock-tool.ts`: `matchingCount: 0`, `matchingCycles: []`
    - `agents/browser/mcpToolWrapper.ts`: `matchingCount: 0`,
      `matchingCycles: []`
    - `tools/memoryTool.ts`: `matchingCount: 0`, `matchingCycles: []`
  - `npm run docs:current-slice -- --check --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md`
    - passed.
  - `npm run docs:close-slice -- --json --dirty --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md`
    - passed.
  - `npm run docs:pre-commit-slice -- --staged --handoff docs/process/SESSION_HANDOFF_2026-05-16_TOOL_RUNTIME_HUB_CONSUMER_CLUSTER_AUDIT.md`
    - passed.
  - targeted eslint was not applicable: process-only docs audit, no
    product/package files were edited.
  - helper-name circular evidence skipped: no new helper/source file was added.

## Workflow Friction

No workflow blockers beyond scope policy.

- Targeted eslint was intentionally not run because this slice is process-only
  and no product/package files were edited.

## Outcome

Slice completed as process-only audit.

- Runtime-hub map status: 36 direct importers from `tools.ts` (current read-only
  scan).
- `npm run autoresearch:eval:circular` result:
  `PASS: no circular imports found.` Interpreted as
  `0 new cycles beyond baseline`.
- `docs:rerank-circular` output includes per-target zero matches:
  `matchingCount: 0` and `matchingCycles: []` for all requested targets.

Outcome decision: stop runtime-hub extraction lane at this seam and defer to a
broader boundary/ownership redesign for grouped behavior-preserving consumer
extraction.

## Open Issues

The next decision must avoid micro-slices. Either define a clearly scoped broad
ownership seam that can safely re-home one of the identified clusters, or
explicitly park this lane until such a redesign is approved.

## Next Step

Close out this slice and move to the next planned refactor lane:

- update any handoff/changelog expectations for this stop decision,
- then continue with the next `NEXT_SESSION_PROMPT.md` in the active branch
  plan.
