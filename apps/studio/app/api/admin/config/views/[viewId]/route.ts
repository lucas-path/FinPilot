import { NextRequest, NextResponse } from "next/server";
import { getAdminHeaders, getSiteApiUrl } from "../../../../../../lib/siteApi";

export async function GET(request: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;

  const response = await fetch(getSiteApiUrl(`/api/admin/config/views/${encodeURIComponent(viewId)}`), {
    method: "GET",
    headers: getAdminHeaders(request),
    cache: "no-store"
  });

  const payload = await response.text();

  return new NextResponse(payload, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json"
    }
  });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;
  const body = await request.text();

  const response = await fetch(getSiteApiUrl(`/api/admin/config/views/${encodeURIComponent(viewId)}`), {
    method: "PUT",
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
