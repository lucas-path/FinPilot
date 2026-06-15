import { NextRequest, NextResponse } from "next/server";
import { getMonitorUptimeSeconds, getPlanMetrics } from "@finpilot/framework/monitoring/planMonitor";
import { getCacheBackendLabel } from "@finpilot/framework/cache/schemaCache";

export async function GET(request: NextRequest) {
  const limitParam = request.nextUrl.searchParams.get("limit");
  const parsedLimit = limitParam ? Number(limitParam) : 25;
  const limit = Number.isFinite(parsedLimit) ? parsedLimit : 25;

  const metrics = getPlanMetrics(limit);

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    uptimeSeconds: getMonitorUptimeSeconds(),
    cacheBackend: getCacheBackendLabel(),
    metrics
  });
}
