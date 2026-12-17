"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const razorpay_1 = require("../../../../../lib/razorpay");
const auth_1 = require("../../../../../lib/auth");
async function POST(request) {
    try {
        // Strictly block test signature minting unless explicitly enabled in sandbox mode AND caller is authenticated
        const isTestKey = razorpay_1.razorpay.getKeyId().startsWith("rzp_test_");
        const isSandboxAllowed = process.env.NODE_ENV !== "production" || process.env.ALLOW_RAZORPAY_TEST_SIGNING === "true";
        if (!isTestKey || !isSandboxAllowed) {
            return server_1.NextResponse.json({
                success: false,
                code: "FORBIDDEN",
                error: "Test signature generation is disabled in production mode.",
            }, { status: 403 });
        }
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const body = await request.json();
        const { orderId, paymentId } = body;
        if (!orderId || !paymentId) {
            return server_1.NextResponse.json({ success: false, error: "Both orderId and paymentId are required to generate test authorization" }, { status: 400 });
        }
        const signature = razorpay_1.razorpay.generateSignature(orderId, paymentId);
        return server_1.NextResponse.json({
            success: true,
            orderId,
            paymentId,
            signature,
            algorithm: "HMAC-SHA256",
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
