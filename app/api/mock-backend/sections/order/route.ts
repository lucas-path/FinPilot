import { NextResponse } from "next/server";
import { getPageOrder } from "@finpilot/framework/content/pageSections";

export async function GET() {
  return NextResponse.json({
    items: getPageOrder()
  });
}
