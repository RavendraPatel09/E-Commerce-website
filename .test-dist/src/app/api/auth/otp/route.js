"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const auth_1 = require("../../../../lib/auth");
const rate_limit_1 = require("../../../../lib/rate-limit");
const sanitize_1 = require("../../../../lib/sanitize");
const logger_1 = require("../../../../lib/logger");
async function POST(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const body = await request.json();
        const identifier = (0, sanitize_1.stripHtmlAndScripts)(body?.phoneOrEmail, 160);
        if (!identifier) {
            return server_1.NextResponse.json({ success: false, error: "Mobile number or email is required" }, { status: 400 });
        }
        const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
        const limit = rate_limit_1.otpRateLimiter.consume(`otp:${clientIp}:${identifier.toLowerCase()}`);
        if (!limit.allowed) {
            (0, logger_1.logStructured)("warn", "auth.otp.rate_limited", {
                correlationId,
                route: "/api/auth/otp",
                meta: { identifier, retryAfterSeconds: limit.retryAfterSeconds },
            });
            return server_1.NextResponse.json({
                success: false,
                code: "RATE_LIMITED",
                error: `Too many OTP requests. Please try again in ${limit.retryAfterSeconds} seconds.`,
            }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
        }
        const { otp, expiresInSeconds } = (0, auth_1.issueOtpChallenge)(identifier);
        (0, logger_1.logStructured)("info", "auth.otp.issued", {
            correlationId,
            route: "/api/auth/otp",
            meta: { identifier, expiresInSeconds },
        });
        const allowDemoOtp = process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_OTP === "true";
        return server_1.NextResponse.json({
            success: true,
            expiresInSeconds,
            message: "OTP dispatched successfully.",
            ...(allowDemoOtp ? { devOtp: otp } : {}),
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
