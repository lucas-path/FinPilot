# @finpilot/framework (internal)

Internal package-style framework module used to prepare extraction to a standalone package.

## Rules

- Import this module via package-like aliases:
  - `@finpilot/framework`
  - `@finpilot/framework/backend/providers`
  - `@finpilot/framework/backend/contracts`
  - `@finpilot/framework/backend/validation`
  - `@finpilot/framework/types/schema`
  - `@finpilot/framework/planner/plannerService`
  - `@finpilot/framework/planner/contract`
  - `@finpilot/framework/workflows`
- Do not import app-layer modules (`app/*`, `components/*`) from framework package code.
- Transitional bridges to legacy `lib/*` modules are allowed during migration and will be removed phase-by-phase.

## Validation

- `npm run check:framework-boundary`
- `npm run typecheck:framework`
- `npm run validate:framework`
