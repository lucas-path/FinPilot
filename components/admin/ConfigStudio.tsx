"use client";

import { useEffect, useMemo, useState } from "react";
import type { SiteSettings, ViewConfig, ViewSection } from "@finpilot/framework/admin/configTypes";
import { componentTypes, workflowTypes } from "@finpilot/framework/types/schema";

type ConfigApiState = {
  site: SiteSettings | null;
  views: ViewConfig[];
  selectedViewId: string;
};

type LayoutOption = SiteSettings["layouts"][number];

function reorderSections(sections: ViewSection[]): ViewSection[] {
  return sections
    .slice()
    .sort((left, right) => left.order - right.order)
    .map((section, index) => ({
      ...section,
      order: index + 1
    }));
}

function sortSections(sections: ViewSection[]): ViewSection[] {
  return sections.slice().sort((left, right) => left.order - right.order);
}

function createSectionTemplate(index: number): ViewSection {
  return {
    id: `section_${index + 1}`,
    component: "FeatureGrid",
    dataSource: "featuredContent",
    style: "modern",
    columns: 3,
    animation: "fade-in",
    order: index + 1,
    priority: 100 - index,
    relationships: {
      dependsOn: [],
      intentPriority: []
    }
  };
}

export default function ConfigStudio() {
  const [state, setState] = useState<ConfigApiState>({
    site: null,
    views: [],
    selectedViewId: ""
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadConfig() {
      const [siteResponse, viewsResponse] = await Promise.all([
        fetch("/api/admin/config/site", { cache: "no-store" }),
        fetch("/api/admin/config/views", { cache: "no-store" })
      ]);

      if (!siteResponse.ok || !viewsResponse.ok) {
        if (!cancelled) {
          setStatus("Unable to load admin config studio data.");
        }
        return;
      }

      const sitePayload = (await siteResponse.json()) as { site: SiteSettings };
      const viewsPayload = (await viewsResponse.json()) as { views: ViewConfig[] };

      if (!cancelled) {
        const defaultSectionId =
          viewsPayload.views[0]?.sections
            .slice()
            .sort((left, right) => left.order - right.order)[0]?.id ?? "";

        setState({
          site: sitePayload.site,
          views: viewsPayload.views,
          selectedViewId: viewsPayload.views[0]?.id ?? ""
        });
        setSelectedSectionId(defaultSectionId);
        setStatus(null);
      }
    }

    void loadConfig();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedView = useMemo(
    () => state.views.find((view) => view.id === state.selectedViewId) ?? null,
    [state.views, state.selectedViewId]
  );

  const orderedSections = useMemo(
    () => (selectedView ? sortSections(selectedView.sections) : []),
    [selectedView]
  );

  const selectedSection = useMemo(
    () => orderedSections.find((section) => section.id === selectedSectionId) ?? orderedSections[0] ?? null,
    [orderedSections, selectedSectionId]
  );

  useEffect(() => {
    if (!selectedSection) {
      setSelectedSectionId("");
      return;
    }

    if (selectedSection.id !== selectedSectionId) {
      setSelectedSectionId(selectedSection.id);
    }
  }, [selectedSection, selectedSectionId]);

  function setSite(nextSite: SiteSettings) {
    setState((previous) => ({
      ...previous,
      site: nextSite
    }));
  }

  function setSelectedView(nextView: ViewConfig) {
    setState((previous) => ({
      ...previous,
      views: previous.views.map((view) => (view.id === nextView.id ? nextView : view))
    }));

    const firstSectionId =
      nextView.sections
        .slice()
        .sort((left, right) => left.order - right.order)[0]
        ?.id ?? "";

    setSelectedSectionId(firstSectionId);
  }

  async function saveSiteSettings() {
    if (!state.site) {
      return;
    }

    setSaving(true);
    setStatus(null);

    try {
      const response = await fetch("/api/admin/config/site", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ site: state.site })
      });

      if (!response.ok) {
        throw new Error("Failed to save site settings.");
      }

      setStatus("Site settings saved.");
    } catch {
      setStatus("Failed to save site settings.");
    } finally {
      setSaving(false);
    }
  }

  async function saveViewConfig() {
    if (!selectedView) {
      return;
    }

    setSaving(true);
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
        throw new Error("Failed to save view config.");
      }

      setStatus("View config saved.");
    } catch {
      setStatus("Failed to save view config.");
    } finally {
      setSaving(false);
    }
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

    setSelectedView({
      ...selectedView,
      sections: reorderSections(next)
    });
  }

  function updateSection(sectionId: string, updater: (section: ViewSection) => ViewSection) {
    if (!selectedView) {
      return;
    }

    const nextSections = selectedView.sections.map((section) =>
      section.id === sectionId ? updater(section) : section
    );

    setSelectedView({
      ...selectedView,
      sections: nextSections
    });
  }

  function addSection() {
    if (!selectedView) {
      return;
    }

    const ordered = sortSections(selectedView.sections);
    const nextSection = createSectionTemplate(ordered.length);

    setSelectedView({
      ...selectedView,
      sections: reorderSections([...ordered, nextSection])
    });
  }

  if (!state.site) {
    return (
      <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
        <h2 className="text-xl">Config Studio</h2>
        <p className="mt-2 text-sm text-ink/80">Loading site and view config...</p>
      </section>
    );
  }

  const site = state.site;
  const layoutOptions = site.layouts;

  return (
    <section className="mt-4 rounded-2xl border border-accent/20 bg-white/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl">Config Studio</h2>
        <p className="text-xs uppercase tracking-[0.12em] text-ink/70">
          structure + data + behavior + intent + presentation
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-accent/15 bg-paper/55 p-4">
          <h3 className="text-lg">Site Settings</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Site Name
              <input
                className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                value={site.siteName}
                onChange={(event) => setSite({ ...site, siteName: event.target.value })}
              />
            </label>

            <label className="text-sm">
              Active Layout
              <select
                className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                value={site.activeLayout}
                onChange={(event) => setSite({ ...site, activeLayout: event.target.value as SiteSettings["activeLayout"] })}
              >
                {layoutOptions.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              Website Zone Layout
              <select
                className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                value={site.zoneLayouts.website}
                onChange={(event) =>
                  setSite({
                    ...site,
                    zoneLayouts: {
                      ...site.zoneLayouts,
                      website: event.target.value as SiteSettings["zoneLayouts"]["website"]
                    }
                  })
                }
              >
                {layoutOptions.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              Platform Zone Layout
              <select
                className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                value={site.zoneLayouts.platform}
                onChange={(event) =>
                  setSite({
                    ...site,
                    zoneLayouts: {
                      ...site.zoneLayouts,
                      platform: event.target.value as SiteSettings["zoneLayouts"]["platform"]
                    }
                  })
                }
              >
                {layoutOptions.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="text-ink/70">
                  <th className="pr-2">Layout</th>
                  <th className="pr-2">Width</th>
                  <th className="pr-2">Header</th>
                  <th className="pr-2">Gap</th>
                  <th className="pr-2">Anim</th>
                </tr>
              </thead>
              <tbody>
                {layoutOptions.map((layout: LayoutOption) => (
                  <tr key={layout.id}>
                    <td className="pr-2 py-1">{layout.label}</td>
                    <td className="pr-2 py-1">{layout.contentWidth}</td>
                    <td className="pr-2 py-1">{layout.headerStyle}</td>
                    <td className="pr-2 py-1">{layout.sectionGap}</td>
                    <td className="pr-2 py-1">{layout.animationStyle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            className="mt-3 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium disabled:opacity-50"
            disabled={saving}
            onClick={() => {
              void saveSiteSettings();
            }}
          >
            Save Site Settings
          </button>
        </article>

        <article className="rounded-xl border border-accent/15 bg-paper/55 p-4 lg:col-span-2">
          <h3 className="text-lg">View Editor</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              View
              <select
                className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                value={state.selectedViewId}
                onChange={(event) => setState((previous) => ({ ...previous, selectedViewId: event.target.value }))}
              >
                {state.views.map((view) => (
                  <option key={view.id} value={view.id}>
                    {view.title}
                  </option>
                ))}
              </select>
            </label>

            {selectedView && (
              <label className="text-sm">
                Layout
                <select
                  className="mt-1 w-full rounded-lg border border-accent/20 bg-white px-3 py-2"
                  value={selectedView.layout}
                  onChange={(event) =>
                    setSelectedView({
                      ...selectedView,
                      layout: event.target.value as ViewConfig["layout"]
                    })
                  }
                >
                  {layoutOptions.map((layout) => (
                    <option key={layout.id} value={layout.id}>
                      {layout.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {selectedView && (
            <>
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <article className="rounded-lg border border-accent/15 bg-white/85 p-3">
                  <p className="text-xs uppercase tracking-[0.12em] text-ink/70">Components</p>
                  <div className="mt-2 space-y-2">
                    {orderedSections.map((section) => (
                      <div
                        key={section.id}
                        className={`w-full rounded-md border px-3 py-2 text-left text-sm ${
                          selectedSection?.id === section.id
                            ? "border-accent/45 bg-accent/10"
                            : "border-accent/15 bg-paper/60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            className="text-left font-semibold"
                            onClick={() => setSelectedSectionId(section.id)}
                            type="button"
                          >
                            {section.order}. {section.id}
                          </button>
                          <span className="text-xs text-ink/70">{section.component}</span>
                        </div>
                        <div className="mt-1 flex gap-2">
                          <button
                            className="rounded border border-accent/20 px-2 py-0.5 text-xs"
                            onClick={(event) => {
                              event.stopPropagation();
                              moveSection(section.id, "up");
                            }}
                            type="button"
                          >
                            ↑
                          </button>
                          <button
                            className="rounded border border-accent/20 px-2 py-0.5 text-xs"
                            onClick={(event) => {
                              event.stopPropagation();
                              moveSection(section.id, "down");
                            }}
                            type="button"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="rounded-lg border border-accent/15 bg-white/85 p-3">
                  <p className="text-xs uppercase tracking-[0.12em] text-ink/70">Section Settings</p>

                  {!selectedSection && <p className="mt-2 text-sm text-ink/70">Select a component from the list.</p>}

                  {selectedSection && (
                    <div className="mt-2 space-y-2">
                      <details open className="rounded-md border border-accent/15 bg-paper/50 p-2">
                        <summary className="cursor-pointer text-sm font-semibold">Capability and Presentation</summary>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <label className="text-xs">
                            Component Capability
                            <select
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.component}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  component: event.target.value as ViewSection["component"]
                                }))
                              }
                            >
                              {componentTypes.map((component) => (
                                <option key={component} value={component}>
                                  {component}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="text-xs">
                            Style
                            <input
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.style}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  style: event.target.value
                                }))
                              }
                            />
                          </label>

                          <label className="text-xs">
                            Animation
                            <select
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.animation ?? "none"}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  animation:
                                    event.target.value === "none"
                                      ? undefined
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

                          <label className="text-xs">
                            Priority
                            <input
                              type="number"
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.priority}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  priority: Number(event.target.value) || current.priority
                                }))
                              }
                            />
                          </label>
                        </div>
                      </details>

                      <details open className="rounded-md border border-accent/15 bg-paper/50 p-2">
                        <summary className="cursor-pointer text-sm font-semibold">Data and Workflow</summary>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2">
                          <label className="text-xs">
                            Data Source
                            <input
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.dataSource}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  dataSource: event.target.value
                                }))
                              }
                            />
                          </label>

                          <label className="text-xs">
                            Workflow
                            <select
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.workflow ?? ""}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  workflow:
                                    event.target.value.length > 0
                                      ? (event.target.value as ViewSection["workflow"])
                                      : undefined
                                }))
                              }
                            >
                              <option value="">none</option>
                              {workflowTypes.map((workflow) => (
                                <option key={workflow} value={workflow}>
                                  {workflow}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </details>

                      <details open className="rounded-md border border-accent/15 bg-paper/50 p-2">
                        <summary className="cursor-pointer text-sm font-semibold">Relationships and Intent</summary>
                        <div className="mt-2 grid gap-2">
                          <label className="text-xs">
                            Relationships (dependsOn, comma)
                            <input
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.relationships.dependsOn.join(",")}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  relationships: {
                                    ...current.relationships,
                                    dependsOn: event.target.value
                                      .split(",")
                                      .map((value) => value.trim())
                                      .filter(Boolean)
                                  }
                                }))
                              }
                            />
                          </label>

                          <label className="text-xs">
                            Intent Priority Rules (comma)
                            <input
                              className="mt-1 w-full rounded-md border border-accent/20 bg-paper/70 px-2 py-1"
                              value={selectedSection.relationships.intentPriority.join(",")}
                              onChange={(event) =>
                                updateSection(selectedSection.id, (current) => ({
                                  ...current,
                                  relationships: {
                                    ...current.relationships,
                                    intentPriority: event.target.value
                                      .split(",")
                                      .map((value) => value.trim())
                                      .filter(Boolean)
                                  }
                                }))
                              }
                            />
                          </label>
                        </div>
                      </details>
                    </div>
                  )}
                </article>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  className="rounded-lg border border-accent/20 px-3 py-2 text-sm"
                  onClick={addSection}
                  type="button"
                >
                  + Add Component
                </button>
                <button
                  className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm font-medium disabled:opacity-50"
                  disabled={saving}
                  onClick={() => {
                    void saveViewConfig();
                  }}
                >
                  Save View
                </button>
              </div>

              <div className="mt-3 rounded-lg border border-accent/15 bg-paper/50 p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-ink/70">Semantic View JSON</p>
                <pre className="mt-2 overflow-x-auto text-xs text-ink/85">{JSON.stringify(selectedView, null, 2)}</pre>
              </div>
            </>
          )}
        </article>
      </div>

      {status && <p className="mt-3 text-sm text-ink/80">{status}</p>}
    </section>
  );
}
