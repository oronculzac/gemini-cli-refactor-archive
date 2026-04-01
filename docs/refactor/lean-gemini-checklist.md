# Lean Gemini Refactor Checklist

## Core direction

- keep package split as the target architecture
- extract before deleting
- keep auth abstraction intact
- keep policy, trust, and sandbox behavior intact
- keep project-scoped config intact until intentionally narrowed

## Early extraction order

1. shared contracts inside and around `packages/core`
2. model and auth boundaries
3. runtime orchestration boundaries
4. built-in tools
5. CLI wiring

## Do not delete first

- OAuth, API key, or Vertex auth paths
- policy engine
- trusted-folder logic
- sandbox support
- MCP and other integrations
- project config loading

## Validation gates

- root build stays green
- touched package build and tests stay green
- smoke checks stay green
- policy and trust checks stay green
- no new circular imports
