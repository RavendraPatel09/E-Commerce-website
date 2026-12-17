"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const auth_1 = require("../../../lib/auth");
const sanitize_1 = require("../../../lib/sanitize");
async function GET(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        let sellers = db_1.db.getAllSellers();
        if (status) {
            sellers = sellers.filter((s) => s.status === status);
        }
        return server_1.NextResponse.json({ success: true, sellers });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function POST(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const name = (0, sanitize_1.stripHtmlAndScripts)(body?.name, 120);
        const email = (0, sanitize_1.stripHtmlAndScripts)(body?.email, 160);
        const phone = (0, sanitize_1.stripHtmlAndScripts)(body?.phone, 20);
        if (!name || !email || !phone) {
            return server_1.NextResponse.json({ success: false, error: "Business name, email, and phone number are required" }, { status: 400 });
        }
        const seller = db_1.db.createSeller({
            userId: session.userId,
            name,
            email,
            phone,
            gstin: (0, sanitize_1.stripHtmlAndScripts)(body.gstin, 18) || "29AAAAA0000A1Z5",
            pan: (0, sanitize_1.stripHtmlAndScripts)(body.pan, 12) || "AAAAA0000A",
            bankDetails: body.bankDetails || {
                accountNumber: "987654321012",
                ifsc: "HDFC0001234",
                bankName: "HDFC Bank",
                accountHolder: name,
            },
            pickupAddress: body.pickupAddress || {
                addressLine: "Shop 12, Commercial Hub",
                city: (0, sanitize_1.stripHtmlAndScripts)(body.city, 60) || "Bengaluru",
                state: (0, sanitize_1.stripHtmlAndScripts)(body.state, 60) || "Karnataka",
                pincode: (0, sanitize_1.stripHtmlAndScripts)(body.pincode, 10) || "560001",
            },
            category: (0, sanitize_1.stripHtmlAndScripts)(body.category, 40) || "electronics",
            commissionRate: 0.1,
            city: (0, sanitize_1.stripHtmlAndScripts)(body.city, 60) || "Bengaluru",
            state: (0, sanitize_1.stripHtmlAndScripts)(body.state, 60) || "Karnataka",
        });
        return server_1.NextResponse.json({ success: true, seller }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
