"use client";

import { useEffect, useMemo, useState } from "react";

type PlanEvent = {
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

type AdminMetricsResponse = {
  generatedAt: string;
  uptimeSeconds: number;
  cacheBackend: string;
  metrics: {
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
};

type BackendContractResult = {
  endpoint: string;
  status: "ok" | "error";
  message?: string;
};

type BackendValidationResponse = {
  ok: boolean;
  baseUrl?: string;
  checkedAt?: string;
  error?: string;
  results?: BackendContractResult[];
};

type FragmentProbeResponse = {
  first: {
    source: string;
    fragmentHits?: number;
    fragmentMisses?: number;
  };
  second: {
    source: string;
    fragmentHits?: number;
    fragmentMisses?: number;
  };
};

type InvalidationPattern = "all" | "intent" | "component";

type TelemetryConsoleProps = {
  themeMode?: "dark" | "light";
};

const componentTypes = ["Hero", "FeatureGrid", "ArticleList", "FAQ", "Calculator", "CTA", "Timeline"];

export default function TelemetryConsole({ themeMode = "dark" }: TelemetryConsoleProps) {
  const isDark = themeMode === "dark";
  const [data, setData] = useState<AdminMetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invalidationPattern, setInvalidationPattern] = useState<InvalidationPattern>("all");
  const [invalidationIntent, setInvalidationIntent] = useState("investing");
  const [invalidationComponent, setInvalidationComponent] = useState("ArticleList");
  const [invalidationStatus, setInvalidationStatus] = useState<string | null>(null);
  const [isInvalidating, setIsInvalidating] = useState(false);
  const [isValidatingBackend, setIsValidatingBackend] = useState(false);
  const [backendValidation, setBackendValidation] = useState<BackendValidationResponse | null>(null);
  const [fragmentProbeIntent, setFragmentProbeIntent] = useState("home");
  const [fragmentProbeResult, setFragmentProbeResult] = useState<FragmentProbeResponse | null>(null);
  const [isProbingFragments, setIsProbingFragments] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchMetrics() {
      try {
        const response = await fetch("/api/admin/metrics", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Could not load telemetry metrics.");
        }

        const payload = (await response.json()) as AdminMetricsResponse;

        if (!cancelled) {
          setData(payload);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Telemetry metrics are currently unavailable.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void fetchMetrics();
    const timer = setInterval(() => {
      void fetchMetrics();
    }, 4000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const cards = useMemo(() => {
    if (!data) {
      return [];
    }

    return [
      { label: "Requests", value: data.metrics.totalRequests.toString() },
      { label: "Page Cache Hits", value: data.metrics.pageCacheHits.toString() },
      { label: "Fragment Hits", value: data.metrics.fragmentCacheHits.toString() },
      { label: "Fragment Misses", value: data.metrics.fragmentCacheMisses.toString() },
      { label: "Planner Runs", value: data.metrics.plannerRuns.toString() },
      { label: "Errors", value: data.metrics.errors.toString() },
      { label: "Page Cache Hit Rate", value: `${(data.metrics.cacheHitRate * 100).toFixed(1)}%` },
      { label: "Avg Duration", value: `${data.metrics.avgDurationMs.toFixed(0)} ms` }
    ];
  }, [data]);

  async function runInvalidation() {
    setInvalidationStatus(null);
    setIsInvalidating(true);

    try {
      let payload: Record<string, string> = {
        pattern: invalidationPattern
      };

      if (invalidationPattern === "intent") {
        payload = {
          pattern: "intent",
          intent: invalidationIntent.trim() || "home"
        };
      }

      if (invalidationPattern === "component") {
        payload = {
          pattern: "component",
          componentType: invalidationComponent
        };
      }

      const response = await fetch("/api/admin/cache/invalidate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = (await response.json()) as {
        error?: string;
        result?: {
          deletedPageKeys: number;
          deletedFragmentKeys: number;
          backend: string;
          pattern: InvalidationPattern;
        };
      };

      if (!response.ok || !result.result) {
        throw new Error(result.error ?? "Invalidation request failed.");
      }

      setInvalidationStatus(
        `Done: removed page=${result.result.deletedPageKeys}, fragment=${result.result.deletedFragmentKeys} on ${result.result.backend}.`
      );
    } catch (invalidationError) {
      setInvalidationStatus(
        invalidationError instanceof Error ? invalidationError.message : "Invalidation failed."
      );
    } finally {
      setIsInvalidating(false);
    }
  }

  async function runBackendValidation() {
    setIsValidatingBackend(true);

    try {
      const response = await fetch("/api/admin/backend/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });

      const payload = (await response.json()) as BackendValidationResponse;
      setBackendValidation(payload);

      if (!response.ok) {
        throw new Error(payload.error ?? "Backend contract validation failed.");
      }
    } catch (validationError) {
      setBackendValidation({
        ok: false,
        error: validationError instanceof Error ? validationError.message : "Unknown backend validation failure."
      });
    } finally {
      setIsValidatingBackend(false);
    }
  }

  async function runFragmentProbe() {
    setIsProbingFragments(true);
    setFragmentProbeResult(null);

    try {
      const payload = {
        intent: fragmentProbeIntent.trim() || "home",
        bypassPageCache: true
      };

      const firstResponse = await fetch("/api/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const secondResponse = await fetch("/api/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!firstResponse.ok || !secondResponse.ok) {
        throw new Error("Fragment probe failed while calling /api/plan.");
      }

      const first = (await firstResponse.json()) as { source: string; fragmentHits?: number; fragmentMisses?: number };
      const second = (await secondResponse.json()) as {
        source: string;
        fragmentHits?: number;
        fragmentMisses?: number;
      };

      setFragmentProbeResult({ first, second });
    } catch {
      setFragmentProbeResult(null);
    } finally {
      setIsProbingFragments(false);
    }
  }

  return (
    <section
      className={`rounded-2xl border p-4 ${
        isDark
          ? "border-slate-800 bg-slate-900/80 text-slate-100"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-cyan-500">Runtime Telemetry</p>
          <h2 className={`mt-1 text-xl ${isDark ? "text-white" : "text-slate-900"}`}>Performance + Cache + Operations</h2>
        </div>
        {data && (
          <p className={`text-xs uppercase tracking-[0.12em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            backend: {data.cacheBackend} | uptime: {data.uptimeSeconds}s
          </p>
        )}
      </div>

      {loading && <p className={`mt-3 text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>Loading metrics...</p>}
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}

      {data && (
        <section className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <article
              key={card.label}
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-800 bg-slate-950/60"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs uppercase tracking-[0.1em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>{card.label}</p>
              <p className="mt-1 text-xl font-semibold text-cyan-500">{card.value}</p>
            </article>
          ))}
        </section>
      )}

      <section
        className={`mt-4 rounded-xl border p-3 ${
          isDark
            ? "border-slate-800 bg-slate-950/60"
            : "border-slate-200 bg-slate-50"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={`text-sm uppercase tracking-[0.1em] ${isDark ? "text-slate-300" : "text-slate-700"}`}>Cache Invalidation</h3>
          <button
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cyan-600 disabled:opacity-50"
            disabled={isInvalidating}
            onClick={() => {
              void runInvalidation();
            }}
            type="button"
          >
            {isInvalidating ? "Invalidating..." : "Invalidate"}
          </button>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <label className={`text-xs uppercase tracking-[0.08em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Pattern
            <select
              className={`mt-1 w-full rounded-lg border px-2 py-2 text-sm ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-slate-200"
                  : "border-slate-300 bg-white text-slate-800"
              }`}
              value={invalidationPattern}
              onChange={(event) => setInvalidationPattern(event.target.value as InvalidationPattern)}
            >
              <option value="all">all</option>
              <option value="intent">intent</option>
              <option value="component">component</option>
            </select>
          </label>

          <label className={`text-xs uppercase tracking-[0.08em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Intent
            <input
              className={`mt-1 w-full rounded-lg border px-2 py-2 text-sm ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-slate-200"
                  : "border-slate-300 bg-white text-slate-800"
              }`}
              value={invalidationIntent}
              disabled={invalidationPattern !== "intent"}
              onChange={(event) => setInvalidationIntent(event.target.value)}
            />
          </label>

          <label className={`text-xs uppercase tracking-[0.08em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Component
            <select
              className={`mt-1 w-full rounded-lg border px-2 py-2 text-sm ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-slate-200"
                  : "border-slate-300 bg-white text-slate-800"
              }`}
              value={invalidationComponent}
              disabled={invalidationPattern !== "component"}
              onChange={(event) => setInvalidationComponent(event.target.value)}
            >
              {componentTypes.map((componentType) => (
                <option key={componentType} value={componentType}>
                  {componentType}
                </option>
              ))}
            </select>
          </label>
        </div>

        {invalidationStatus && <p className={`mt-2 text-sm ${isDark ? "text-slate-300" : "text-slate-700"}`}>{invalidationStatus}</p>}
      </section>

      <section className="mt-4 grid gap-3 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm uppercase tracking-[0.1em] text-slate-300">Fragment Probe</h3>
            <button
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cyan-200 disabled:opacity-50"
              disabled={isProbingFragments}
              onClick={() => {
                void runFragmentProbe();
              }}
              type="button"
            >
              {isProbingFragments ? "Probing..." : "Run Probe"}
            </button>
          </div>

          <label className="mt-3 block text-xs uppercase tracking-[0.08em] text-slate-400">
            Intent
            <input
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-sm text-slate-200"
              value={fragmentProbeIntent}
              onChange={(event) => setFragmentProbeIntent(event.target.value)}
            />
          </label>

          {fragmentProbeResult && (
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs text-slate-300">
              <p>
                First: source={fragmentProbeResult.first.source}, hits={fragmentProbeResult.first.fragmentHits ?? 0}, misses={fragmentProbeResult.first.fragmentMisses ?? 0}
              </p>
              <p className="mt-1">
                Second: source={fragmentProbeResult.second.source}, hits={fragmentProbeResult.second.fragmentHits ?? 0}, misses={fragmentProbeResult.second.fragmentMisses ?? 0}
              </p>
            </div>
          )}
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm uppercase tracking-[0.1em] text-slate-300">Backend Contract Check</h3>
            <button
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cyan-200 disabled:opacity-50"
              disabled={isValidatingBackend}
              onClick={() => {
                void runBackendValidation();
              }}
              type="button"
            >
              {isValidatingBackend ? "Checking..." : "Run Check"}
            </button>
          </div>

          {backendValidation?.error && <p className="mt-3 text-sm text-rose-300">{backendValidation.error}</p>}

          {backendValidation?.results && (
            <div className="mt-3 space-y-2">
              {backendValidation.results.map((result) => (
                <div key={result.endpoint} className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-xs text-slate-300">
                  <p className="font-semibold text-slate-200">{result.endpoint}</p>
                  <p className="mt-1">status: {result.status}</p>
                  <p className="mt-1">{result.message ?? "-"}</p>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {data && (
        <section className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <h3 className="text-sm uppercase tracking-[0.1em] text-slate-300">Recent Events</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-1 text-left text-xs">
              <thead>
                <tr className="text-slate-400">
                  <th className="px-2 py-1">Time</th>
                  <th className="px-2 py-1">Intent</th>
                  <th className="px-2 py-1">Source</th>
                  <th className="px-2 py-1">Status</th>
                  <th className="px-2 py-1">Frag H/M</th>
                  <th className="px-2 py-1">Latency</th>
                </tr>
              </thead>
              <tbody>
                {data.metrics.recentEvents.map((event) => (
                  <tr key={event.id} className="bg-slate-900/70">
                    <td className="px-2 py-1">{new Date(event.timestamp).toLocaleTimeString()}</td>
                    <td className="px-2 py-1">{event.normalizedIntent}</td>
                    <td className="px-2 py-1">{event.source}</td>
                    <td className="px-2 py-1">{event.status}</td>
                    <td className="px-2 py-1">{event.fragmentHits ?? 0}/{event.fragmentMisses ?? 0}</td>
                    <td className="px-2 py-1">{event.durationMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}
