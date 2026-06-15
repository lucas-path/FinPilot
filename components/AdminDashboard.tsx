"use client";

import { useEffect, useMemo, useState } from "react";
import ComponentSandbox from "@/components/admin/ComponentSandbox";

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
type AdminTab = "overview" | "operations" | "config" | "sandbox";

const componentTypes = ["Hero", "FeatureGrid", "ArticleList", "FAQ", "Calculator", "CTA", "Timeline"];

export default function AdminDashboard() {
  const studioUrl = process.env.NEXT_PUBLIC_STUDIO_APP_URL ?? "http://localhost:3100";
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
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
          throw new Error("Could not load admin metrics.");
        }

        const payload = (await response.json()) as AdminMetricsResponse;

        if (!cancelled) {
          setData(payload);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Metrics are currently unavailable.");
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
      { label: "Fragment Assemblies", value: data.metrics.fragmentAssemblies.toString() },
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

      const metricsResponse = await fetch("/api/admin/metrics", { cache: "no-store" });
      if (metricsResponse.ok) {
        const metricsPayload = (await metricsResponse.json()) as AdminMetricsResponse;
        setData(metricsPayload);
      }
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
    <main className="w-[min(1120px,100%-2rem)] py-8">
      <section className="rounded-2xl border border-accent/20 bg-white/80 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Admin Monitor</p>
        <h1 className="mt-2 text-3xl">FinPilot Runtime Dashboard</h1>
        <p className="mt-2 text-sm text-ink/75">
          Track planner requests, cache behavior, and recent events for debugging.
        </p>
        {loading && <p className="mt-4 text-sm">Loading metrics...</p>}
        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <nav className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview" },
            { id: "operations", label: "Operations" },
            { id: "config", label: "Semantic Studio" },
            { id: "sandbox", label: "Sandbox" }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${
                activeTab === tab.id
                  ? "border-accent/50 bg-accent/15 text-accent"
                  : "border-accent/20 bg-paper/70 text-ink/80"
              }`}
              onClick={() => setActiveTab(tab.id as AdminTab)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </section>

      {activeTab === "overview" && data && (
        <>
          <section className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <article key={card.label} className="rounded-xl border border-accent/20 bg-paper/70 p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-accent">{card.label}</p>
                <p className="mt-1 text-2xl font-semibold">{card.value}</p>
              </article>
            ))}
          </section>

          <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl">Runtime</h2>
              <p className="text-xs uppercase tracking-[0.12em] text-ink/70">
                backend: {data.cacheBackend} | uptime: {data.uptimeSeconds}s
              </p>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-[0.1em] text-ink/65">
                    <th className="pr-3">Time</th>
                    <th className="pr-3">Intent</th>
                    <th className="pr-3">Normalized</th>
                    <th className="pr-3">Source</th>
                    <th className="pr-3">Status</th>
                    <th className="pr-3">Frag H/M</th>
                    <th className="pr-3">Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {data.metrics.recentEvents.length === 0 && (
                    <tr>
                      <td colSpan={7} className="rounded-lg bg-paper/60 px-3 py-2">
                        No planner traffic yet.
                      </td>
                    </tr>
                  )}
                  {data.metrics.recentEvents.map((event) => (
                    <tr key={event.id} className="rounded-lg bg-paper/60">
                      <td className="px-3 py-2">{new Date(event.timestamp).toLocaleTimeString()}</td>
                      <td className="px-3 py-2">{event.rawIntent}</td>
                      <td className="px-3 py-2">{event.normalizedIntent}</td>
                      <td className="px-3 py-2">{event.source}</td>
                      <td className="px-3 py-2">{event.status}</td>
                      <td className="px-3 py-2">
                        {(event.fragmentHits ?? 0).toString()}/{(event.fragmentMisses ?? 0).toString()}
                      </td>
                      <td className="px-3 py-2">{event.durationMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === "operations" && (
        <>
          <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl">Cache Invalidation</h2>
              <p className="text-xs uppercase tracking-[0.12em] text-ink/70">targeted admin flush</p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-sm">
                Pattern
                <select
                  className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
                  value={invalidationPattern}
                  onChange={(event) => setInvalidationPattern(event.target.value as InvalidationPattern)}
                >
                  <option value="all">all</option>
                  <option value="intent">intent</option>
                  <option value="component">component</option>
                </select>
              </label>

              <label className="text-sm">
                Intent
                <input
                  className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
                  placeholder="investing"
                  value={invalidationIntent}
                  disabled={invalidationPattern !== "intent"}
                  onChange={(event) => setInvalidationIntent(event.target.value)}
                />
              </label>

              <label className="text-sm">
                Component
                <select
                  className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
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

              <div className="flex items-end">
                <button
                  className="w-full rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium disabled:opacity-50"
                  disabled={isInvalidating}
                  onClick={() => {
                    void runInvalidation();
                  }}
                >
                  {isInvalidating ? "Invalidating..." : "Invalidate"}
                </button>
              </div>
            </div>
            {invalidationStatus && <p className="mt-3 text-sm text-ink/80">{invalidationStatus}</p>}
          </section>

          <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl">Fragment Probe</h2>
              <p className="text-xs uppercase tracking-[0.12em] text-ink/70">bypass page cache test</p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className="text-sm sm:col-span-2">
                Intent
                <input
                  className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
                  value={fragmentProbeIntent}
                  onChange={(event) => setFragmentProbeIntent(event.target.value)}
                />
              </label>
              <div className="flex items-end">
                <button
                  className="w-full rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium disabled:opacity-50"
                  disabled={isProbingFragments}
                  onClick={() => {
                    void runFragmentProbe();
                  }}
                >
                  {isProbingFragments ? "Probing..." : "Run Probe"}
                </button>
              </div>
            </div>

            {fragmentProbeResult && (
              <div className="mt-3 rounded-lg border border-accent/15 bg-paper/60 p-3 text-sm">
                <p>
                  First: source={fragmentProbeResult.first.source}, hits={fragmentProbeResult.first.fragmentHits ?? 0},
                  misses={fragmentProbeResult.first.fragmentMisses ?? 0}
                </p>
                <p className="mt-1">
                  Second: source={fragmentProbeResult.second.source}, hits={fragmentProbeResult.second.fragmentHits ?? 0},
                  misses={fragmentProbeResult.second.fragmentMisses ?? 0}
                </p>
              </div>
            )}
          </section>

          <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl">Backend Contract Check</h2>
              <button
                className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium disabled:opacity-50"
                disabled={isValidatingBackend}
                onClick={() => {
                  void runBackendValidation();
                }}
              >
                {isValidatingBackend ? "Checking..." : "Run Check"}
              </button>
            </div>

            {backendValidation?.error && <p className="mt-3 text-sm text-red-700">{backendValidation.error}</p>}

            {backendValidation?.results && (
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-2 text-left text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-[0.1em] text-ink/65">
                      <th className="pr-3">Endpoint</th>
                      <th className="pr-3">Status</th>
                      <th className="pr-3">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backendValidation.results.map((result) => (
                      <tr key={result.endpoint} className="rounded-lg bg-paper/60">
                        <td className="px-3 py-2">{result.endpoint}</td>
                        <td className="px-3 py-2">{result.status}</td>
                        <td className="px-3 py-2">{result.message ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {activeTab === "config" && (
        <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl">Semantic Studio</h2>
            <a
              href={studioUrl}
              className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium"
            >
              Open Studio App
            </a>
          </div>
          <p className="mt-2 text-sm text-ink/75">
            Studio now runs as a separate application surface with independent dashboard UI and runtime publish controls.
          </p>
        </section>
      )}

      {activeTab === "sandbox" && <ComponentSandbox />}
    </main>
  );
}
