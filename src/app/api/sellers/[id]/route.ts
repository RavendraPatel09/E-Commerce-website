import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    if (session.role === "seller" && session.sellerId !== params.id) {
      return NextResponse.json({ success: false, error: "Forbidden: Cannot view another seller's KYC profile" }, { status: 403 });
    }

    const seller = db.getSellerById(params.id);
    if (!seller) {
      return NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, seller });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const { action, status, rejectionReason, ...updates } = body;

    if (action === "verify" || action === "reject" || status) {
      if (session.role !== "admin") {
        return NextResponse.json({ success: false, error: "Forbidden: Only admins can verify or reject sellers" }, { status: 403 });
      }
      const targetStatus = action === "verify" ? "VERIFIED" : action === "reject" ? "REJECTED" : status;
      const updated = db.verifySeller(params.id, targetStatus, stripHtmlAndScripts(rejectionReason, 300));
      if (!updated) {
        return NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, seller: updated });
    }

    if (session.role === "seller" && session.sellerId !== params.id) {
      return NextResponse.json({ success: false, error: "Forbidden: Cannot edit another seller" }, { status: 403 });
    }

    const updated = db.updateSeller(params.id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, seller: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
