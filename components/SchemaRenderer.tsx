"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { registry } from "@/components/registry";
import { isComponentContractValid } from "@finpilot/framework/planner/contract";
import type { LayoutTemplate, PageSchema } from "@finpilot/framework/types/schema";

type SchemaRendererProps = {
  schema: PageSchema;
  layoutMode?: "default" | "auto";
  layoutDebug?: boolean;
};

const BATCH_SIZE = 2;
const BATCH_INTERVAL_MS = 180;

type EffectiveLayoutTemplate = LayoutTemplate | "auto";

function toSpanClass(span: number): string {
  if (span >= 12) {
    return "md:col-span-12";
  }

  if (span <= 4) {
    return "md:col-span-4";
  }

  if (span === 5) {
    return "md:col-span-5";
  }

  if (span === 6) {
    return "md:col-span-6";
  }

  if (span === 7) {
    return "md:col-span-7";
  }

  if (span === 8) {
    return "md:col-span-8";
  }

  return "md:col-span-9";
}

function getListSize(props: Record<string, unknown>): number {
  const items = props.items;

  if (!Array.isArray(items)) {
    return 0;
  }

  return items.length;
}

function getAutoBaseSpan(component: PageSchema["components"][number]): number {
  if (component.type === "Hero" || component.type === "CTA" || component.type === "Timeline") {
    return 12;
  }

  if (component.type === "SupportChat" || component.type === "ContactForm") {
    return 12;
  }

  if (component.type === "FeatureGrid") {
    return getListSize(component.props) >= 4 ? 8 : 7;
  }

  if (component.type === "ArticleList") {
    const mode = typeof component.props.mode === "string" ? component.props.mode : "list";
    const itemCount = getListSize(component.props);

    if (mode === "detail") {
      return 12;
    }

    if (itemCount <= 1) {
      return 7;
    }

    if (itemCount >= 4) {
      return 8;
    }

    return 6;
  }

  if (component.type === "FAQ") {
    const itemCount = getListSize(component.props);
    return itemCount >= 4 ? 6 : 5;
  }

  if (component.type === "Calculator") {
    return 7;
  }

  return 6;
}

function isAutoFlexible(component: PageSchema["components"][number]): boolean {
  return (
    component.type === "FeatureGrid" ||
    component.type === "ArticleList" ||
    component.type === "FAQ" ||
    component.type === "Calculator"
  );
}

function getComponentLayoutClass(layoutTemplate: LayoutTemplate, componentType: string, index: number): string {
  if (layoutTemplate === "support") {
    if (componentType === "SupportChat" || componentType === "ContactForm" || componentType === "CTA") {
      return "md:col-span-12";
    }

    if (componentType === "FAQ" || componentType === "ArticleList") {
      return "md:col-span-6";
    }

    return "md:col-span-12";
  }

  if (layoutTemplate === "editorial") {
    if (componentType === "Hero" || componentType === "ArticleList" || componentType === "CTA") {
      return "md:col-span-12";
    }

    if (componentType === "FeatureGrid") {
      return "md:col-span-8";
    }

    if (componentType === "FAQ" || componentType === "Calculator") {
      return "md:col-span-4";
    }

    return "md:col-span-6";
  }

  if (layoutTemplate === "magazine") {
    if (componentType === "Hero" || componentType === "CTA" || componentType === "Timeline") {
      return "md:col-span-12";
    }

    if (componentType === "FeatureGrid") {
      return index % 3 === 0 ? "md:col-span-8" : "md:col-span-7";
    }

    if (componentType === "ArticleList") {
      return index % 3 === 0 ? "md:col-span-5" : "md:col-span-6";
    }

    if (componentType === "Calculator") {
      return "md:col-span-7";
    }

    if (componentType === "FAQ") {
      return "md:col-span-5";
    }

    return "md:col-span-6";
  }

  if (layoutTemplate === "stack") {
    return "md:col-span-12";
  }

  if (componentType === "Hero" || componentType === "CTA" || componentType === "Timeline") {
    return "md:col-span-12";
  }

  if (componentType === "FeatureGrid" || componentType === "Calculator") {
    return "md:col-span-7";
  }

  if (componentType === "ArticleList" || componentType === "FAQ") {
    return "md:col-span-6";
  }

  if (componentType === "SupportChat" || componentType === "ContactForm") {
    return "md:col-span-12";
  }

  return "md:col-span-6";
}

