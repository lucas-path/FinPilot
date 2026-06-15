import { NextRequest, NextResponse } from "next/server";
import { createProviderContext } from "@finpilot/framework/backend/providers";
import { planSchema } from "@finpilot/framework/planner/plannerService";
import { getSchemaCacheKey, getCachedSchema, setCachedSchema } from "@finpilot/framework/cache/schemaCache";
import { normalizeIntent } from "@finpilot/framework/intent/normalizeIntent";
import { recordPlanEvent } from "@finpilot/framework/monitoring/planMonitor";
import type { SchemaSource } from "@finpilot/framework/types/schema";

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  let rawIntent = "home";
  let normalizedIntent = "home";
  let cacheKey = "schema:intent:home";
  let source: SchemaSource = "planner";
  let fragmentHits = 0;
  let fragmentMisses = 0;

  try {
    const body = (await request.json()) as { intent?: string; bypassPageCache?: boolean };
    const bypassPageCache = body.bypassPageCache === true;
    rawIntent = typeof body.intent === "string" ? body.intent : "home";
    normalizedIntent = normalizeIntent(rawIntent);

    cacheKey = getSchemaCacheKey(normalizedIntent);
    const cached = bypassPageCache ? null : await getCachedSchema(cacheKey);
    const providerContext = createProviderContext();

    if (cached) {
      source = "page-cache";

      recordPlanEvent({
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        rawIntent,
        normalizedIntent,
        cacheKey,
        source,
        status: "ok",
        durationMs: Date.now() - startedAt
      });

      return NextResponse.json({ schema: cached, source, fragmentHits: 0, fragmentMisses: 0 });
    }

    const planned = await planSchema(normalizedIntent, rawIntent, { context: providerContext });
    source = planned.source;
    fragmentHits = planned.fragmentHits;
    fragmentMisses = planned.fragmentMisses;

    const schema = planned.schema;
    if (!bypassPageCache) {
      await setCachedSchema(cacheKey, schema);
    }

    recordPlanEvent({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      rawIntent,
      normalizedIntent,
      cacheKey,
      source,
      status: "ok",
      durationMs: Date.now() - startedAt,
      fragmentHits,
      fragmentMisses
    });

    return NextResponse.json({ schema, source, fragmentHits, fragmentMisses });
  } catch (error) {
    recordPlanEvent({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      rawIntent,
      normalizedIntent,
      cacheKey,
      source,
      status: "error",
      durationMs: Date.now() - startedAt,
      fragmentHits,
      fragmentMisses,
      errorMessage: error instanceof Error ? error.message : "Unknown planner error"
    });

    return NextResponse.json(
      {
        error: "Unable to produce schema"
      },
      {
        status: 500
      }
    );
  }
}
