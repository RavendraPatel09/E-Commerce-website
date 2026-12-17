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
        const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
        const rateCheck = rate_limit_1.authRateLimiter.consume(`register:${clientIp}`);
        if (!rateCheck.allowed) {
            return server_1.NextResponse.json({ success: false, code: "RATE_LIMITED", error: "Too many registration attempts. Try again later." }, { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } });
        }
        const body = await request.json();
        const name = (0, sanitize_1.stripHtmlAndScripts)(body?.name, 100);
        const email = (0, sanitize_1.stripHtmlAndScripts)(body?.email, 160).toLowerCase();
        const phone = (0, sanitize_1.stripHtmlAndScripts)(body?.phone, 20);
        if (!name || !email || !email.includes("@")) {
            return server_1.NextResponse.json({ success: false, error: "Valid full name and email are required to register" }, { status: 400 });
        }
        if ((0, auth_1.findAccountByIdentifier)(email)) {
            return server_1.NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
        }
        const id = `usr_${crypto_1.default.randomBytes(6).toString("hex")}`;
        // Public registration always assigns "customer" role (admin/seller require onboarding/verification)
        const account = {
            id,
            name,
            email,
            phone: phone || "+91 98765 43210",
            role: "customer",
        };
        auth_1.registeredUsersStore.set(email, account);
        const token = (0, auth_1.createSessionToken)({
            userId: account.id,
            name: account.name,
            email: account.email,
            phone: account.phone,
            role: account.role,
        });
        const user = {
            ...account,
            createdAt: new Date().toISOString(),
        };
        (0, logger_1.logStructured)("info", "auth.register.success", { correlationId, userId: user.id, route: "/api/auth/register" });
        const response = server_1.NextResponse.json({
            success: true,
            user,
            token,
            message: "Customer account created successfully",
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
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
