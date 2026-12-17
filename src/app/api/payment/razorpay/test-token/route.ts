import { NextRequest, NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { requireAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    // Strictly block test signature minting unless explicitly enabled in sandbox mode AND caller is authenticated
    const isTestKey = razorpay.getKeyId().startsWith("rzp_test_");
    const isSandboxAllowed =
      process.env.NODE_ENV !== "production" || process.env.ALLOW_RAZORPAY_TEST_SIGNING === "true";

    if (!isTestKey || !isSandboxAllowed) {
      return NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: "Test signature generation is disabled in production mode.",
        },
        { status: 403 }
      );
    }

    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const { orderId, paymentId } = body;

    if (!orderId || !paymentId) {
      return NextResponse.json(
        { success: false, error: "Both orderId and paymentId are required to generate test authorization" },
        { status: 400 }
      );
    }

    const signature = razorpay.generateSignature(orderId, paymentId);

    return NextResponse.json({
      success: true,
      orderId,
      paymentId,
      signature,
      algorithm: "HMAC-SHA256",
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