function getLayoutClasses(
  components: PageSchema["components"],
  layoutTemplate: EffectiveLayoutTemplate
): string[] {
  if (layoutTemplate !== "auto") {
    return components.map((component, index) => getComponentLayoutClass(layoutTemplate, component.type, index));
  }

  const classes: string[] = [];
  let rowUsed = 0;

  for (const component of components) {
    let span = getAutoBaseSpan(component);

    if (span >= 12) {
      rowUsed = 0;
      classes.push("md:col-span-12");
      continue;
    }

    if (rowUsed + span > 12) {
      rowUsed = 0;
    }

    if (isAutoFlexible(component) && rowUsed > 0) {
      const remaining = 12 - rowUsed;

      if (remaining >= 4 && remaining <= 8 && remaining > span) {
        span = remaining;
      }
    }

    rowUsed += span;
    if (rowUsed >= 12) {
      rowUsed = 0;
    }

    classes.push(toSpanClass(span));
  }

  return classes;
}

export default function SchemaRenderer({ schema, layoutMode = "default", layoutDebug }: SchemaRendererProps) {
  const [layoutDebugFromUrl, setLayoutDebugFromUrl] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    setLayoutDebugFromUrl(params.get("layoutDebug") === "1");
  }, [schema.intent]);

  const resolvedLayoutTemplate: EffectiveLayoutTemplate =
    layoutMode === "auto" ? "auto" : schema.layoutTemplate;
  const showLayoutDebug = layoutDebug ?? layoutDebugFromUrl;

  const orderedComponents = useMemo(
    () =>
      schema.components
        .map((component, index) => ({ component, index }))
        .sort(
          (left, right) =>
            (left.component.loadOrder ?? left.index) - (right.component.loadOrder ?? right.index)
        )
        .map((entry) => entry.component),
    [schema.components]
  );

  const [visibleCount, setVisibleCount] = useState(Math.min(BATCH_SIZE, orderedComponents.length));

  const layoutClasses = useMemo(
    () => getLayoutClasses(orderedComponents, resolvedLayoutTemplate),
    [orderedComponents, resolvedLayoutTemplate]
  );

  useEffect(() => {
    const total = orderedComponents.length;
    const initial = Math.min(BATCH_SIZE, total);
    setVisibleCount(initial);

    if (total <= initial) {
      return;
    }

    let current = initial;
    const timer = setInterval(() => {
      current = Math.min(current + BATCH_SIZE, total);
      setVisibleCount(current);

      if (current >= total) {
        clearInterval(timer);
      }
    }, BATCH_INTERVAL_MS);

    return () => {
      clearInterval(timer);
    };
  }, [orderedComponents.length, schema.generatedAt, schema.intent]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5 md:[grid-auto-flow:dense]">
      {orderedComponents.slice(0, visibleCount).map((component, index) => {
        const RegisteredComponent = registry[component.type];
        const layoutClass = layoutClasses[index] ?? "md:col-span-6";

        if (!isComponentContractValid(component)) {
          return (
            <div
              key={component.id}
              className={`rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 ${layoutClass}`}
            >
              Invalid component payload for type: {component.type}
            </div>
          );
        }

        if (!RegisteredComponent) {
          return (
            <div
              key={component.id}
              className={`rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 ${layoutClass}`}
            >
              Unsupported component type: {component.type}
            </div>
          );
        }

        return (
          <motion.div
            key={component.id}
            className={`relative ${layoutClass}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.07, duration: 0.28 }}
          >
            {showLayoutDebug && (
              <div className="pointer-events-none absolute right-2 top-2 z-20 rounded-md bg-ink/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-paper">
                {component.type} | {resolvedLayoutTemplate} | {layoutClass.replace("md:", "")}
              </div>
            )}
            <RegisteredComponent {...component.props} />
          </motion.div>
        );
      })}
    </div>
  );
}
