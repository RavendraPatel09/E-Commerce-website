"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const auth_1 = require("../../../lib/auth");
async function GET(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const { searchParams } = new URL(request.url);
        const requestedSellerId = searchParams.get("sellerId") || undefined;
        const targetSellerId = session.role === "seller" ? session.sellerId : requestedSellerId;
        const payouts = db_1.db.getPayouts(targetSellerId);
        return server_1.NextResponse.json({ success: true, payouts });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function POST(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { sellerId, amount } = body;
        const effectiveSellerId = session.role === "seller" ? session.sellerId : sellerId;
        if (!effectiveSellerId || !amount || Number(amount) <= 0) {
            return server_1.NextResponse.json({ success: false, error: "sellerId and a positive amount are required" }, { status: 400 });
        }
        const financials = db_1.db.getSellerFinancials(effectiveSellerId);
        if (Number(amount) > financials.availableBalance) {
            return server_1.NextResponse.json({
                success: false,
                error: `Requested amount exceeds available balance (₹${financials.availableBalance.toLocaleString()})`,
            }, { status: 400 });
        }
        const payout = db_1.db.requestPayout(effectiveSellerId, Number(amount));
        return server_1.NextResponse.json({ success: true, payout }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { id, utr, settlementMethod = "NEFT" } = body;
        if (!id || !utr) {
            return server_1.NextResponse.json({ success: false, error: "Payout id and Banking UTR reference are required" }, { status: 400 });
        }
        const cleanUtr = String(utr).trim().toUpperCase();
        if (!/^[A-Z0-9]{12,24}$/.test(cleanUtr)) {
            return server_1.NextResponse.json({
                success: false,
                error: "Invalid Banking UTR format. A valid RBI NEFT/RTGS/IMPS transaction reference must be between 12 and 24 alphanumeric characters (e.g. CMS991188220011).",
            }, { status: 400 });
        }
        const payout = db_1.db.processPayout(id, cleanUtr, settlementMethod, session.email);
        if (!payout) {
            return server_1.NextResponse.json({ success: false, error: "Payout not found or already settled" }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true, payout });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
