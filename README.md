# FinPilot Semantic Website MVP

Intent-driven financial literacy website where pages are assembled from planner-generated schemas and rendered via a constrained component registry.

## Run locally

```bash
npm install
npm run prisma:migrate
npm run dev:site
```

Run Studio as a separate app (new terminal):

```bash
npm run dev:studio
```

If Studio dependencies are not installed yet:

```bash
npm install --prefix apps/studio
```

Local URLs:

- Site app: `http://localhost:3000`
- Studio app: `http://localhost:3100`

Studio publish flow:

1. Open Studio app (`http://localhost:3100`)
2. Go to Semantic Builder
3. Edit and save a view
4. Click Publish
5. Open `/` with an intent that maps to that view; runtime resolver now prioritizes published Studio views

Backend contract check (uses `BACKEND_API_BASE_URL`):

```bash
npm run validate:backend
```

Quick local backend test without external services:

1. Start site app with `npm run dev:site`
2. Start studio app with `npm run dev:studio`
3. Run backend check from Studio Telemetry (auto-uses `/api/mock-backend` when `BACKEND_API_BASE_URL` is unset)
3. Or run CLI check against mock backend:

```bash
BACKEND_API_BASE_URL=http://localhost:3000/api/mock-backend npm run validate:backend
```

Open `http://localhost:3000`.

Studio app: `http://localhost:3100`

## Environment variables

Copy `.env.example` to `.env.local` and fill what you need:

- `GROQ_API_KEY` for live LLM planning (Groq Llama Instant 8B)
- `REDIS_URL` for local Redis caching (recommended for Docker)
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for persistent cache
- `DATA_PROVIDER` (`local` or `rest`) to select backend data provider
- `BACKEND_API_BASE_URL` (for `DATA_PROVIDER=rest`) to fetch articles/sections/version
- `ADMIN_API_KEY` (optional) to secure admin cache invalidation endpoint
- `SITE_APP_BASE_URL` (Studio app) points Studio proxies to site APIs (default `http://localhost:3000`)
- `SITE_ADMIN_API_KEY` (Studio app, optional) forwards admin auth header to site admin APIs

Without those, the app still works with deterministic planning fallback and in-memory cache.
If `DATABASE_URL` is unset, Prisma defaults are not available and admin config falls back to in-memory behavior.

## Docker

Run the app and Redis together:

```bash
docker compose up --build
```

The app is available on `http://localhost:3000` and uses `redis://redis:6379` internally.

## Studio Telemetry

- Runtime telemetry and operations are now hosted in the separate Studio app (`http://localhost:3100`).
- Studio telemetry console includes load/performance metrics, cache invalidation, backend contract validation, fragment probes, and recent runtime events.
- Studio app proxies telemetry and config APIs to the site runtime endpoints (`/api/admin/*`, `/api/plan`) using `SITE_APP_BASE_URL`.

## Architecture

- Single route: `/`
- Planner endpoint: `POST /api/plan`
- Runtime telemetry source endpoint: `GET /api/admin/metrics` (consumed via Studio app proxy)
- Intent normalization -> Page cache -> Planner draft -> Fragment cache assembly -> Workflow hydration for misses -> Page cache
- All dynamic content rendered from component schemas
- Config loop enabled: admin view config -> runtime view resolver -> schema assembly -> render

## Scalable Runtime Foundation

- Runtime blueprint: `docs/framework-runtime-blueprint.md`
- Fragment caching guide: `docs/fragment-caching.md`
- Deterministic fragment keying: `lib/cache/cacheKeys.ts`
- Cache adapters: `lib/cache/schemaCache.ts`
- Framework-ready entrypoint: `lib/framework/index.ts`
- Studio package entrypoint: `packages/studio/src/index.ts`

### Hierarchical Cache Layers

1. Page schema cache (`schema:intent:*`)
2. Fragment cache (`fragment:<component>:<hash>`)
3. Workflow hydration for misses

### Invalidation Strategy

- Use `CONTENT_VERSION` in `.env.local` to roll fragment keys when content/contracts change.
- Use admin invalidation endpoint for targeted cache clears:
	- `{ "pattern": "all" }`
	- `{ "pattern": "intent", "intent": "investing" }`
	- `{ "pattern": "component", "componentType": "ArticleList" }`
- Keep page section definitions in `lib/content/pageSections.ts` as the customization source of truth.

## Section Customization

- Central page-section data lives in `lib/content/pageSections.ts`
- Customize each page (`investing`, `saving`, `retirement`, `budgeting`) by editing:
	- hero copy
	- hero actions (button subcomponents)
	- feature grid items
	- FAQ entries
	- timeline milestones
	- calculator type
	- CTA content and CTA actions (button subcomponents)
- The home intent is deterministic and aggregates section blocks from every topic page.

## Semantic Config Loop

- Admin Config Studio edits site and view config through:
	- `GET/PUT /api/admin/config/site`
	- `GET /api/admin/config/views`
	- `GET/PUT /api/admin/config/views/[viewId]`
- Runtime resolver (`lib/admin/viewRuntimeResolver.ts`) maps normalized intent to matching view config, applies intent variant ordering, resolves component capabilities + workflows, and composes contract-safe schemas.
- Article detail intents (`article:<slug>`) resolve to the `article_detail` semantic view and load full article content plus related articles.
- Support intents (`support:<query>` or `help:<query>`) resolve to `support_center` and hydrate a chat-style support response with matched FAQs/articles. If no match is found, a `ContactForm` component is injected as fallback.

## Internal Framework Package Mode

- The repository now includes an internal package-style framework module at `packages/framework` to mirror external package usage patterns before extraction.
- Use `@finpilot/framework` path imports (and subpaths like `@finpilot/framework/backend/validation`) for new framework consumers.
- Semantic Studio is also package-scoped at `packages/studio` and consumed via `@finpilot/studio` to keep builder code separated from app-level components.
- Transitional compatibility is maintained while migrations continue from legacy `lib/framework/*` imports.
- Run `npm run validate:framework` to enforce framework import boundaries and package-level type safety.

## Generative UI Enforcement

- Repo-wide agent rules: `AGENTS.md`
- Strict planner contract: `lib/planner/contract.ts`
- Enforcement guide: `docs/generative-ui-enforcement.md`
- Runtime renderer guard validates component payloads before rendering.
