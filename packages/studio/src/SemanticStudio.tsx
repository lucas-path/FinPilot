"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import type { LayoutTemplate, PageSchema, SchemaComponent } from "@finpilot/framework/types/schema";
import type { SiteSettings, ViewConfig, ViewSection } from "@finpilot/framework/admin/configTypes";
import { componentTypes, workflowTypes } from "@finpilot/framework/types/schema";

type PreviewRendererProps = {
  schema: PageSchema;
  layoutMode?: "default" | "auto";
  layoutDebug?: boolean;
};

type SemanticStudioProps = {
  PreviewRenderer: ComponentType<PreviewRendererProps>;
  themeMode?: "dark" | "light";
};

type StudioScreen = "views" | "components" | "variants" | "workflows" | "content" | "intents" | "settings";
type StyleVariant = "default" | "minimal" | "emphasis";

const studioScreens: Array<{ id: StudioScreen; label: string; caption: string }> = [
  { id: "views", label: "Views", caption: "Build pages by section order" },
  { id: "components", label: "Components", caption: "Registry + properties" },
  { id: "variants", label: "Variants", caption: "Token-style variants" },
  { id: "workflows", label: "Workflows", caption: "Data hydration rules" },
  { id: "content", label: "Content", caption: "Data source binding" },
  { id: "intents", label: "Intents", caption: "Intent-to-view mapping" },
  { id: "settings", label: "Settings", caption: "Site and theme defaults" }
];

const finpilotViewSeeds: Array<{ id: string; title: string }> = [
  { id: "home", title: "Homepage" },
  { id: "investing", title: "Investing" },
  { id: "retirement", title: "Retirement" },
  { id: "saving", title: "Saving" },
  { id: "budgeting", title: "Budgeting" }
];

const workflowByComponent: Record<string, (typeof workflowTypes)[number][]> = {
  Hero: [],
  FeatureGrid: [],
  ArticleList: ["getArticles"],
  FAQ: ["getFaqs"],
  Calculator: ["getCalculator"],
  CTA: [],
  Timeline: [],
  SupportChat: ["getSupportAnswers"],
  ContactForm: []
};

const calculatorTypes = ["compoundInterest", "retirement", "savingsGoal"] as const;

function toVariant(style: string): StyleVariant {
  if (style === "minimal" || style === "emphasis") {
    return style;
  }

  return "default";
}

function sortSections(sections: ViewSection[]): ViewSection[] {
  return sections.slice().sort((left, right) => left.order - right.order);
}

function reorderSections(sections: ViewSection[]): ViewSection[] {
  return sortSections(sections).map((section, index) => ({
    ...section,
    order: index + 1,
    priority: Math.max(1, 100 - index)
  }));
}

function createSection(index: number): ViewSection {
  return {
    id: `section_${index + 1}`,
    component: "FeatureGrid",
    dataSource: "view.sections.featured",
    style: "default",
    columns: 3,
    animation: "fade-in",
    order: index + 1,
    priority: Math.max(1, 100 - index),
    relationships: {
      dependsOn: [],
      intentPriority: []
    }
  };
}

