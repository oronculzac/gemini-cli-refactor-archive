# Session Handoff

Preferred compact entrypoint for the next session:

- [CURRENT_SLICE.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/CURRENT_SLICE.md)

Previous handoff:

- [SESSION_HANDOFF_2026-05-05_CONTEXT_MANAGER_CONFIG.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-05-05_CONTEXT_MANAGER_CONFIG.md)

## Current Slice

- branch: `codex/refactor/main`
- active product repair slice: retarget `tool-names.ts` MCP helper imports from
  `mcp-tool.ts` to the existing zero-cycle `mcp-utils.ts` leaf
- writable scope:
  - `packages/core/src/tools/tool-names.ts`
  - `packages/core/src/tools/tool-names.test.ts`
  - `docs/process/SESSION_HANDOFF_2026-05-05_TOOL_NAMES_MCP_UTILS.md`
  - `docs/process/ACTIVE_SLICE_SCOPE.json`
  - `docs/process/CURRENT_SLICE.md`
  - `docs/process/GIT_PREFLIGHT.md`
  - `docs/process/NEXT_SESSION_PROMPT.md`
- discard criteria:
  - `tool-names.test.ts` fails
  - touched package build fails
  - targeted eslint fails
  - strict live madge still shows `tools/tool-names.ts + tools/mcp-tool.ts`
    together in any cycle
  - the slice needs product changes outside `tool-names.ts` and its direct test

## Candidate Analysis (2026-05-05 Rerank)

Live circular eval on 2026-05-05 after the ContextManagerConfig commit: 82 new
cycles beyond baseline.

### Remaining direct 2-node cycles

From madge analysis against
`scripts/autoresearch/eval/circular-baseline-core-src.txt`:

| Cycle                                          | Complexity | Notes                                   |
| ---------------------------------------------- | ---------- | --------------------------------------- |
| `config/config.ts ↔ tools/edit.ts`            | High       | LLM correction, IDE diff, path policy   |
| `config/config.ts ↔ tools/write-file.ts`      | High       | LLM correction, IDE diff, path policy   |
| `config/config.ts ↔ utils/extensionLoader.ts` | High       | extension lifecycle, MCP, hooks, memory |

### Candidate chosen: `tool-names.ts → mcp-tool.ts`

The direct `Config` pairs remain risky. A lower-risk systemic edge is available:
`packages/core/src/tools/tool-names.ts` imports `isMcpToolName`,
`parseMcpToolName`, and `MCP_TOOL_PREFIX` from `mcp-tool.ts`.

Those helpers already live in the zero-cycle leaf
`packages/core/src/tools/mcp-utils.ts`, and `mcp-tool.ts` re-exports them for
compatibility. Retargeting `tool-names.ts` directly to `mcp-utils.ts` should
remove a runtime edge from the tool-name constants/validation module into the
full MCP tool runtime.

### Cycle evidence

Strict live madge with type imports included reported:

- `tools/tool-names.ts + tools/mcp-tool.ts`: `matchingCount=48`
- `tools/tool-names.ts + agents/agentLoader.ts`: `matchingCount=40`
- `tools/mcp-utils.ts`: `matchingCycles=[]`

### Fix plan

1. Update only the late import in `packages/core/src/tools/tool-names.ts`:
   import `isMcpToolName`, `parseMcpToolName`, and `MCP_TOOL_PREFIX` from
   `./mcp-utils.js` instead of `./mcp-tool.js`.
2. Run the focused tool-name validation test.
3. Run touched package build and targeted eslint.
4. Run `npm run autoresearch:eval:circular`.
5. Run strict live madge target checks for:
   - `tools/tool-names.ts + tools/mcp-tool.ts`
   - `tools/mcp-utils.ts`

## Validation

- validated for current ToolNamesMcpUtils preparation slice:
  - focused test: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - touched package build: not run; skipped because this commit only records the
    next slice scope and rerank evidence, with no product code changes.
  - targeted eslint: not run; skipped because this commit only records the next
    slice scope and rerank evidence, with no product code changes.
  - circular advisory: `npm run autoresearch:eval:circular` exited 1 with
    `82 new circular import cycle(s) detected beyond baseline`.
  - helper-name circular evidence: skipped; no new helper/source file is planned
    for this slice.
  - target-cycle evidence for `tools/tool-names.ts + tools/mcp-tool.ts`: strict
    live madge target check currently reports `matchingCount=48`; run after the
    import retarget and record `matchingCycles: []`.

## What Changed

- Recorded the `tool-names.ts` MCP utility import retarget as the next active
  scoped slice.
- Previous product slice committed at `f02e420c1`.

## Outcome

- Baseline going into the next slice: 82 new cycles beyond baseline.
- Expected: remove the `tool-names.ts → mcp-tool.ts` edge without touching MCP
  behavior or public re-exports.

## Open Issues

- This is an import-retarget slice only. Do not edit `mcp-tool.ts`,
  `mcp-utils.ts`, MCP client behavior, policy, confirmation bus, agent loading,
  or runtime tool registration unless the focused test/build proves the tiny
  import change is impossible.

## Next Step

- Retarget the `tool-names.ts` MCP helper import to `mcp-utils.ts`, validate,
  close the slice, commit, then rerank from the clean tree.
