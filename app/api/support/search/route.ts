import { NextResponse } from "next/server";
import { createProviderContext } from "@finpilot/framework/backend/providers";
import { searchSupportKnowledgeBase } from "@finpilot/framework/support/search";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: unknown };
    const query = typeof body.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json(
        {
          ok: false,
          error: "query is required"
        },
        { status: 400 }
      );
    }

    const providerContext = createProviderContext();
    const result = await searchSupportKnowledgeBase(query, providerContext.providers);

    return NextResponse.json({
      ok: true,
      result
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to process support query"
      },
      { status: 500 }
    );
  }
}
