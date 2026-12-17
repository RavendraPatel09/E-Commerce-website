"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
async function POST(request) {
    try {
        const body = await request.json();
        const { code, orderTotal, appliedCodes } = body;
        if (!code) {
            return server_1.NextResponse.json({ success: false, error: "Coupon code is required" }, { status: 400 });
        }
        // Enforce single non-stackable coupon rule
        const existing = Array.isArray(appliedCodes)
            ? appliedCodes.map((c) => String(c).toUpperCase().trim()).filter(Boolean)
            : [];
        const targetCode = String(code).toUpperCase().trim();
        if (existing.length > 0 && existing.some((c) => c !== targetCode)) {
            return server_1.NextResponse.json({
                success: false,
                code: "CONFLICTING_COUPONS",
                error: `Cannot stack coupons (${existing.join(", ")} + ${targetCode}). Remove the active coupon first.`,
            }, { status: 400 });
        }
        const coupon = db_1.db.getCoupon(targetCode);
        if (!coupon) {
            return server_1.NextResponse.json({ success: false, error: "Invalid coupon code. Try WELCOME200, FESTIVE10 or FLIPDEAL" }, { status: 400 });
        }
        if (new Date(coupon.expiresAt).getTime() < Date.now()) {
            return server_1.NextResponse.json({ success: false, error: `Coupon ${coupon.code} has expired.` }, { status: 400 });
        }
        const currentTotal = Number(orderTotal) || 0;
        if (currentTotal < coupon.minOrderValue) {
            return server_1.NextResponse.json({
                success: false,
                error: `Minimum order value for ${coupon.code} is ₹${coupon.minOrderValue.toLocaleString("en-IN")}`,
            }, { status: 400 });
        }
        let discount = 0;
        if (coupon.discountType === "FIXED") {
            discount = coupon.discountValue;
        }
        else {
            discount = Math.round((currentTotal * coupon.discountValue) / 100);
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        }
        return server_1.NextResponse.json({
            success: true,
            code: coupon.code,
            discount,
            description: coupon.description,
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
