import { NextRequest, NextResponse } from "next/server";
import { validateBackendContracts } from "@finpilot/framework/backend/validation";

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_API_KEY?.trim();

  if (!expected) {
    return true;
  }

  const supplied = request.headers.get("x-admin-key")?.trim();
  return supplied === expected;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const baseUrl = process.env.BACKEND_API_BASE_URL?.trim() || `${request.nextUrl.origin}/api/mock-backend`;

  const report = await validateBackendContracts(baseUrl);
  return NextResponse.json({
    ...report,
    usedMockBackend: !process.env.BACKEND_API_BASE_URL?.trim()
  });
}
