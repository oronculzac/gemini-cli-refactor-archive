# Runtime Slice Template

## Title

Short runtime slice name:

## Target Export Or Seam

- `packages/core/src/tools/tools.ts` export(s):

## Why This Slice

What graph pressure or coupling is this slice intended to reduce?

## Preconditions

- reviewed `docs/refactor/runtime-hub-map.md`
- ran `node scripts/autoresearch/eval/map-tools-hub.js`
- confirmed the slice does not require auth, sandbox, trust, or config behavior
  changes

## Expected Graph Change

- removed inbound dependency:
- removed outbound dependency:
- new file(s), if any:
- why this should stay cycle-neutral:

## Kill Criteria

- circular import count increases above baseline
- root build or core build fails for reasons outside the slice
- `config.ts` or `index.ts` must be widened to make the slice compile
- the slice starts pulling in auth, policy, trust, sandbox, or MCP behavior

## Validation

- fast checks:
  - `npm run build --workspace @google/gemini-cli-core`
  - `npm run autoresearch:eval:circular`
- targeted tests:
- full kept-slice harness:
  - `npm run build`
  - `npm run autoresearch:smoke:core`
  - `npm run autoresearch:smoke:tools`
  - `npm run autoresearch:security:policy`
  - `npm run autoresearch:security:trust`

## Outcome

- keep or discard:
- reason:
- follow-up candidate:
