import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const { searchParams } = new URL(request.url);
    const requestedSellerId = searchParams.get("sellerId") || undefined;

    const targetSellerId = session.role === "seller" ? session.sellerId : requestedSellerId;
    const payouts = db.getPayouts(targetSellerId);
    return NextResponse.json({ success: true, payouts });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const { sellerId, amount } = body;
    const effectiveSellerId = session.role === "seller" ? session.sellerId : sellerId;

    if (!effectiveSellerId || !amount || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: "sellerId and a positive amount are required" },
        { status: 400 }
      );
    }

    const financials = db.getSellerFinancials(effectiveSellerId);
    if (Number(amount) > financials.availableBalance) {
      return NextResponse.json(
        {
          success: false,
          error: `Requested amount exceeds available balance (₹${financials.availableBalance.toLocaleString()})`,
        },
        { status: 400 }
      );
    }

    const payout = db.requestPayout(effectiveSellerId, Number(amount));
    return NextResponse.json({ success: true, payout }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const { id, utr, settlementMethod = "NEFT" } = body;

    if (!id || !utr) {
      return NextResponse.json(
        { success: false, error: "Payout id and Banking UTR reference are required" },
        { status: 400 }
      );
    }

    const cleanUtr = String(utr).trim().toUpperCase();
    if (!/^[A-Z0-9]{12,24}$/.test(cleanUtr)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid Banking UTR format. A valid RBI NEFT/RTGS/IMPS transaction reference must be between 12 and 24 alphanumeric characters (e.g. CMS991188220011).",
        },
        { status: 400 }
      );
    }

    const payout = db.processPayout(id, cleanUtr, settlementMethod, session.email);
    if (!payout) {
      return NextResponse.json({ success: false, error: "Payout not found or already settled" }, { status: 404 });
    }

    return NextResponse.json({ success: true, payout });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
