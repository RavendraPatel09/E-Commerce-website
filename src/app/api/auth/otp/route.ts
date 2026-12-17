import { NextRequest, NextResponse } from "next/server";
import { issueOtpChallenge } from "@/lib/auth";
import { otpRateLimiter } from "@/lib/rate-limit";
import { stripHtmlAndScripts } from "@/lib/sanitize";
import { createCorrelationId, logStructured } from "@/lib/logger";

export async function POST(request: NextRequest) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const body = await request.json();
    const identifier = stripHtmlAndScripts(body?.phoneOrEmail, 160);
    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Mobile number or email is required" },
        { status: 400 }
      );
    }

    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const limit = otpRateLimiter.consume(`otp:${clientIp}:${identifier.toLowerCase()}`);
    if (!limit.allowed) {
      logStructured("warn", "auth.otp.rate_limited", {
        correlationId,
        route: "/api/auth/otp",
        meta: { identifier, retryAfterSeconds: limit.retryAfterSeconds },
      });
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: `Too many OTP requests. Please try again in ${limit.retryAfterSeconds} seconds.`,
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    const { otp, expiresInSeconds } = issueOtpChallenge(identifier);
    logStructured("info", "auth.otp.issued", {
      correlationId,
      route: "/api/auth/otp",
      meta: { identifier, expiresInSeconds },
    });

    const allowDemoOtp = process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_OTP === "true";
    return NextResponse.json({
      success: true,
      expiresInSeconds,
      message: "OTP dispatched successfully.",
      ...(allowDemoOtp ? { devOtp: otp } : {}),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
