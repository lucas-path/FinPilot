import { NextRequest, NextResponse } from "next/server";
import { getSiteApiUrl } from "../../../../lib/siteApi";

export async function GET(request: NextRequest) {
  const limitParam = request.nextUrl.searchParams.get("limit");
  const query = limitParam ? `?limit=${encodeURIComponent(limitParam)}` : "";

  const response = await fetch(getSiteApiUrl(`/api/admin/metrics${query}`), {
    method: "GET",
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
