export type PlanEvent = {
  id: string;
  timestamp: string;
  rawIntent: string;
  normalizedIntent: string;
  source: "page-cache" | "fragment-cache" | "planner" | "admin-invalidate";
  status: "ok" | "error";
  durationMs: number;
  cacheKey: string;
  fragmentHits?: number;
  fragmentMisses?: number;
  errorMessage?: string;
};

export type PlanMetrics = {
  totalRequests: number;
  cacheHits: number;
  pageCacheHits: number;
  fragmentCacheHits: number;
  fragmentCacheMisses: number;
  fragmentAssemblies: number;
  plannerRuns: number;
  errors: number;
  cacheHitRate: number;
  avgDurationMs: number;
  recentEvents: PlanEvent[];
};

type PlanMonitorState = {
  startedAt: number;
  totalRequests: number;
  pageCacheHits: number;
  fragmentCacheHits: number;
  fragmentCacheMisses: number;
  fragmentAssemblies: number;
  plannerRuns: number;
  errors: number;
  totalDurationMs: number;
  recentEvents: PlanEvent[];
};

const maxEvents = 200;

const state: PlanMonitorState = {
  startedAt: Date.now(),
  totalRequests: 0,
  pageCacheHits: 0,
  fragmentCacheHits: 0,
  fragmentCacheMisses: 0,
  fragmentAssemblies: 0,
  plannerRuns: 0,
  errors: 0,
  totalDurationMs: 0,
  recentEvents: []
};

export function getMonitorUptimeSeconds(): number {
  return Math.floor((Date.now() - state.startedAt) / 1000);
}

export function recordPlanEvent(event: PlanEvent): void {
  state.totalRequests += 1;
  state.totalDurationMs += event.durationMs;

  if (event.source === "page-cache") {
    state.pageCacheHits += 1;
  }

  if ((event.fragmentHits ?? 0) > 0 || (event.fragmentMisses ?? 0) > 0) {
    state.fragmentAssemblies += 1;
  }

  state.fragmentCacheHits += event.fragmentHits ?? 0;
  state.fragmentCacheMisses += event.fragmentMisses ?? 0;

  if (event.source === "planner" || event.source === "fragment-cache") {
    state.plannerRuns += 1;
  }

  if (event.status === "error") {
    state.errors += 1;
  }

  state.recentEvents.unshift(event);

  if (state.recentEvents.length > maxEvents) {
    state.recentEvents = state.recentEvents.slice(0, maxEvents);
  }
}

export function recordAdminInvalidateEvent(params: {
  status: "ok" | "error";
  pattern: "all" | "intent" | "component";
  target: string;
  durationMs: number;
  details?: string;
}): void {
  const event: PlanEvent = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    rawIntent: "admin-cache",
    normalizedIntent: `${params.pattern}:${params.target}`,
    source: "admin-invalidate",
    status: params.status,
    durationMs: params.durationMs,
    cacheKey: params.details ?? "admin:cache:invalidate"
  };

  state.recentEvents.unshift(event);

  if (state.recentEvents.length > maxEvents) {
    state.recentEvents = state.recentEvents.slice(0, maxEvents);
  }
}

export function getPlanMetrics(limit = 25): PlanMetrics {
  const boundedLimit = Math.max(1, Math.min(limit, maxEvents));
  const pageCacheHitRate = state.totalRequests > 0 ? state.pageCacheHits / state.totalRequests : 0;
  const avgDurationMs = state.totalRequests > 0 ? state.totalDurationMs / state.totalRequests : 0;

  return {
    totalRequests: state.totalRequests,
    cacheHits: state.pageCacheHits,
    pageCacheHits: state.pageCacheHits,
    fragmentCacheHits: state.fragmentCacheHits,
    fragmentCacheMisses: state.fragmentCacheMisses,
    fragmentAssemblies: state.fragmentAssemblies,
    plannerRuns: state.plannerRuns,
    errors: state.errors,
    cacheHitRate: pageCacheHitRate,
    avgDurationMs,
    recentEvents: state.recentEvents.slice(0, boundedLimit)
  };
}
