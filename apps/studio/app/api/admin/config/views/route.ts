import { NextRequest, NextResponse } from "next/server";
import { getAdminHeaders, getSiteApiUrl } from "../../../../../lib/siteApi";

export async function GET(request: NextRequest) {
  const response = await fetch(getSiteApiUrl("/api/admin/config/views"), {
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
