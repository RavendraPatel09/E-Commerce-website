"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../../lib/db");
const auth_1 = require("../../../../lib/auth");
const sanitize_1 = require("../../../../lib/sanitize");
async function GET(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        if (session.role === "seller" && session.sellerId !== params.id) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Cannot view another seller's KYC profile" }, { status: 403 });
        }
        const seller = db_1.db.getSellerById(params.id);
        if (!seller) {
            return server_1.NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true, seller });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { action, status, rejectionReason, ...updates } = body;
        if (action === "verify" || action === "reject" || status) {
            if (session.role !== "admin") {
                return server_1.NextResponse.json({ success: false, error: "Forbidden: Only admins can verify or reject sellers" }, { status: 403 });
            }
            const targetStatus = action === "verify" ? "VERIFIED" : action === "reject" ? "REJECTED" : status;
            const updated = db_1.db.verifySeller(params.id, targetStatus, (0, sanitize_1.stripHtmlAndScripts)(rejectionReason, 300));
            if (!updated) {
                return server_1.NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
            }
            return server_1.NextResponse.json({ success: true, seller: updated });
        }
        if (session.role === "seller" && session.sellerId !== params.id) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Cannot edit another seller" }, { status: 403 });
        }
        const updated = db_1.db.updateSeller(params.id, updates);
        if (!updated) {
            return server_1.NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true, seller: updated });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
