import { NextRequest, NextResponse } from "next/server";
import { getAdminHeaders, getSiteApiUrl } from "../../../../../../../lib/siteApi";

export async function POST(request: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;
  const body = await request.text();

  const response = await fetch(getSiteApiUrl(`/api/admin/config/views/${encodeURIComponent(viewId)}/publish`), {
    method: "POST",
    headers: getAdminHeaders(request),
    body
  });

  const payload = await response.text();

  return new NextResponse(payload, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json"
    }
  });
}
