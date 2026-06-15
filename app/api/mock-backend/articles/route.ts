import { NextRequest, NextResponse } from "next/server";
import { getArticlesByCategory } from "@finpilot/framework/content/contentService";

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get("category")?.trim();
  const category = categoryParam && categoryParam !== "all" ? categoryParam : undefined;
  const items = await getArticlesByCategory(category);

  return NextResponse.json({
    items
  });
}
