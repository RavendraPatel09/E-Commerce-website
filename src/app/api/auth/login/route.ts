import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import {
  AUTH_COOKIE_NAME,
  createSessionToken,
  findAccountByIdentifier,
  registeredUsersStore,
  verifyOtpChallenge,
  UserRole,
} from "@/lib/auth";
import { authRateLimiter } from "@/lib/rate-limit";
import { stripHtmlAndScripts } from "@/lib/sanitize";
import { createCorrelationId, logStructured } from "@/lib/logger";

export async function POST(request: NextRequest) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const body = await request.json();
    const rawIdentifier = stripHtmlAndScripts(body?.phoneOrEmail, 160);
    const requestedRole = body?.role as UserRole | undefined;
    const otp = stripHtmlAndScripts(body?.otp, 12);

    if (!rawIdentifier) {
      return NextResponse.json(
        { success: false, error: "Mobile number or email is required" },
        { status: 400 }
      );
    }

    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateKey = `login:${clientIp}:${rawIdentifier.toLowerCase()}`;
    const rateCheck = authRateLimiter.consume(rateKey);

    if (!rateCheck.allowed) {
      logStructured("warn", "auth.login.rate_limited", {
        correlationId,
        route: "/api/auth/login",
        statusCode: 429,
        meta: { identifier: rawIdentifier, lockedOut: rateCheck.lockedOut },
      });
      return NextResponse.json(
        {
          success: false,
          code: "RATE_LIMITED",
          error: rateCheck.lockedOut
            ? `Account temporarily locked due to repeated failed attempts. Retry in ${rateCheck.retryAfterSeconds}s.`
            : `Too many login attempts. Retry in ${rateCheck.retryAfterSeconds}s.`,
        },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    // Strict OTP verification against server-side challenge
    const otpVerification = verifyOtpChallenge(rawIdentifier, otp);
    if (!otpVerification.valid) {
      logStructured("warn", "auth.login.invalid_otp", {
        correlationId,
        route: "/api/auth/login",
        statusCode: 401,
        meta: { identifier: rawIdentifier, reason: otpVerification.reason },
      });
      return NextResponse.json(
        { success: false, code: "INVALID_OTP", error: otpVerification.reason || "Invalid OTP" },
        { status: 401 }
      );
    }

    // Authoritative account & role lookup (NEVER trust client-supplied role escalation)
    const cleanLower = rawIdentifier.toLowerCase();
    const existingAccount = findAccountByIdentifier(cleanLower) || registeredUsersStore.get(cleanLower);

    if (requestedRole === "admin" || requestedRole === "seller") {
      if (!existingAccount || existingAccount.role !== requestedRole) {
        logStructured("warn", "auth.login.role_escalation_blocked", {
          correlationId,
          route: "/api/auth/login",
          statusCode: 403,
          meta: { identifier: rawIdentifier, requestedRole },
        });
        return NextResponse.json(
          {
            success: false,
            code: "FORBIDDEN_ROLE",
            error: `Account is not authorized for ${requestedRole} access.`,
          },
          { status: 403 }
        );
      }
    }

    const isEmail = rawIdentifier.includes("@");
    const account = existingAccount || {
      id: `usr_${crypto.createHash("sha256").update(cleanLower).digest("hex").slice(0, 12)}`,
      name: isEmail ? rawIdentifier.split("@")[0] : `Customer (+91 ${rawIdentifier.slice(-4)})`,
      email: isEmail ? cleanLower : `${rawIdentifier.replace(/\D/g, "")}@customer.bharatkart.com`,
      phone: isEmail ? "+91 98765 43210" : rawIdentifier,
      role: "customer" as UserRole,
    };

    const token = createSessionToken({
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

    logStructured("info", "auth.login.success", {
      correlationId,
      userId: user.id,
      route: "/api/auth/login",
      statusCode: 200,
      meta: { role: user.role },
    });

    const response = NextResponse.json({
      success: true,
      user,
      token,
      message: "Authentication successful",
    });

    const isHttps = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: isHttps,
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    logStructured("error", "auth.login.error", { correlationId, route: "/api/auth/login", err: error });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
