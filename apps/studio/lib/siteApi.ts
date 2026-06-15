import { NextRequest } from "next/server";

function getSiteBaseUrl(): string {
  return process.env.SITE_APP_BASE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_APP_URL?.trim() || "http://localhost:3000";
}

export function getSiteApiUrl(path: string): string {
  const base = getSiteBaseUrl().replace(/\/$/, "");
  const nextPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${nextPath}`;
}

export function getAdminHeaders(request: NextRequest): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  const configuredAdminKey = process.env.SITE_ADMIN_API_KEY?.trim();
  const forwardedAdminKey = request.headers.get("x-admin-key")?.trim();

  if (configuredAdminKey) {
    headers["x-admin-key"] = configuredAdminKey;
  } else if (forwardedAdminKey) {
    headers["x-admin-key"] = forwardedAdminKey;
  }

  return headers;
}
