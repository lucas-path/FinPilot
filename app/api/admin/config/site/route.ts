import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings, updateSiteSettings } from "@finpilot/framework/admin/configStorePrisma";
import { siteSettingsSchema } from "@finpilot/framework/admin/configTypes";

export async function GET() {
  return NextResponse.json({
    site: await getSiteSettings()
  });
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = siteSettingsSchema.parse(body.site);

    return NextResponse.json({
      site: await updateSiteSettings(parsed)
    });
  } catch {
    return NextResponse.json(
      {
        error: "Invalid site settings payload."
      },
      {
        status: 400
      }
    );
  }
}
