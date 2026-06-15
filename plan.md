# Semantic Website MVP - Financial Literacy Platform

## Project Overview

Build a proof-of-concept "Semantic Website" that demonstrates AI-driven UI composition using a constrained component library.

Unlike traditional websites that rely on static routes and predefined pages, this platform will use an LLM planner to dynamically generate page schemas from user intent. The frontend will render those schemas using a fixed component registry.

The objective is to validate the viability of:

* Intent-driven navigation
* Dynamic page composition
* AI-powered UI planning
* Schema-based rendering
* High cache hit rates
* Extremely lightweight hosting requirements

The MVP will be a financial literacy website focused on educational content.

---

# Core Principles

## The LLM Never Generates Code

The model must never output:

* React
* HTML
* CSS
* JavaScript

The model only returns structured JSON schemas.

Example:

```json
{
  "pageType": "investing",
  "components": [
    {
      "type": "Hero",
      "props": {
        "title": "Investing Basics"
      }
    },
    {
      "type": "ArticleList",
      "props": {
        "category": "investing"
      }
    }
  ]
}
```

---

## Components Are Constrained

The system owns all rendering.

The LLM only chooses:

* Component type
* Render order
* Component props
* Workflow selection

The renderer owns:

* Layout
* Styling
* Animation
* State
* Data loading
* Security

---

# Technical Stack

## Frontend

* Next.js (App Router)
* React
* TypeScript

## UI

* TailwindCSS
* shadcn/ui
* Framer Motion

## AI

* Vercel AI SDK
* Groq Llama Instant 8B (planner model)

## Cache

* Upstash Redis

## Content

Initial MVP:

* Markdown files

Future:

* Sanity
* Contentful
* Strapi

## Hosting

Target architecture:

* Vercel
* Cloudflare
* Fully serverless

---

# Architecture

```text
User
 │
 ▼
Intent Layer
 │
 ▼
Cache Lookup
 │
 ├─ HIT → Return Cached Schema
 │
 └─ MISS
        │
        ▼
      Planner
        │
        ▼
     LLM 8B
        │
        ▼
    Page Schema
        │
        ▼
      Cache
        │
        ▼
   Component Renderer
        │
        ▼
      Website
```

---

# Initial Website Scope

Topics:

* Budgeting
* Saving
* Investing
* Retirement
* Debt Reduction
* Emergency Funds
* Compound Interest

---

# Site Structure

The website should contain:

## Navbar

Items:

* Home
* Investing
* Saving
* Retirement
* Budgeting

Navbar interactions should trigger intent generation rather than route changes.

---

## Chat / Search Interface

User can type:

* How do ETFs work?
* How should I start investing?
* What is an emergency fund?

The planner converts these into semantic intents.

---

## Dynamic Content Area

The entire page body is rendered from schemas.

No static pages should exist.

---

# Route Strategy

The MVP should attempt to operate from a single route.

Example:

```text
/
```

Optional:

```text
/?intent=investing
/?intent=retirement
```

No dedicated pages such as:

```text
/retirement
/investing
/budgeting
```

should be required.

---

# Folder Structure

```text
app/
├── page.tsx
├── api/
│   └── plan/
│       └── route.ts

components/
├── registry/
│   ├── Hero.tsx
│   ├── FeatureGrid.tsx
│   ├── ArticleList.tsx
│   ├── FAQ.tsx
│   ├── Calculator.tsx
│   ├── CTA.tsx
│   └── Timeline.tsx

lib/
├── planner/
├── workflows/
├── renderer/
├── cache/
├── content/

content/
├── investing.md
├── budgeting.md
├── retirement.md
├── saving.md
```

---

# Component Registry

Create a central registry.

Example:

```ts
export const registry = {
  Hero,
  FeatureGrid,
  ArticleList,
  FAQ,
  Calculator,
  CTA,
  Timeline,
};
```

The renderer should dynamically resolve component types.

---

# Initial Components

## Hero

Properties:

* title
* subtitle
* cta

---

## FeatureGrid

Properties:

* heading
* items

---

## ArticleList

Properties:

* category

Loads content via workflow.

---

## FAQ

Properties:

* category

Loads FAQ content.

---

## Calculator

Properties:

* calculatorType

Initial support:

* compoundInterest
* retirement
* savingsGoal

---

## CTA

Properties:

* title
* description
* buttonText

---

## Timeline

Properties:

* milestones

---

# Renderer

Build a schema renderer.

Example:

```tsx
schema.components.map((component) => {
  const Component = registry[component.type];

  return (
    <Component
      key={id}
      {...component.props}
    />
  );
});
```

Unknown components should fail safely.

---

# Animation Layer

All components should support:

```tsx
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
>
```

Render top-down progressively.

Goal:

Create the feeling that the page is being assembled.

---

# Content System

Store educational content as markdown.

Example:

```md
---
title: Investing Basics
category: investing
difficulty: beginner
---

Content here...
```

---

# Workflow Registry

Create deterministic workflows.

Example:

```ts
export const workflows = {
  getArticles,
  getFaqs,
  getCalculator,
};
```

The model may select workflows.

The model must never create workflows.

---

# Planner Service

Endpoint:

```text
POST /api/plan
```

Input:

```json
{
  "intent": "investing"
}
```

Output:

```json
{
  "pageType": "investing",
  "components": [...]
}
```

---

# Planner Prompt

Provide the model with:

## Available Components

* Hero
* FeatureGrid
* ArticleList
* FAQ
* Calculator
* CTA
* Timeline

## Available Workflows

* getArticles
* getFaqs
* getCalculator

Require:

* JSON output only
* No markdown
* No code
* No free-form text

---

# Intent Layer

Normalize user requests into semantic intents.

Examples:

```text
How do ETFs work?
```

↓

```text
intent:investing_beginner
```

---

```text
How much should I save?
```

↓

```text
intent:savings_basics
```

---

```text
Can I retire at 60?
```

↓

```text
intent:retirement_planning
```

---

# Cache Strategy

Before invoking the model:

1. Normalize intent
2. Check cache

Example key:

```text
schema:intent:investing_beginner
```

If found:

Return cached schema.

No model call.

---

# Caching Objectives

Target:

* > 90% cache hit rate
* Planner only runs for unknown intents

---

# Future Personalization

Phase 2

Add user profiles.

Example:

```json
{
  "age": 45,
  "goal": "retirement",
  "riskTolerance": "low"
}
```

Planner may adapt page schemas accordingly.

---

# Future Agent Workflows

Phase 3

Support:

* Retirement projections
* Savings forecasts
* Risk assessments

Planner selects workflows and components.

Workflows generate structured data.

Components visualize results.

---

# Performance Targets

## Initial Load

< 2 seconds

## Cached Render

< 500 ms

## Planner Latency

< 1 second

## Cache Hit Rate

> 90%

## Bundle Size

Target:

< 2 MB application bundle

---

# Security Requirements

The model must never:

* Execute code
* Generate executable code
* Access secrets
* Call arbitrary APIs

The model may only:

* Select components
* Select workflows
* Populate approved props

---

# MVP Success Criteria

The project is successful if:

1. Only one route is required.
2. No traditional page files exist.
3. All screens render from schemas.
4. Component registry controls rendering.
5. Planner uses a small model (8B class).
6. Cache serves the majority of requests.
7. Website feels dynamic and personalized.
8. Hosting remains fully serverless.
9. The architecture can later be extracted into a reusable framework.

---

# Long-Term Vision

Transform websites from:

```text
URL
 ↓
Page
```

Into:

```text
Intent
 ↓
Planner
 ↓
Schema
 ↓
Component Graph
 ↓
Experience
```

The final framework should evolve into a reusable "Semantic Application Runtime" capable of powering websites, portals, dashboards, SaaS products, and customer-facing applications using intent-driven UI composition.
