import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { AUTH_COOKIE_NAME, createSessionToken, registeredUsersStore, findAccountByIdentifier } from "@/lib/auth";
import { authRateLimiter } from "@/lib/rate-limit";
import { stripHtmlAndScripts } from "@/lib/sanitize";
import { createCorrelationId, logStructured } from "@/lib/logger";

export async function POST(request: NextRequest) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const rateCheck = authRateLimiter.consume(`register:${clientIp}`);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { success: false, code: "RATE_LIMITED", error: "Too many registration attempts. Try again later." },
        { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const name = stripHtmlAndScripts(body?.name, 100);
    const email = stripHtmlAndScripts(body?.email, 160).toLowerCase();
    const phone = stripHtmlAndScripts(body?.phone, 20);

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid full name and email are required to register" },
        { status: 400 }
      );
    }

    if (findAccountByIdentifier(email)) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const id = `usr_${crypto.randomBytes(6).toString("hex")}`;
    // Public registration always assigns "customer" role (admin/seller require onboarding/verification)
    const account = {
      id,
      name,
      email,
      phone: phone || "+91 98765 43210",
      role: "customer" as const,
    };
    registeredUsersStore.set(email, account);

    const token = createSessionToken({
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

    logStructured("info", "auth.register.success", { correlationId, userId: user.id, route: "/api/auth/register" });

    const response = NextResponse.json({
      success: true,
      user,
      token,
      message: "Customer account created successfully",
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
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
