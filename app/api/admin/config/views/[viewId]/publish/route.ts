import { NextRequest, NextResponse } from "next/server";
import { setViewPublished } from "@finpilot/framework/admin/configStorePrisma";

export async function POST(request: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;

  try {
    const body = (await request.json()) as { published?: boolean };
    const published = body.published === true;

    const ok = await setViewPublished(viewId, published);

    if (!ok) {
      return NextResponse.json(
        {
          error: "View not found or could not update publication state."
        },
        {
          status: 404
        }
      );
    }

    return NextResponse.json({
      ok: true,
      viewId,
      published
    });
  } catch {
    return NextResponse.json(
      {
        error: "Invalid publish payload."
      },
      {
        status: 400
      }
    );
  }
}
