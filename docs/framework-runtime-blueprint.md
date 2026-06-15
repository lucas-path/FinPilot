# Framework Runtime Blueprint

This document defines the repeatable architecture for building websites with the FinPilot semantic runtime pattern.

## Request Flow

1. Normalize intent
2. Read full-page schema cache
3. On page-cache miss, generate planner draft
4. Assemble from fragment cache using deterministic fragment keys
5. Hydrate only fragment misses via workflows
6. Persist fragment results
7. Persist full-page schema
8. Render with ordered progressive batches

## Cache Layers

- Layer 1: Page schema cache (`schema:intent:*`)
- Layer 2: Fragment cache (`fragment:<component>:<hash>`)
- Layer 3: Workflow data hydration for misses

## Fragment Key Inputs

- normalized intent
- component type
- workflow name
- canonical component props
- content version

## Invalidations

Use `CONTENT_VERSION` to roll forward fragment keys when major content/model contracts change.

## Scaling Guidance

- Keep components constrained and contract-validated.
- Keep workflows deterministic.
- Add new domains by adding section configs and content/workflows, not by changing runtime semantics.
- Use admin metrics to tune hit rates and p95 latency.

## Repeatability Checklist

1. Define component registry
2. Define planner contract
3. Define section configuration source of truth
4. Implement workflows
5. Enable page+fragment cache
6. Enable admin telemetry
7. Validate with build/audit/compose config
