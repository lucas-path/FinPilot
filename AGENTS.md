# AGENTS.md

## Purpose

This repository implements an intent-driven semantic UI runtime.
Agents working in this repo must preserve strict planner-to-render contracts so the model can compose pages safely without generating code.

## Non-Negotiable Rules

1. The planner model outputs JSON only.
2. The planner must never output code, markdown, or free text.
3. The planner may only use approved components and workflows.
4. Component props must match the contract in lib/planner/contract.ts.
5. Unknown component types or invalid props must fail safely.
6. Home intent must aggregate topic sections across investing, saving, retirement, and budgeting.
7. CTA and Hero button actions must use structured subcomponent props (actions) and fail safely when invalid.

## Source Of Truth

- Section customization: lib/content/pageSections.ts
- Planner contract and validation: lib/planner/contract.ts
- Planner service orchestration: lib/planner/plannerService.ts
- Planner prompt constraints: lib/planner/prompt.ts
- Renderer guardrails: components/SchemaRenderer.tsx
- Fragment keying: lib/cache/cacheKeys.ts
- Hierarchical cache adapters: lib/cache/schemaCache.ts

## Allowed Components

- Hero
- FeatureGrid
- ArticleList
- FAQ
- Calculator
- CTA
- Timeline
 - SupportChat
 - ContactForm

## Allowed Workflows

- getArticles (ArticleList)
- getFaqs (FAQ)
- getCalculator (Calculator)
 - getSupportAnswers

## Workflow Binding Rules

1. Hero, FeatureGrid, CTA, Timeline must not declare a workflow.
2. ArticleList can only use getArticles.
3. FAQ can only use getFaqs.
4. Calculator can only use getCalculator.
 5. SupportChat can only use getSupportAnswers.
 6. ContactForm must not declare a workflow.

## Change Policy

When adding a component or workflow, update all of the following in the same change:

1. lib/types/schema.ts
2. lib/planner/contract.ts
3. lib/planner/prompt.ts
4. components/registry/index.ts
5. Relevant renderer/workflow implementation
6. README.md

## Validation Checklist

Run these commands before finishing:

1. npm run build
2. npm audit
3. docker compose config

## Security Notes

- Never add execution paths that allow model-generated code.
- Never allow arbitrary external API calls from planner output.
- Keep cache-first flow in place to reduce model execution surface.
