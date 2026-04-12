# Git Preflight

- refreshed at: `2026-04-12T07:32:07.384Z`
- branch: `codex/refactor/main`
- current HEAD: `8f3635677381f6c30c61068b863db8cefd487e88`
- active handoff:
  [SESSION_HANDOFF_2026-04-10_PROTOCOL.md](/home/tehbobas/Documents/dev/Codex/gem-cli/docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md)

## Working Tree

```text
## codex/refactor/main
 M docs/process/CURRENT_SLICE.md
 M docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md
?? .codex
?? docs/process/GIT_PREFLIGHT.md
?? docs/process/NEXT_SESSION_PROMPT.md
```

## Continue Safely

- keep one writable scope at a time
- if the active diff is not part of the next seam, commit it or discard it
  before switching work
- do not edit protected surfaces such as `results.tsv`, `harness/**`, or
  `docs/refactor/**`
- when `harness/run-config.json` does not match the active package lane, use
  touched-package build/tests plus root build as the default floor and record
  skipped harness checks with rationale in the handoff
- refresh the bootstrap docs after handoff updates with
  `npm run docs:current-slice -- --handoff docs/process/SESSION_HANDOFF_2026-04-10_PROTOCOL.md`
