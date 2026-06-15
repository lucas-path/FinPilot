import { NextResponse } from "next/server";
import { listPublishedViewIds, listViews } from "@finpilot/framework/admin/configStorePrisma";

export async function GET() {
  const [views, publishedViewIds] = await Promise.all([listViews(), listPublishedViewIds()]);

  return NextResponse.json({
    views,
    publishedViewIds
  });
}
