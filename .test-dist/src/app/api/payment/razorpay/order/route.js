"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const razorpay_1 = require("../../../../../lib/razorpay");
async function POST(request) {
    try {
        const body = await request.json();
        const { amount, receipt, notes } = body;
        if (!amount || amount <= 0) {
            return server_1.NextResponse.json({ success: false, error: "A valid positive order amount is required" }, { status: 400 });
        }
        const order = await razorpay_1.razorpay.createOrder({
            amount: Number(amount),
            receipt: receipt || `rcpt_${Date.now()}`,
            notes: notes || {},
        });
        return server_1.NextResponse.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: razorpay_1.razorpay.getKeyId(),
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message || "Failed to create Razorpay order" }, { status: 500 });
    }
}
