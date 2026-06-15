import { NextResponse } from "next/server";
import { getContentVersion } from "@finpilot/framework/content/contentService";

export async function GET() {
  return NextResponse.json({
    version: getContentVersion()
  });
}