function getPreviewProps(section: ViewSection, viewTitle: string): Record<string, unknown> {
  const variant = toVariant(section.style);

  if (section.component === "Hero") {
    return {
      title: `${viewTitle} built in Semantic Studio`,
      subtitle: "Structure-first page composition with contract-safe components.",
      variant,
      actions: [
        { label: "Explore", intent: "investing", variant: "primary" },
        { label: "Get Started", intent: "saving", variant: "secondary" }
      ]
    };
  }

  if (section.component === "FeatureGrid") {
    return {
      heading: "Key financial outcomes",
      variant,
      items: [
        { title: "Clarity", description: "Break concepts into practical, staged decisions." },
        { title: "Planning", description: "Map intent to next best educational modules." },
        { title: "Momentum", description: "Turn guidance into weekly repeatable actions." }
      ]
    };
  }

  if (section.component === "ArticleList") {
    return {
      heading: "Curated articles",
      mode: "list",
      variant,
      items: [
        {
          slug: "investing-basics",
          title: "Investing basics",
          summary: "Start with risk, diversification, and contribution consistency.",
          difficulty: "beginner"
        },
        {
          slug: "portfolio-rebalancing",
          title: "Portfolio rebalancing",
          summary: "Maintain target allocations with disciplined intervals.",
          difficulty: "intermediate"
        }
      ]
    };
  }

  if (section.component === "FAQ") {
    return {
      category: viewTitle.toLowerCase(),
      variant,
      items: [
        {
          question: "How does semantic composition help?",
          answer: "It keeps rendering safe and stable while still allowing flexible page plans."
        },
        {
          question: "Can I reorder sections quickly?",
          answer: "Yes, section ordering is the primary builder action in the Views screen."
        }
      ]
    };
  }

  if (section.component === "Calculator") {
    return {
      calculatorType: calculatorTypes.includes(section.dataSource as (typeof calculatorTypes)[number])
        ? section.dataSource
        : "compoundInterest"
    };
  }

  if (section.component === "CTA") {
    return {
      title: "Move from learning to action",
      description: "Publish this view to runtime when section sequencing feels right.",
      variant,
      actions: [
        { label: "Publish", intent: "home", variant: "primary" },
        { label: "Refine", intent: "investing", variant: "ghost" }
      ]
    };
  }

  if (section.component === "Timeline") {
    return {
      milestones: [
        { label: "Define", detail: "Pick components and data hooks." },
        { label: "Refine", detail: "Set ordering, style, and intent priorities." },
        { label: "Publish", detail: "Send runtime-ready semantic schema." }
      ]
    };
  }

  if (section.component === "SupportChat") {
    return {
      variant,
      query: "How do I build my emergency fund?"
    };
  }

  return {
    title: "Contact support",
    description: "Use this if automated support matching has no close answer.",
    prefillTopic: "Need help with account strategy"
  };
}

function buildPreviewSchema(view: ViewConfig | null): PageSchema | null {
  if (!view) {
    return null;
  }

  const components: SchemaComponent[] = sortSections(view.sections).map((section, index) => ({
    id: section.id,
    loadOrder: index,
    type: section.component,
    workflow: section.workflow,
    props: getPreviewProps(section, view.title)
  }));

  return {
    pageType: view.id,
    intent: view.id,
    layoutTemplate: view.layoutTemplate as LayoutTemplate,
    generatedAt: new Date().toISOString(),
    components
  };
}

