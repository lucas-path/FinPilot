"use client";

import { useMemo, useState } from "react";
import Hero from "@/components/registry/Hero";
import FeatureGrid from "@/components/registry/FeatureGrid";
import ArticleList from "@/components/registry/ArticleList";
import FAQ from "@/components/registry/FAQ";
import Calculator from "@/components/registry/Calculator";
import CTA from "@/components/registry/CTA";
import Timeline from "@/components/registry/Timeline";

type Variant = "default" | "minimal" | "emphasis";
type ComponentOption = "Hero" | "FeatureGrid" | "ArticleList" | "FAQ" | "Calculator" | "CTA" | "Timeline";

const componentOptions: ComponentOption[] = [
  "Hero",
  "FeatureGrid",
  "ArticleList",
  "FAQ",
  "Calculator",
  "CTA",
  "Timeline"
];

export default function ComponentSandbox() {
  const [component, setComponent] = useState<ComponentOption>("Hero");
  const [variant, setVariant] = useState<Variant>("default");

  const preview = useMemo(() => {
    if (component === "Hero") {
      return (
        <Hero
          variant={variant}
          title="Build a resilient money system"
          subtitle="Previewing semantic component variants before wiring them into planner contracts."
          actions={[
            { label: "Primary Action", intent: "investing", variant: "primary" },
            { label: "Secondary", intent: "saving", variant: "secondary" }
          ]}
        />
      );
    }

    if (component === "FeatureGrid") {
      return (
        <FeatureGrid
          variant={variant}
          heading="Variant Feature Grid"
          items={[
            { title: "Clarity", description: "Explain what this component style communicates." },
            { title: "Hierarchy", description: "Use contrast to control reading flow." },
            { title: "Reusability", description: "Keep structure stable while visual treatment varies." }
          ]}
        />
      );
    }

    if (component === "ArticleList") {
      return (
        <ArticleList
          variant={variant}
          heading="Variant Article List"
          items={[
            { title: "Why cash flow matters", summary: "Stability starts with predictable monthly planning.", difficulty: "beginner" },
            { title: "ETF allocation basics", summary: "Diversification helps reduce concentration risk.", difficulty: "intermediate" }
          ]}
        />
      );
    }

    if (component === "FAQ") {
      return (
        <FAQ
          variant={variant}
          category="sandbox"
          items={[
            { question: "Can this be reused across websites?", answer: "Yes. Variants can stay contract-safe and theme-aware." },
            { question: "Why sandbox this in admin?", answer: "It shortens iteration loops before runtime rollout." }
          ]}
        />
      );
    }

    if (component === "Calculator") {
      return <Calculator variant={variant} calculatorType="compoundInterest" />;
    }

    if (component === "CTA") {
      return (
        <CTA
          variant={variant}
          title="Drive a clear next step"
          description="Preview CTA styles with different visual weight and affordance."
          actions={[
            { label: "Start now", intent: "home", variant: "primary" },
            { label: "Learn more", intent: "investing", variant: "ghost" }
          ]}
        />
      );
    }

    return (
      <Timeline
        variant={variant}
        milestones={[
          { label: "Phase 1", detail: "Validate backend contract and runtime behavior." },
          { label: "Phase 2", detail: "Extract SDK-ready framework modules." },
          { label: "Phase 3", detail: "Publish multi-domain builder platform." }
        ]}
      />
    );
  }, [component, variant]);

  return (
    <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">Component Sandbox</h2>
        <p className="text-xs uppercase tracking-[0.12em] text-ink/70">variant preview</p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Component
          <select
            className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
            value={component}
            onChange={(event) => setComponent(event.target.value as ComponentOption)}
          >
            {componentOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Variant
          <select
            className="mt-1 w-full rounded-lg border border-accent/25 bg-paper/80 px-3 py-2"
            value={variant}
            onChange={(event) => setVariant(event.target.value as Variant)}
          >
            <option value="default">default</option>
            <option value="minimal">minimal</option>
            <option value="emphasis">emphasis</option>
          </select>
        </label>
      </div>

      <div className="mt-4 rounded-xl border border-accent/15 bg-paper/50 p-3">{preview}</div>
    </section>
  );
}
