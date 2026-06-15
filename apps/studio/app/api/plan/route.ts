import { NextRequest, NextResponse } from "next/server";
import { getSiteApiUrl } from "../../../lib/siteApi";

export async function POST(request: NextRequest) {
  const body = await request.text();

  const response = await fetch(getSiteApiUrl("/api/plan"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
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
