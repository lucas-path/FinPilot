# Fragment Caching Strategy

## Why

Fragment caching reduces planner/workflow cost and improves latency by reusing component-level results across intents and pages.

## Source of Truth

- Fragment key generation: `lib/cache/cacheKeys.ts`
- Cache backend adapters: `lib/cache/schemaCache.ts`
- Assembly orchestration: `lib/planner/plannerService.ts`

## Metrics To Watch

- `pageCacheHits`
- `fragmentCacheHits`
- `fragmentCacheMisses`
- `fragmentAssemblies`
- `avgDurationMs`

## Rollout Notes

1. Keep page cache as first read path.
2. Use fragment cache on page misses.
3. Hydrate only misses.
4. Persist both fragment and page cache outputs.

## Future Work

- Prewarm top intents and high-reuse fragments.
- Add background fragment refresh jobs.
- Add fragment dependency graph for selective invalidation.
