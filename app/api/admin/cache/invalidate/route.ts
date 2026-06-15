import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { componentTypes } from "@finpilot/framework/types/schema";
import { invalidateCaches } from "@finpilot/framework/cache/schemaCache";
import { recordAdminInvalidateEvent } from "@finpilot/framework/monitoring/planMonitor";

const invalidateRequestSchema = z.discriminatedUnion("pattern", [
  z.object({
    pattern: z.literal("all")
  }),
  z.object({
    pattern: z.literal("intent"),
    intent: z.string().min(1)
  }),
  z.object({
    pattern: z.literal("component"),
    componentType: z.enum(componentTypes)
  })
]);

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_API_KEY?.trim();

  if (!expected) {
    return true;
  }

  const supplied = request.headers.get("x-admin-key")?.trim();
  return supplied === expected;
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();

  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = invalidateRequestSchema.parse(body);
    const result = await invalidateCaches(parsed);

    recordAdminInvalidateEvent({
      status: "ok",
      pattern: parsed.pattern,
      target:
        parsed.pattern === "intent"
          ? parsed.intent
          : parsed.pattern === "component"
            ? parsed.componentType
            : "all",
      durationMs: Date.now() - startedAt,
      details: `deleted page=${result.deletedPageKeys}, fragment=${result.deletedFragmentKeys}, backend=${result.backend}`
    });

    return NextResponse.json({
      ok: true,
      result
    });
  } catch (error) {
    recordAdminInvalidateEvent({
      status: "error",
      pattern: "all",
      target: "invalid-request",
      durationMs: Date.now() - startedAt,
      details: error instanceof Error ? error.message : "Unknown invalidation error"
    });

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid invalidation payload.",
          issues: error.issues
        },
        {
          status: 400
        }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to invalidate cache."
      },
      {
        status: 500
      }
    );
  }
}
