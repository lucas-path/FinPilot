import { NextRequest, NextResponse } from "next/server";
import { getAdminHeaders, getSiteApiUrl } from "../../../../../lib/siteApi";

export async function POST(request: NextRequest) {
  const body = await request.text();

  const response = await fetch(getSiteApiUrl("/api/admin/cache/invalidate"), {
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
