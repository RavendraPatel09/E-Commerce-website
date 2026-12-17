import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export type UserRole = "customer" | "seller" | "admin";

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  sellerId?: string;
  iat: number;
  exp: number;
}

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  sellerId?: string;
}

export const AUTH_COOKIE_NAME = "bharatkart_auth_token";

// Known marketplace accounts with fixed authoritative roles
export const SEED_ACCOUNTS: RegisteredAccount[] = [
  {
    id: "user-1",
    name: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "9876543210",
    role: "customer",
  },
  {
    id: "user-admin",
    name: "BharatKart Administrator",
    email: "admin@bharatkart.com",
    phone: "9999988888",
    role: "admin",
  },
  {
    id: "user-seller-retailnet",
    name: "RetailNet SuperStore",
    email: "orders@retailnet.com",
    phone: "9876543211",
    role: "seller",
    sellerId: "seller-retailnet",
  },
  {
    id: "user-seller-omnitech",
    name: "OmniTech India Retail",
    email: "support@omnitech.in",
    phone: "9876543212",
    role: "seller",
    sellerId: "seller-omnitech",
  },
  {
    id: "user-seller-truecom",
    name: "TrueCom Lifestyle & Fashion",
    email: "contact@truecomlifestyle.com",
    phone: "9876543213",
    role: "seller",
    sellerId: "seller-truecom",
  },
  {
    id: "user-seller-livingspaces",
    name: "LivingSpaces Atelier",
    email: "sales@livingspacesatelier.in",
    phone: "9876543214",
    role: "seller",
    sellerId: "seller-livingspaces",
  },
];

function getSigningSecret(): string {
  return process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "bharatkart_hmac_signing_key_dev_only";
}

function base64UrlEncode(str: string): string {
  return Buffer.from(str, "utf8").toString("base64url");
}

function base64UrlDecode(str: string): string {
  return Buffer.from(str, "base64url").toString("utf8");
}

export function createSessionToken(
  user: Omit<SessionPayload, "iat" | "exp">,
  ttlSeconds: number = 30 * 24 * 60 * 60
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    ...user,
    iat: now,
    exp: now + ttlSeconds,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(encodedPayload)
      .digest("base64url");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as SessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: NextRequest): SessionPayload | null {
  const cookieToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (cookieToken) {
    const verified = verifySessionToken(cookieToken);
    if (verified) return verified;
  }
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    return verifySessionToken(bearer);
  }
  return null;
}

export function requireAuth(
  request: NextRequest,
  allowedRoles?: UserRole[]
): { session: SessionPayload; errorResponse?: undefined } | { session?: undefined; errorResponse: NextResponse } {
  const session = getSessionFromRequest(request);
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { success: false, code: "UNAUTHORIZED", error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          code: "FORBIDDEN",
          error: `Access denied. Required role: ${allowedRoles.join(" or ")}.`,
        },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function findAccountByIdentifier(identifier: string): RegisteredAccount | undefined {
  const clean = identifier.trim().toLowerCase();
  const normalizedPhone = clean.replace(/^\+91/, "").replace(/\D/g, "");
  return SEED_ACCOUNTS.find(
    (acc) =>
      acc.email.toLowerCase() === clean ||
      (normalizedPhone.length >= 10 && acc.phone.replace(/\D/g, "").endsWith(normalizedPhone.slice(-10)))
  );
}

// ==========================================
// SERVER-SIDE OTP CHALLENGE STORE
// ==========================================
interface OtpChallenge {
  identifier: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

declare global {
  var __otpStore: Map<string, OtpChallenge> | undefined;
  var __registeredUsers: Map<string, RegisteredAccount> | undefined;
}

const otpStore = global.__otpStore || (global.__otpStore = new Map<string, OtpChallenge>());
export const registeredUsersStore =
  global.__registeredUsers || (global.__registeredUsers = new Map<string, RegisteredAccount>());

function hashOtp(identifier: string, otp: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(`${identifier.toLowerCase()}:${otp}`).digest("hex");
}

export function issueOtpChallenge(identifier: string): { otp: string; expiresInSeconds: number } {
  const cleanId = identifier.trim().toLowerCase();
  const otp = String(crypto.randomInt(100000, 999999));
  const ttlSeconds = 300;
  otpStore.set(cleanId, {
    identifier: cleanId,
    otpHash: hashOtp(cleanId, otp),
    expiresAt: Date.now() + ttlSeconds * 1000,
    attempts: 0,
  });
  return { otp, expiresInSeconds: ttlSeconds };
}

export function verifyOtpChallenge(
  identifier: string,
  otp: string
): { valid: boolean; reason?: string } {
  const cleanId = identifier.trim().toLowerCase();
  const cleanOtp = String(otp || "").trim();
  const record = otpStore.get(cleanId);

  if (!record) {
    return { valid: false, reason: "No active OTP challenge found. Please request an OTP first." };
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(cleanId);
    return { valid: false, reason: "OTP has expired. Please request a new OTP." };
  }
  if (record.attempts >= 5) {
    otpStore.delete(cleanId);
    return { valid: false, reason: "Too many incorrect OTP attempts. Request a new OTP." };
  }

  const submittedHash = hashOtp(cleanId, cleanOtp);
  const a = Buffer.from(record.otpHash, "utf8");
  const b = Buffer.from(submittedHash, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    record.attempts += 1;
    return { valid: false, reason: "Invalid OTP code." };
  }

  otpStore.delete(cleanId);
  return { valid: true };
}
