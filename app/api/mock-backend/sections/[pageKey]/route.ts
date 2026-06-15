import { NextResponse } from "next/server";
import { getPageSections, type PageKey } from "@finpilot/framework/content/pageSections";

const allowedKeys: PageKey[] = ["home", "investing", "saving", "retirement", "budgeting"];

export async function GET(_: Request, context: { params: Promise<{ pageKey: string }> }) {
  const { pageKey } = await context.params;

  if (!allowedKeys.includes(pageKey as PageKey)) {
    return NextResponse.json(
      {
        error: "Unknown page key."
      },
      {
        status: 404
      }
    );
  }

  return NextResponse.json(getPageSections(pageKey as PageKey));
}
