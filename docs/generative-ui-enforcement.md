# Generative UI Enforcement

This project enforces model output safety and renderer consistency through layered controls.

## Layers

1. Prompt constraints in lib/planner/prompt.ts
2. Strict draft schema in lib/planner/contract.ts
3. Section-level post processing in lib/planner/plannerService.ts
4. Runtime renderer validation in components/SchemaRenderer.tsx

## Why this matters

- Prevents arbitrary props from leaking into components.
- Prevents invalid workflow bindings.
- Keeps model output compatible with deterministic workflows.
- Ensures unknown or malformed data fails safely in UI.

## Adding a new component

Update all of these files together:

1. lib/types/schema.ts
2. lib/planner/contract.ts
3. components/registry/index.ts
4. New component in components/registry/
5. Any required workflow in lib/workflows/index.ts
6. Prompt contract text in lib/planner/prompt.ts
7. AGENTS.md and README.md
