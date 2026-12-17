import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    if (session.role === "seller" && session.sellerId !== params.id) {
      return NextResponse.json({ success: false, error: "Forbidden: Cannot view another seller's financials" }, { status: 403 });
    }

    const seller = db.getSellerById(params.id);
    if (!seller) {
      return NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
    }

    const financials = db.getSellerFinancials(params.id);
    const payouts = db.getPayouts(params.id);

    return NextResponse.json({
      success: true,
      seller,
      financials,
      payouts,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
