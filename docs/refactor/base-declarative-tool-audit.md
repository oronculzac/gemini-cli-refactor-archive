# BaseDeclarativeTool Audit

## Purpose

Assess whether `BaseDeclarativeTool` is a viable next runtime slice after the
contract-cleanup phase, without repeating the failed `isTool`, `ExecuteOptions`,
or naive `BaseToolInvocation` extractions.

## Summary

`BaseDeclarativeTool` is a better candidate than `BaseToolInvocation`, but it
still should not be moved blindly.

Reason:

- it is widely consumed across built-in tools and agent wrappers
- its own logic is comparatively small
- its behavior sits directly on top of `DeclarativeTool`, which still owns more
  runtime surface than the base class itself

Practical implication:

- the best next step is not "move `BaseDeclarativeTool` to another file"
- the best next step is to isolate a smaller seam inside the
  `DeclarativeTool`/`BaseDeclarativeTool` pair first

## Current Consumers

Direct imports of `BaseDeclarativeTool` currently include:

- built-in tools such as `read-file`, `read-many-files`, `shell`, `edit`,
  `write-file`, `web-fetch`, `web-search`, `glob`, `grep`, `ls`, and tracker
  tools
- agent wrappers such as `SubagentToolWrapper` and `SubagentTool`
- registry/test utilities such as `tool-registry.ts` and `mock-tool.ts`

This means any move must preserve:

- constructor semantics
- `build()` behavior
- schema validation behavior
- invocation creation shape

## Responsibility Split

### `DeclarativeTool`

Owns:

- constructor state for name/display/description/kind/schema/message bus
- cloning behavior
- read-only detection via `READ_ONLY_KINDS`
- schema generation
- `wait_for_previous` schema augmentation
- `buildAndExecute`
- `validateBuildAndExecute`

Dependencies visible in `tools.ts`:

- `FunctionDeclaration`
- `Kind` and `READ_ONLY_KINDS`
- `MessageBus`
- `isRecord`
- `ToolParameterSchema`
- `ToolInvocation`
- `ToolLiveOutput` / `ToolResult`
- `ExecuteOptions`
- `ToolErrorType`

### `BaseDeclarativeTool`

Owns:

- `build()`
- `validateToolParams()` using `SchemaValidator`
- `validateToolParamValues()` hook
- `createInvocation()` abstract contract

Dependencies visible in `tools.ts`:

- `SchemaValidator`
- `MessageBus`
- `DeclarativeTool`
- `ToolInvocation`
- `ToolResult`

## Key Observation

`BaseDeclarativeTool` itself is not the heavy part.

The heavier coupling is in `DeclarativeTool`, especially:

- schema shaping
- execution convenience methods
- dependency on `ExecuteOptions`
- dependency on `ToolErrorType`

So a direct file split of `BaseDeclarativeTool` alone is unlikely to buy much
unless the split also avoids dragging `DeclarativeTool` and its dependencies
into a new cycle.

## Ranked Candidate Seams

### 1. Audit `DeclarativeTool` schema augmentation

Potential seam:

- `isParameterSchema`
- `addWaitForPreviousParameter`
- `getSchema`

Why it is interesting:

- relatively self-contained behavior
- no message-bus behavior
- no scheduler or policy behavior

Risk:

- still depends on `FunctionDeclaration`, `ToolParameterSchema`, and schema
  helper logic

Assessment:

- best next code seam to inspect

### 2. Audit `BaseDeclarativeTool` validation path

Potential seam:

- `validateToolParams()`
- `validateToolParamValues()`

Why it is interesting:

- clear separation between schema validation and invocation creation
- may allow a helper-level extraction rather than a class move

Risk:

- tied to `DeclarativeTool.schema.parametersJsonSchema`

Assessment:

- second-best code seam to inspect

### 3. Avoid direct `buildAndExecute` / `validateBuildAndExecute` extraction for now

Reason:

- they pull `ToolErrorType`, `ToolResult`, and `ExecuteOptions` into the seam
- recent `ExecuteOptions` attempt already showed service-driven cycle pressure

Assessment:

- blocked until a cleaner dependency cut exists

### 4. Avoid `build()` helper extraction for now

Reason:

- a tools-local helper split for `BaseDeclarativeTool.build()` introduced a new
  circular path through `memoryTool -> modifiable-tool -> tools.ts`
- even without moving class ownership, the invocation-wiring path still
  participates in the runtime hub strongly enough to create new graph pressure

Assessment:

- blocked in the current graph

## Recommended Next Slice

If proceeding with runtime work, the smallest plausible slice is:

- keep `BaseDeclarativeTool` and `DeclarativeTool` in `tools.ts`
- extract only the schema augmentation helper path used by
  `DeclarativeTool.getSchema()`
- keep compatibility re-export local to `tools.ts`
- discard immediately on any circular baseline increase

## Do Not Do Next

- direct `BaseDeclarativeTool` file split
- direct `DeclarativeTool` file split
- `BaseDeclarativeTool.build()` helper extraction
- any change that routes through `index.ts`
- any slice that requires touching `config.ts` to compile
