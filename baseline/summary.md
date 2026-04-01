# Verified baseline

Date: 2026-04-01 Upstream commit: 9f76f34049ecc9c97b2cfbaf295a7a1fadfce1b6 Repo
version: 0.36.0-nightly.20260317.2f90b4653 Baseline branch:
`codex/baseline-upstream` Refactor branch: `codex/refactor/main` Node runtime
observed during bootstrap: `v22.17.0` Node version expected by repo: `20.x` via
`.nvmrc`

## Bootstrap verification

- install: pass (`npm install`)
- root build: pass (`npm run build`)
- root test: fail (`npm test`)
- CLI help startup: pass (`node packages/cli/dist/index.js --help`)
- file tool smoke: pass (`npm run autoresearch:smoke:tools`)
- shell tool smoke: pass (`npm run autoresearch:smoke:tools`)
- policy checks: pass (`npm run autoresearch:security:policy`)
- trust checks: pass (`npm run autoresearch:security:trust`)

## Auth matrix

- OAuth smoke: pass (`npm run autoresearch:smoke:auth:oauth`)
- API key smoke: pass (`npm run autoresearch:smoke:auth:apikey`)
- Vertex smoke: pass (`npm run autoresearch:smoke:auth:vertex`)

## Known quirks

- Bootstrap is being performed on Windows PowerShell, so the harness is
  implemented under `scripts/autoresearch/` with Node entrypoints instead of
  bash wrappers.
- Upstream package boundaries are still `core` and `cli`; future `protocol`
  extraction starts from `packages/core`.
- The repo currently expects Node 20, but the machine currently has Node 22
  installed.
- Non-interactive prompt round-trip (`gemini -p ...`) did not run end-to-end
  because local auth is not configured; the CLI prompts for browser auth.
- `npm test` fails on this machine in the upstream baseline due
  platform-specific failures in broad workspace suites (not introduced by
  bootstrap changes), including symlink and sandbox/path-sensitive cases in
  `packages/core`.
