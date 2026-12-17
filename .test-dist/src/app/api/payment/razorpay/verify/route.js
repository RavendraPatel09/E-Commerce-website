"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const razorpay_1 = require("../../../../../lib/razorpay");
async function POST(request) {
    try {
        const body = await request.json();
        const { orderId, paymentId, signature } = body;
        if (!orderId || !paymentId || !signature) {
            return server_1.NextResponse.json({
                success: false,
                error: "Missing required Razorpay payment verification fields (orderId, paymentId, signature)",
            }, { status: 400 });
        }
        // Strict server-side HMAC-SHA256 signature verification.
        // Never simulates successful payments without genuine cryptographic proof.
        const isValid = razorpay_1.razorpay.verifySignature({
            orderId,
            paymentId,
            signature,
        });
        if (!isValid) {
            return server_1.NextResponse.json({
                success: false,
                error: "Payment verification failed. Invalid or fraudulent Razorpay cryptographic signature.",
            }, { status: 400 });
        }
        return server_1.NextResponse.json({
            success: true,
            verified: true,
            paymentId,
            orderId,
            verifiedAt: new Date().toISOString(),
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message || "Server error verifying payment" }, { status: 500 });
    }
}
