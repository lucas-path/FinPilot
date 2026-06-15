"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { PageSchema } from "@finpilot/framework/types/schema";
import SemanticStudio from "./SemanticStudio";
import TelemetryConsole from "./TelemetryConsole";

type PreviewRendererProps = {
  schema: PageSchema;
  layoutMode?: "default" | "auto";
  layoutDebug?: boolean;
};

type StudioAppProps = {
  PreviewRenderer: ComponentType<PreviewRendererProps>;
  siteUrl?: string;
};

const statCards = [
  { label: "Views", value: "5", detail: "Home + 4 financial topics" },
  { label: "Components", value: "9", detail: "Contract-safe registry" },
  { label: "Workflows", value: "4", detail: "Hydration pipelines" },
  { label: "Runtime Mode", value: "Published", detail: "DB-backed view resolution" }
];

export default function StudioApp({ PreviewRenderer, siteUrl = "http://localhost:3000" }: StudioAppProps) {
  const [activePanel, setActivePanel] = useState<"builder" | "telemetry">("builder");
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const saved = window.localStorage.getItem("studio-theme-mode");

    if (saved === "dark" || saved === "light") {
      setThemeMode(saved);
      return;
    }

    if (window.matchMedia("(prefers-color-scheme: light)").matches) {
      setThemeMode("light");
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem("studio-theme-mode", themeMode);
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  const isDark = themeMode === "dark";

  return (
    <main
      className={`min-h-screen ${
        isDark
          ? "bg-slate-950 text-slate-100"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto grid min-h-screen w-full max-w-[1700px] grid-cols-1 xl:grid-cols-[260px,1fr]">
        <aside
          className={`border-b p-5 xl:border-b-0 xl:border-r ${
            isDark
              ? "border-slate-800 bg-slate-900/80"
              : "border-slate-200 bg-white"
          }`}
        >
          <div
            className={`rounded-xl border px-3 py-2 ${
              isDark
                ? "border-cyan-400/30 bg-cyan-500/10"
                : "border-cyan-200 bg-cyan-50"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-300">Semantic Studio</p>
            <p className="mt-1 text-lg font-semibold">Builder Workspace</p>
          </div>
          <nav className="mt-6 space-y-2 text-sm">
            <button
              type="button"
              onClick={() => setActivePanel("builder")}
              className={`w-full rounded-lg border px-3 py-2 text-left ${
                activePanel === "builder"
                  ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-200"
                  : isDark
                    ? "border-slate-800 bg-slate-900 text-slate-200"
                    : "border-slate-200 bg-white text-slate-800"
              }`}
            >
              Semantic Builder
            </button>
            <button
              type="button"
              onClick={() => setActivePanel("telemetry")}
              className={`w-full rounded-lg border px-3 py-2 text-left ${
                activePanel === "telemetry"
                  ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-200"
                  : isDark
                    ? "border-slate-800 bg-slate-900 text-slate-200"
                    : "border-slate-200 bg-white text-slate-800"
              }`}
            >
              Telemetry + Operations
            </button>
          </nav>
          <p className={`mt-6 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            Independent Studio UI surface for semantic page construction and runtime publishing.
          </p>
        </aside>

        <section className="p-4 sm:p-6">
          <header
            className={`rounded-2xl border p-5 ${
              isDark
                ? "border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30"
                : "border-slate-200 bg-gradient-to-r from-white via-slate-50 to-cyan-50"
            }`}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-cyan-500">FinPilot Studio</p>
                <h1 className={`mt-2 text-3xl font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>Semantic Site Builder</h1>
                <p className={`mt-2 max-w-3xl text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                  Build and publish FinPilot views with structured components, workflow bindings, intent rules, and live runtime previews.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setThemeMode(isDark ? "light" : "dark")}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                    isDark
                      ? "border-slate-700 bg-slate-900 text-slate-200"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  {isDark ? "Light Theme" : "Dark Theme"}
                </button>
                <a
                  href={siteUrl}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                    isDark
                      ? "border-slate-700 bg-slate-900 text-slate-200"
                      : "border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  Return To Site
                </a>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map((card) => (
                <article
                  key={card.label}
                  className={`rounded-xl border p-3 ${
                    isDark
                      ? "border-slate-800 bg-slate-900/70"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <p className={`text-xs uppercase tracking-[0.12em] ${isDark ? "text-slate-400" : "text-slate-500"}`}>{card.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-cyan-500">{card.value}</p>
                  <p className={`mt-1 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>{card.detail}</p>
                </article>
              ))}
            </div>
          </header>

          <div className="mt-4">
            {activePanel === "builder" && <SemanticStudio PreviewRenderer={PreviewRenderer} themeMode={themeMode} />}
            {activePanel === "telemetry" && <TelemetryConsole themeMode={themeMode} />}
          </div>
        </section>
      </div>
    </main>
  );
}
