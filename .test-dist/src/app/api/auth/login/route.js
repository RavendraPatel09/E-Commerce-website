"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const crypto_1 = __importDefault(require("crypto"));
const auth_1 = require("../../../../lib/auth");
const rate_limit_1 = require("../../../../lib/rate-limit");
const sanitize_1 = require("../../../../lib/sanitize");
const logger_1 = require("../../../../lib/logger");
async function POST(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const body = await request.json();
        const rawIdentifier = (0, sanitize_1.stripHtmlAndScripts)(body?.phoneOrEmail, 160);
        const requestedRole = body?.role;
        const otp = (0, sanitize_1.stripHtmlAndScripts)(body?.otp, 12);
        if (!rawIdentifier) {
            return server_1.NextResponse.json({ success: false, error: "Mobile number or email is required" }, { status: 400 });
        }
        const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
        const rateKey = `login:${clientIp}:${rawIdentifier.toLowerCase()}`;
        const rateCheck = rate_limit_1.authRateLimiter.consume(rateKey);
        if (!rateCheck.allowed) {
            (0, logger_1.logStructured)("warn", "auth.login.rate_limited", {
                correlationId,
                route: "/api/auth/login",
                statusCode: 429,
                meta: { identifier: rawIdentifier, lockedOut: rateCheck.lockedOut },
            });
            return server_1.NextResponse.json({
                success: false,
                code: "RATE_LIMITED",
                error: rateCheck.lockedOut
                    ? `Account temporarily locked due to repeated failed attempts. Retry in ${rateCheck.retryAfterSeconds}s.`
                    : `Too many login attempts. Retry in ${rateCheck.retryAfterSeconds}s.`,
            }, { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } });
        }
        // Strict OTP verification against server-side challenge
        const otpVerification = (0, auth_1.verifyOtpChallenge)(rawIdentifier, otp);
        if (!otpVerification.valid) {
            (0, logger_1.logStructured)("warn", "auth.login.invalid_otp", {
                correlationId,
                route: "/api/auth/login",
                statusCode: 401,
                meta: { identifier: rawIdentifier, reason: otpVerification.reason },
            });
            return server_1.NextResponse.json({ success: false, code: "INVALID_OTP", error: otpVerification.reason || "Invalid OTP" }, { status: 401 });
        }
        // Authoritative account & role lookup (NEVER trust client-supplied role escalation)
        const cleanLower = rawIdentifier.toLowerCase();
        const existingAccount = (0, auth_1.findAccountByIdentifier)(cleanLower) || auth_1.registeredUsersStore.get(cleanLower);
        if (requestedRole === "admin" || requestedRole === "seller") {
            if (!existingAccount || existingAccount.role !== requestedRole) {
                (0, logger_1.logStructured)("warn", "auth.login.role_escalation_blocked", {
                    correlationId,
                    route: "/api/auth/login",
                    statusCode: 403,
                    meta: { identifier: rawIdentifier, requestedRole },
                });
                return server_1.NextResponse.json({
                    success: false,
                    code: "FORBIDDEN_ROLE",
                    error: `Account is not authorized for ${requestedRole} access.`,
                }, { status: 403 });
            }
        }
        const isEmail = rawIdentifier.includes("@");
        const account = existingAccount || {
            id: `usr_${crypto_1.default.createHash("sha256").update(cleanLower).digest("hex").slice(0, 12)}`,
            name: isEmail ? rawIdentifier.split("@")[0] : `Customer (+91 ${rawIdentifier.slice(-4)})`,
            email: isEmail ? cleanLower : `${rawIdentifier.replace(/\D/g, "")}@customer.bharatkart.com`,
            phone: isEmail ? "+91 98765 43210" : rawIdentifier,
            role: "customer",
        };
        const token = (0, auth_1.createSessionToken)({
            userId: account.id,
            name: account.name,
            email: account.email,
            phone: account.phone,
            role: account.role,
            sellerId: account.sellerId,
        });
        const user = {
            ...account,
            createdAt: new Date().toISOString(),
        };
        (0, logger_1.logStructured)("info", "auth.login.success", {
            correlationId,
            userId: user.id,
            route: "/api/auth/login",
            statusCode: 200,
            meta: { role: user.role },
        });
        const response = server_1.NextResponse.json({
            success: true,
            user,
            token,
            message: "Authentication successful",
        });
        const isHttps = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
        response.cookies.set(auth_1.AUTH_COOKIE_NAME, token, {
            httpOnly: true,
            path: "/",
            sameSite: "lax",
            secure: isHttps,
            maxAge: 30 * 24 * 60 * 60,
        });
        return response;
    }
    catch (error) {
        (0, logger_1.logStructured)("error", "auth.login.error", { correlationId, route: "/api/auth/login", err: error });
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
