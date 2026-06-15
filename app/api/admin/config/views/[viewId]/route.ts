import { NextRequest, NextResponse } from "next/server";
import { getView, upsertView } from "@finpilot/framework/admin/configStorePrisma";
import { viewConfigSchema } from "@finpilot/framework/admin/configTypes";

export async function GET(_: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;
  const view = await getView(viewId);

  if (!view) {
    return NextResponse.json(
      {
        error: "View not found."
      },
      {
        status: 404
      }
    );
  }

  return NextResponse.json({ view });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ viewId: string }> }) {
  const { viewId } = await context.params;

  try {
    const body = await request.json();
    const parsed = viewConfigSchema.parse(body.view);

    if (parsed.id !== viewId) {
      return NextResponse.json(
        {
          error: "View ID mismatch."
        },
        {
          status: 400
        }
      );
    }

    return NextResponse.json({
      view: await upsertView(parsed)
    });
  } catch {
    return NextResponse.json(
      {
        error: "Invalid view payload."
      },
      {
        status: 400
      }
    );
  }
}
