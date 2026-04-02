# External Editor Closed Audit

## Purpose

Audit the remaining event boundary after the failed editor-boundary attempts.

At this point the repeated blocker is no longer just editor module placement. It
is the ownership of `CoreEvent.ExternalEditorClosed`.

## Why This Audit Exists

Three editor-boundary code attempts have already failed and were reverted:

1. thin tools-local `openDiff(...)` adapter
2. scheduler-side launcher injection
3. direct `utils/editor.ts` split

The most recent direct split failed because the extracted diff-launch module
still imported `coreEvents` and emitted `CoreEvent.ExternalEditorClosed`.

## What The Codebase Shows

Current emit sites:

- [utils/editor.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/utils/editor.ts)
  - terminal-editor completion path
  - GUI-editor close path
  - GUI-editor error path
- [oauth2.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/code_assist/oauth2.ts)
  - explicit UI reinitialization after browser auth flow

Current static listener search:

- no in-repo TypeScript listeners were found for
  `CoreEvent.ExternalEditorClosed`
- no `once(...)`, `on(...)`, or direct listener registrations were found in
  `packages/core/src/**`

Interpretation:

- this event is primarily a cross-boundary UI/runtime contract
- it is not a strongly local runtime dependency inside core package code

## Implication

That changes the refactor question.

The hard part is likely not:

- "where should `openDiff(...)` live?"

It is:

- "which module should be responsible for notifying the UI that terminal/editor
  state may need to be refreshed?"

Those are different concerns.

## Ownership Mismatch

`openDiff(...)` currently owns two things:

1. launch/wait behavior for external diff tools
2. UI refresh signaling through `CoreEvent.ExternalEditorClosed`

That coupling is what kept the direct `editor.ts` split from flattening the
graph.

But the OAuth emitter demonstrates that the event is conceptually broader than
just diff launch:

- it signals "the terminal/UI may need re-initialization after an external
  program/browser interaction"

So `openDiff(...)` is probably not the ideal long-term owner of that signal.

## Best Next Design Candidate

The next viable boundary is:

- keep `openDiff(...)` focused on launch/wait behavior
- move `ExternalEditorClosed` emission to a higher owner that already manages
  external interaction lifecycle

Most plausible owners:

### 1. Scheduler confirmation flow

Pros:

- already owns the user-facing external-edit interaction loop
- already handles preferred-editor resolution and confirmation state

Cons:

- a prior scheduler-side launch injection attempt still created a new cycle
- moving emission there must avoid direct reintroduction of the same editor
  import path

### 2. A dedicated external-interaction runtime helper

Pros:

- could own the UI refresh signal consistently for browser auth and diff/editor
  flows
- would separate "launch program" from "notify UI after external interaction"

Cons:

- broader architectural move
- must be kept out of existing config/scheduler/tools cycle paths

### 3. Caller-owned finally blocks around `openDiff(...)`

Pros:

- smallest conceptual change
- makes `openDiff(...)` pure with respect to event emission

Cons:

- multiple callers must coordinate consistent emission behavior
- risks duplicating lifecycle rules unless carefully centralized

## Most Important New Fact

The event has almost no static in-repo coupling on the consumer side.

That means changing its emit ownership is more promising than earlier moves,
because the refactor pressure is on the emitter side only.

## Recommended Next Slice

Do not immediately move the event.

First produce a narrow brief for:

- making `openDiff(...)` pure with respect to `ExternalEditorClosed`
- identifying the smallest caller-owned or helper-owned place to emit the event
  instead

That brief should explicitly compare:

1. caller-owned `finally` emission in editor flows
2. a tiny external-interaction notifier helper
3. a scheduler-owned emission point after modify-with-editor completes

## Do Not Do Next

- retry the direct `editor.ts` split unchanged
- retry the thin adapter unchanged
- retry launcher injection unchanged
- remove `ExternalEditorClosed` outright without proving no UI contract depends
  on it

## Current Recommendation

The next Phase 3 planning deliverable should target `ExternalEditorClosed`
ownership directly.

That is now the narrowest remaining graph-backed seam in the editor path.

Update

- the first emitter-ownership code slice landed successfully
- `openDiff(...)` no longer emits `CoreEvent.ExternalEditorClosed` directly
- modify-with-editor flow now emits that event from
  [confirmation.ts](/C:/Users/Oron%20Culzac/Documents/Codex/gem-cli/packages/core/src/scheduler/confirmation.ts)
  after the external modification flow completes

Validation for the kept slice:

- targeted editor / confirmation / modifiable-tool tests passed
- core workspace build passed
- smoke and security gates passed
- circular baseline remained `271`

Implication:

- the event-ownership seam was real and productive
- the next viable follow-on is to retry the direct `editor.ts` split from this
  flatter baseline, because `openDiff(...)` is now pure with respect to
  `ExternalEditorClosed`

Follow-on result

- that direct split was retried from the flatter baseline and landed
- this confirms the event-emitter ownership was the real blocker for the editor
  module split
