import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const updated = db.updateSection(params.id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, section: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const deleted = db.deleteSection(params.id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
