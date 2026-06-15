"use client";

import type { PageSchema } from "@finpilot/framework/types/schema";

type StudioSchemaRendererProps = {
  schema: PageSchema;
  layoutMode?: "default" | "auto";
  layoutDebug?: boolean;
};

export default function StudioSchemaRenderer({ schema }: StudioSchemaRendererProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-cyan-300">Preview Schema</h4>
        <p className="text-xs text-slate-400">{schema.pageType} | {schema.layoutTemplate}</p>
      </div>
      <div className="mt-3 space-y-2">
        {schema.components.map((component, index) => (
          <article key={`${component.id}-${index}`} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-400">
              {index + 1}. {component.type}
            </p>
            {component.workflow && (
              <p className="mt-1 text-xs text-cyan-300">workflow: {component.workflow}</p>
            )}
            <pre className="mt-2 overflow-auto rounded-md bg-slate-900 p-2 text-xs text-slate-300">
{JSON.stringify(component.props, null, 2)}
            </pre>
          </article>
        ))}
      </div>
    </section>
  );
}
