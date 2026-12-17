"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const server_1 = require("next/server");
const db_1 = require("../../../../../lib/db");
const auth_1 = require("../../../../../lib/auth");
async function GET(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        if (session.role === "seller" && session.sellerId !== params.id) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Cannot view another seller's financials" }, { status: 403 });
        }
        const seller = db_1.db.getSellerById(params.id);
        if (!seller) {
            return server_1.NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
        }
        const financials = db_1.db.getSellerFinancials(params.id);
        const payouts = db_1.db.getPayouts(params.id);
        return server_1.NextResponse.json({
            success: true,
            seller,
            financials,
            payouts,
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
