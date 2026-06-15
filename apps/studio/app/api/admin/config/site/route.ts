import { NextRequest, NextResponse } from "next/server";
import { getAdminHeaders, getSiteApiUrl } from "../../../../../lib/siteApi";

export async function GET(request: NextRequest) {
  const response = await fetch(getSiteApiUrl("/api/admin/config/site"), {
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

export async function PUT(request: NextRequest) {
  const body = await request.text();
  const response = await fetch(getSiteApiUrl("/api/admin/config/site"), {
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