export default function SemanticStudio({ PreviewRenderer, themeMode = "dark" }: SemanticStudioProps) {
  const [screen, setScreen] = useState<StudioScreen>("views");
  const [site, setSite] = useState<SiteSettings | null>(null);
  const [views, setViews] = useState<ViewConfig[]>([]);
  const [selectedViewId, setSelectedViewId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [publishedViewIds, setPublishedViewIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [siteResponse, viewsResponse] = await Promise.all([
        fetch("/api/admin/config/site", { cache: "no-store" }),
        fetch("/api/admin/config/views", { cache: "no-store" })
      ]);

      if (!siteResponse.ok || !viewsResponse.ok) {
        if (!cancelled) {
          setStatus("Semantic Studio could not load configuration data.");
        }
        return;
      }

      const sitePayload = (await siteResponse.json()) as { site: SiteSettings };
      const viewsPayload = (await viewsResponse.json()) as { views: ViewConfig[]; publishedViewIds?: string[] };

      if (!cancelled) {
        setSite(sitePayload.site);
        setViews(viewsPayload.views);
        setPublishedViewIds(viewsPayload.publishedViewIds ?? []);
        setSelectedViewId(viewsPayload.views[0]?.id ?? "");
        setSelectedSectionId(sortSections(viewsPayload.views[0]?.sections ?? [])[0]?.id ?? "");
        setStatus(null);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedView = useMemo(
    () => views.find((view) => view.id === selectedViewId) ?? null,
    [views, selectedViewId]
  );

  const orderedSections = useMemo(
    () => sortSections(selectedView?.sections ?? []),
    [selectedView]
  );

  const selectedSection = useMemo(
    () => orderedSections.find((section) => section.id === selectedSectionId) ?? orderedSections[0] ?? null,
    [orderedSections, selectedSectionId]
  );

  const previewSchema = useMemo(() => buildPreviewSchema(selectedView), [selectedView]);

  useEffect(() => {
    if (!selectedSection) {
      setSelectedSectionId("");
      return;
    }

    if (selectedSection.id !== selectedSectionId) {
      setSelectedSectionId(selectedSection.id);
    }
  }, [selectedSection, selectedSectionId]);

  function updateSelectedView(next: ViewConfig) {
    setViews((previous) => previous.map((view) => (view.id === next.id ? next : view)));
  }

  function updateSection(sectionId: string, updater: (section: ViewSection) => ViewSection) {
    if (!selectedView) {
      return;
    }

    updateSelectedView({
      ...selectedView,
      sections: selectedView.sections.map((section) => (section.id === sectionId ? updater(section) : section))
    });
  }

  function moveSection(sectionId: string, direction: "up" | "down") {
    if (!selectedView) {
      return;
    }

    const ordered = sortSections(selectedView.sections);
    const index = ordered.findIndex((section) => section.id === sectionId);

    if (index === -1) {
      return;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= ordered.length) {
      return;
    }

    const next = ordered.slice();
    const current = next[index];
    next[index] = next[targetIndex];
    next[targetIndex] = current;

    updateSelectedView({
      ...selectedView,
      sections: reorderSections(next)
    });
  }

  function addSection() {
    if (!selectedView) {
      return;
    }

    const ordered = sortSections(selectedView.sections);
    const nextSection = createSection(ordered.length);

    updateSelectedView({
      ...selectedView,
      sections: reorderSections([...ordered, nextSection])
    });

    setSelectedSectionId(nextSection.id);
  }

  function deleteSection(sectionId: string) {
    if (!selectedView) {
      return;
    }

    const remaining = selectedView.sections.filter((section) => section.id !== sectionId);
    const ordered = reorderSections(remaining);

    updateSelectedView({
      ...selectedView,
      sections: ordered
    });

    setSelectedSectionId(ordered[0]?.id ?? "");
  }

  function addFinpilotView(seed: { id: string; title: string }) {
    if (views.some((view) => view.id === seed.id)) {
      return;
    }

    const next: ViewConfig = {
      id: seed.id,
      title: seed.title,
      layout: "marketing",
      layoutTemplate: "balanced",
      sections: reorderSections([
        {
          id: "hero",
          component: "Hero",
          dataSource: `${seed.id}.hero`,
          style: "default",
          order: 1,
          priority: 100,
          animation: "fade-in",
          relationships: {
            dependsOn: [],
            intentPriority: [seed.id]
          }
        },
        {
          id: "feature_grid",
          component: "FeatureGrid",
          dataSource: `${seed.id}.features`,
          style: "default",
          columns: 3,
          order: 2,
          priority: 90,
          animation: "stagger",
          relationships: {
            dependsOn: ["hero"],
            intentPriority: [seed.id]
          }
        },
        {
          id: "faq",
          component: "FAQ",
          dataSource: `${seed.id}.faqs`,
          workflow: "getFaqs",
          style: "default",
          order: 3,
          priority: 80,
          animation: "fade-in",
          relationships: {
            dependsOn: ["feature_grid"],
            intentPriority: [seed.id]
          }
        },
        {
          id: "cta",
          component: "CTA",
          dataSource: `${seed.id}.cta`,
          style: "default",
          order: 4,
          priority: 70,
          animation: "fade-in",
          relationships: {
            dependsOn: ["faq"],
            intentPriority: [seed.id]
          }
        }
      ]),
      intentVariants: [
        {
          id: `${seed.id}_default`,
          intent: seed.id,
          sectionOrder: ["hero", "feature_grid", "faq", "cta"]
        }
      ]
    };

    const nextViews = [...views, next].sort((left, right) => left.id.localeCompare(right.id));
    setViews(nextViews);
    setSelectedViewId(next.id);
    setSelectedSectionId("hero");
  }

  async function saveSelectedView() {
    if (!selectedView) {
      return;
    }

    setIsSaving(true);
    setStatus(null);

    try {
      const response = await fetch(`/api/admin/config/views/${selectedView.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ view: selectedView })
      });

      if (!response.ok) {
        throw new Error("Failed to save selected view.");
      }

      setStatus(`Saved view ${selectedView.id}.`);
    } catch {
      setStatus("Could not save view.");
    } finally {
      setIsSaving(false);
    }
  }

  async function saveSiteSettings() {
    if (!site) {
      return;
    }

    setIsSaving(true);
    setStatus(null);

    try {
      const response = await fetch("/api/admin/config/site", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ site })
      });

      if (!response.ok) {
        throw new Error("Failed to save site settings.");
      }

      setStatus("Saved site settings.");
    } catch {
      setStatus("Could not save site settings.");
    } finally {
      setIsSaving(false);
    }
  }

  async function setPublished(published: boolean) {
    if (!selectedView) {
      return;
    }

    setIsSaving(true);
    setStatus(null);

    try {
      const response = await fetch(`/api/admin/config/views/${selectedView.id}/publish`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ published })
      });

      if (!response.ok) {
        throw new Error("Failed to update publication state.");
      }

      setPublishedViewIds((previous) => {
        const has = previous.includes(selectedView.id);

        if (published && !has) {
          return [...previous, selectedView.id];
        }

        if (!published && has) {
          return previous.filter((viewId) => viewId !== selectedView.id);
        }

        return previous;
      });

      setStatus(published ? `Published view ${selectedView.id} to runtime.` : `Unpublished view ${selectedView.id}.`);
    } catch {
      setStatus("Could not update publication state.");
    } finally {
      setIsSaving(false);
    }
  }

  const isSelectedViewPublished = selectedView ? publishedViewIds.includes(selectedView.id) : false;
  const inputClass =
    themeMode === "dark"
      ? "mt-1 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
      : "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800";
  const compactInputClass =
    themeMode === "dark"
      ? "mt-1 w-full rounded-lg border border-slate-600 bg-slate-800 px-2 py-1.5 text-slate-100"
      : "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-800";
  const blockClass =
    themeMode === "dark"
      ? "rounded-lg border border-slate-700 bg-slate-800 p-2"
      : "rounded-lg border border-slate-200 bg-slate-50 p-2";

  return (
    <section
      className={`mt-4 rounded-2xl border p-4 ${
        themeMode === "dark"
          ? "border-slate-700 bg-slate-900 text-slate-100"
          : "border-slate-200 bg-white text-slate-900"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-500">Semantic Studio V1</p>
          <h2 className="mt-1 text-2xl">Studio Builder</h2>
          <p className={`mt-1 text-sm ${themeMode === "dark" ? "text-slate-300" : "text-slate-600"}`}>No drag-and-drop. Configure views, components, variants, workflows, intents, and publish-ready structure.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              void saveSelectedView();
            }}
            disabled={isSaving || !selectedView}
            className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-sm font-medium text-cyan-600 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save View"}
          </button>
          <button
            type="button"
            onClick={() => {
              void saveSiteSettings();
            }}
            disabled={isSaving || !site}
            className={`rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50 ${
              themeMode === "dark"
                ? "border-slate-600 bg-slate-800 text-slate-100"
                : "border-slate-300 bg-slate-100 text-slate-800"
            }`}
          >
            Save Site
          </button>
          <button
            type="button"
            onClick={() => {
              void setPublished(!isSelectedViewPublished);
            }}
            disabled={isSaving || !selectedView}
            className={`rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50 ${
              isSelectedViewPublished
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-cyan-500/40 bg-cyan-500/10 text-cyan-600"
            }`}
          >
            {isSelectedViewPublished ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>

      {status && <p className={`mt-3 text-sm ${themeMode === "dark" ? "text-slate-300" : "text-slate-600"}`}>{status}</p>}

      <div className="mt-4 grid gap-4 xl:grid-cols-[15rem,1fr,1.2fr]">
        <aside className={`rounded-xl border p-2 ${themeMode === "dark" ? "border-slate-700 bg-slate-800/70" : "border-slate-200 bg-slate-50"}`}>
          <nav className="space-y-1">
            {studioScreens.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setScreen(item.id)}
                className={`w-full rounded-lg px-3 py-2 text-left ${
                  screen === item.id
                    ? "border border-cyan-500/40 bg-cyan-500/10 text-cyan-500"
                    : themeMode === "dark"
                      ? "border border-transparent bg-transparent text-slate-300 hover:bg-slate-700/60"
                      : "border border-transparent bg-transparent text-slate-700 hover:bg-white"
                }`}
              >
                <p className="text-sm font-semibold uppercase tracking-[0.08em]">{item.label}</p>
                <p className={`mt-0.5 text-xs ${themeMode === "dark" ? "text-slate-400" : "text-slate-500"}`}>{item.caption}</p>
              </button>
            ))}
          </nav>
        </aside>

        <div className={`space-y-3 rounded-xl border p-3 ${themeMode === "dark" ? "border-slate-700 bg-slate-800/60" : "border-slate-200 bg-white"}`}>
          {screen === "views" && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg">Views</h3>
                <select
                  className={`rounded-lg border px-2 py-1 text-sm ${themeMode === "dark" ? "border-slate-600 bg-slate-800 text-slate-100" : "border-slate-300 bg-slate-50 text-slate-800"}`}
                  value={selectedViewId}
                  onChange={(event) => setSelectedViewId(event.target.value)}
                >
                  {views.map((view) => (
                    <option key={view.id} value={view.id}>
                      {view.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedView && (
                <div className={`rounded-lg border px-3 py-2 text-sm ${themeMode === "dark" ? "border-slate-700 bg-slate-800 text-slate-200" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
                  Runtime status: {publishedViewIds.includes(selectedView.id) ? "published" : "draft"}
                </div>
              )}

              <div className={`rounded-lg border p-2 ${themeMode === "dark" ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-500">Quick Seed For FinPilot V1</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {finpilotViewSeeds.map((seed) => (
                    <button
                      key={seed.id}
                      type="button"
                      className={`rounded-lg border px-2 py-1 text-left text-sm ${themeMode === "dark" ? "border-slate-600 bg-slate-900 text-slate-100 hover:border-cyan-500/40" : "border-slate-300 bg-white text-slate-800 hover:border-cyan-400"}`}
                      onClick={() => addFinpilotView(seed)}
                      disabled={views.some((view) => view.id === seed.id)}
                    >
                      {views.some((view) => view.id === seed.id) ? `Added: ${seed.title}` : `Add: ${seed.title}`}
                    </button>
                  ))}
                </div>
              </div>

              {selectedView && (
                <>
                  <label className="text-sm">
                    View Title
                    <input
                      className={inputClass}
                      value={selectedView.title}
                      onChange={(event) => updateSelectedView({ ...selectedView, title: event.target.value })}
                    />
                  </label>

                  <label className="text-sm">
                    Layout Template
                    <select
                      className={inputClass}
                      value={selectedView.layoutTemplate}
                      onChange={(event) =>
                        updateSelectedView({
                          ...selectedView,
                          layoutTemplate: event.target.value as ViewConfig["layoutTemplate"]
                        })
                      }
                    >
                      <option value="balanced">balanced</option>
                      <option value="magazine">magazine</option>
                      <option value="editorial">editorial</option>
                      <option value="support">support</option>
                      <option value="stack">stack</option>
                    </select>
                  </label>

                  <div className={blockClass}>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold">Sections</p>
                      <button
                        type="button"
                        onClick={addSection}
                        className={`rounded-md border px-2 py-1 text-xs uppercase tracking-[0.08em] ${themeMode === "dark" ? "border-slate-500 bg-slate-900 text-slate-100" : "border-slate-300 bg-white text-slate-800"}`}
                      >
                        Add Component
                      </button>
                    </div>
                    <div className="space-y-1">
                      {orderedSections.map((section) => (
                        <button
                          key={section.id}
                          type="button"
                          onClick={() => setSelectedSectionId(section.id)}
                          className={`w-full rounded-md border px-2 py-1.5 text-left text-sm ${
                            selectedSection?.id === section.id
                              ? themeMode === "dark"
                                ? "border-cyan-500/40 bg-slate-900"
                                : "border-cyan-400 bg-white"
                              : themeMode === "dark"
                                ? "border-slate-700 bg-slate-800/60"
                                : "border-slate-200 bg-white"
                          }`}
                        >
                          {section.order}. {section.component} ({section.id})
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedSection && (
                    <div className={`rounded-lg border p-3 ${themeMode === "dark" ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"}`}>
                      <p className="text-sm font-semibold">Selected Section: {selectedSection.id}</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <label className="text-sm">
                          Component
                          <select
                            className={compactInputClass}
                            value={selectedSection.component}
                            onChange={(event) => {
                              const nextComponent = event.target.value as ViewSection["component"];
                              const allowed = workflowByComponent[nextComponent] ?? [];
                              updateSection(selectedSection.id, (section) => ({
                                ...section,
                                component: nextComponent,
                                workflow:
                                  section.workflow && !allowed.includes(section.workflow)
                                    ? undefined
                                    : section.workflow
                              }));
                            }}
                          >
                            {componentTypes.map((component) => (
                              <option key={component} value={component}>
                                {component}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="text-sm">
                          Workflow
                          <select
                            className={compactInputClass}
                            value={selectedSection.workflow ?? "none"}
                            onChange={(event) =>
                              updateSection(selectedSection.id, (section) => ({
                                ...section,
                                workflow:
                                  event.target.value === "none"
                                    ? undefined
                                    : (event.target.value as ViewSection["workflow"])
                              }))
                            }
                          >
                            <option value="none">none</option>
                            {(workflowByComponent[selectedSection.component] ?? []).map((workflow) => (
                              <option key={workflow} value={workflow}>
                                {workflow}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="text-sm sm:col-span-2">
                          Data Source
                          <input
                            className={compactInputClass}
                            value={selectedSection.dataSource}
                            onChange={(event) =>
                              updateSection(selectedSection.id, (section) => ({
                                ...section,
                                dataSource: event.target.value
                              }))
                            }
                          />
                        </label>

                        <label className="text-sm">
                          Variant Style
                          <select
                            className={compactInputClass}
                            value={selectedSection.style}
                            onChange={(event) =>
                              updateSection(selectedSection.id, (section) => ({
                                ...section,
                                style: event.target.value
                              }))
                            }
                          >
                            <option value="default">default</option>
                            <option value="minimal">minimal</option>
                            <option value="emphasis">emphasis</option>
                          </select>
                        </label>

                        <label className="text-sm">
                          Animation
                          <select
                            className={compactInputClass}
                            value={selectedSection.animation ?? "none"}
                            onChange={(event) =>
                              updateSection(selectedSection.id, (section) => ({
                                ...section,
                                animation:
                                  event.target.value === "none"
                                    ? "none"
                                    : (event.target.value as ViewSection["animation"])
                              }))
                            }
                          >
                            <option value="none">none</option>
                            <option value="fade-in">fade-in</option>
                            <option value="slide-up">slide-up</option>
                            <option value="stagger">stagger</option>
                          </select>
                        </label>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => moveSection(selectedSection.id, "up")}
                          className={`rounded-md border px-2 py-1 text-xs uppercase tracking-[0.08em] ${themeMode === "dark" ? "border-slate-500 bg-slate-800" : "border-slate-300 bg-slate-100"}`}
                        >
                          Move Up
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(selectedSection.id, "down")}
                          className={`rounded-md border px-2 py-1 text-xs uppercase tracking-[0.08em] ${themeMode === "dark" ? "border-slate-500 bg-slate-800" : "border-slate-300 bg-slate-100"}`}
                        >
                          Move Down
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSection(selectedSection.id)}
                          className="rounded-md border border-red-300 bg-red-50 px-2 py-1 text-xs uppercase tracking-[0.08em] text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {screen === "components" && (
            <>
              <h3 className="text-lg">Component Registry</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {componentTypes.map((component) => (
                  <article key={component} className={`rounded-lg border p-3 ${themeMode === "dark" ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                    <p className="text-sm font-semibold">{component}</p>
                    <p className={`mt-1 text-xs ${themeMode === "dark" ? "text-slate-400" : "text-slate-600"}`}>Properties, variants, styling, and AI-assisted patching will live here.</p>
                  </article>
                ))}
              </div>
            </>
          )}

          {screen === "variants" && (
            <>
              <h3 className="text-lg">Variants</h3>
              <div className={`rounded-lg border p-3 text-sm ${themeMode === "dark" ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
                <p>Variant mode is token-driven in V1.</p>
                <p className="mt-1">Current style tokens available now: default, minimal, emphasis.</p>
                <p className="mt-1">Next increment: structured token objects per component variant persisted in storage.</p>
              </div>
            </>
          )}

          {screen === "workflows" && (
            <>
              <h3 className="text-lg">Workflows</h3>
              <div className="space-y-2">
                {workflowTypes.map((workflow) => (
                  <div key={workflow} className={`rounded-lg border p-3 text-sm ${themeMode === "dark" ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                    <p className="font-semibold">{workflow}</p>
                    <p className={`mt-1 ${themeMode === "dark" ? "text-slate-300" : "text-slate-600"}`}>
                      {workflow === "getArticles" && "Hydrates article lists and article detail flows."}
                      {workflow === "getFaqs" && "Hydrates FAQ content by topic or intent."}
                      {workflow === "getCalculator" && "Hydrates calculator defaults and scenarios."}
                      {workflow === "getSupportAnswers" && "Hydrates support guidance matches for chat intents."}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {screen === "content" && (
            <>
              <h3 className="text-lg">Content</h3>
              <div className={`rounded-lg border p-3 text-sm ${themeMode === "dark" ? "border-slate-700 bg-slate-800 text-slate-300" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
                <p>Each section binds to a semantic data source path.</p>
                <p className="mt-1">Edit data source in Views &gt; Selected Section.</p>
              </div>
            </>
          )}

          {screen === "intents" && selectedView && (
            <>
              <h3 className="text-lg">Intent Rules for {selectedView.title}</h3>
              <div className="space-y-2">
                {selectedView.intentVariants.length === 0 && (
                  <p className={`text-sm ${themeMode === "dark" ? "text-slate-400" : "text-slate-600"}`}>No intent variants yet for this view.</p>
                )}
                {selectedView.intentVariants.map((variant) => (
                  <article key={variant.id} className={`rounded-lg border p-3 ${themeMode === "dark" ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-slate-50"}`}>
                    <p className="text-sm font-semibold">{variant.intent}</p>
                    <p className={`mt-1 text-xs ${themeMode === "dark" ? "text-slate-400" : "text-slate-600"}`}>Order: {variant.sectionOrder.join(" > ")}</p>
                  </article>
                ))}
              </div>
            </>
          )}

          {screen === "settings" && site && (
            <>
              <h3 className="text-lg">Settings</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  Site Name
                  <input
                    className={inputClass}
                    value={site.siteName}
                    onChange={(event) => setSite({ ...site, siteName: event.target.value })}
                  />
                </label>
                <label className="text-sm">
                  Active Layout
                  <select
                    className={inputClass}
                    value={site.activeLayout}
                    onChange={(event) =>
                      setSite({ ...site, activeLayout: event.target.value as SiteSettings["activeLayout"] })
                    }
                  >
                    {site.layouts.map((layout) => (
                      <option key={layout.id} value={layout.id}>
                        {layout.id}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}
        </div>

        <div className={`rounded-xl border p-3 ${themeMode === "dark" ? "border-slate-700 bg-slate-800/70" : "border-slate-200 bg-white"}`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-lg">Live Runtime Preview</h3>
            <p className={`text-xs uppercase tracking-[0.12em] ${themeMode === "dark" ? "text-slate-400" : "text-slate-500"}`}>Builder changes render instantly</p>
          </div>
          {!previewSchema && <p className={`text-sm ${themeMode === "dark" ? "text-slate-300" : "text-slate-600"}`}>Select a view to render preview.</p>}
          {previewSchema && <PreviewRenderer schema={previewSchema} layoutMode="default" />}
        </div>
      </div>
    </section>
  );
}