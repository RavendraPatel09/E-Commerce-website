import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import crypto from "crypto";

const STORE_FILE = path.join(process.cwd(), ".data", "marketplace_store.json");
const storeBackup = fs.existsSync(STORE_FILE) ? fs.readFileSync(STORE_FILE, "utf8") : null;

import { db } from "../src/lib/db";
import { createSessionToken, AUTH_COOKIE_NAME } from "../src/lib/auth";
import { authRateLimiter, otpRateLimiter } from "../src/lib/rate-limit";
import { POST as loginPOST } from "../src/app/api/auth/login/route";
import { GET as ordersGET, POST as ordersPOST } from "../src/app/api/orders/route";
import { GET as adminMetricsGET } from "../src/app/api/admin/metrics/route";
import { GET as sellersGET } from "../src/app/api/sellers/route";
import { PUT as sellerByIdPUT } from "../src/app/api/sellers/[id]/route";
import { PUT as payoutsPUT } from "../src/app/api/payouts/route";
import { POST as productsPOST } from "../src/app/api/products/route";
import { POST as verifyRazorpayPOST } from "../src/app/api/payment/razorpay/verify/route";
import { POST as testTokenPOST } from "../src/app/api/payment/razorpay/test-token/route";
import { POST as webhookPOST } from "../src/app/api/payment/razorpay/webhook/route";
import { POST as couponsPOST } from "../src/app/api/coupons/route";

test.after(() => {
  if (storeBackup !== null) {
    fs.writeFileSync(STORE_FILE, storeBackup, "utf8");
  }
  authRateLimiter.reset();
  otpRateLimiter.reset();
});

function makeReq(url: string, method: string, body?: unknown, headers: Record<string, string> = {}) {
  const init: RequestInit = {
    method,
    headers: { "content-type": "application/json", ...headers },
  };
  if (body !== undefined) {
    init.body = typeof body === "string" ? body : JSON.stringify(body);
  }
  return new NextRequest(url, init as any);
}

function authHeaderFor(role: "customer" | "seller" | "admin", sellerId?: string) {
  const token = createSessionToken({
    userId: role === "admin" ? "user-admin" : role === "seller" ? `user-${sellerId}` : "user-1",
    name: role,
    email: `${role}@bharatkart.com`,
    phone: "9876543210",
    role,
    sellerId,
  });
  return { cookie: `${AUTH_COOKIE_NAME}=${token}` };
}

test("AUDIT-1: Concurrent orders on last unit of stock must NOT oversell", async () => {
  const prod = db.addProduct({
    title: "Audit Last-Unit Item",
    brand: "AuditBrand",
    category: "electronics",
    price: 1000,
    originalPrice: 1500,
    discountPercentage: 33,
    rating: 4.5,
    ratingCount: 10,
    reviewCount: 2,
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"],
    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    inStock: true,
    stockCount: 1,
    isAssured: true,
    description: "Test product",
    highlights: ["1 unit only"],
    specifications: [],
    seller: db.getAllSellers()[0],
    fastestDeliveryDays: 2,
  });

  const payload = {
    items: [{ productId: prod.id, quantity: 1 }],
    shippingAddress: {
      id: "addr-t",
      fullName: "Concurrent Buyer",
      phone: "9876543210",
      pincode: "560001",
      locality: "MG Road",
      addressLine: "123 Street",
      city: "Bengaluru",
      state: "Karnataka",
      type: "HOME",
    },
    paymentMethod: "COD",
  };

  const custHdrs = authHeaderFor("customer");
  const [r1, r2] = await Promise.all([
    ordersPOST(makeReq("http://localhost:3001/api/orders", "POST", payload, custHdrs)),
    ordersPOST(makeReq("http://localhost:3001/api/orders", "POST", payload, custHdrs)),
  ]);

  const statuses = [r1.status, r2.status];
  const successes = statuses.filter((s) => s === 201).length;
  const conflicts = statuses.filter((s) => s === 409).length;
  db.deleteProduct(prod.id);

  assert.equal(successes, 1, `Expected exactly 1 order to win last unit, got ${statuses.join(", ")}`);
  assert.equal(conflicts, 1, `Expected 1 concurrent order to get 409 Conflict, got ${statuses.join(", ")}`);
});

test("AUDIT-2: Client-tampered item price ignored and negative quantity rejected", async () => {
  const prod = db.getAllProducts()[0];
  const custHdrs = authHeaderFor("customer");

  const rNeg = await ordersPOST(
    makeReq(
      "http://localhost:3001/api/orders",
      "POST",
      {
        items: [{ productId: prod.id, quantity: -2, price: 1 }],
        shippingAddress: { fullName: "Attacker", pincode: "560001", phone: "9876543210", addressLine: "x", city: "Bengaluru", state: "Karnataka", locality: "x", type: "HOME" },
        paymentMethod: "COD",
      },
      custHdrs
    )
  );
  assert.equal(rNeg.status, 400);

  const rTamper = await ordersPOST(
    makeReq(
      "http://localhost:3001/api/orders",
      "POST",
      {
        items: [{ productId: prod.id, quantity: 1, price: 1 }],
        shippingAddress: { fullName: "Attacker", pincode: "560001", phone: "9876543210", addressLine: "x", city: "Bengaluru", state: "Karnataka", locality: "x", type: "HOME" },
        paymentMethod: "COD",
      },
      custHdrs
    )
  );
  const body = await rTamper.json();
  assert.equal(rTamper.status, 201);
  assert.equal(body.order.subtotal, prod.price, "Server must enforce authoritative catalog price, ignoring tampered ₹1");
});

test("AUDIT-3: Tampered Razorpay signature rejected and test-token blocked unauthenticated & in prod", async () => {
  const res = await verifyRazorpayPOST(
    makeReq("http://localhost:3001/api/payment/razorpay/verify", "POST", {
      orderId: "order_test123",
      paymentId: "pay_test123",
      signature: "0".repeat(64),
    })
  );
  assert.equal(res.status, 400);

  // Unauthenticated call must fail
  const unauthTokenRes = await testTokenPOST(
    makeReq("http://localhost:3001/api/payment/razorpay/test-token", "POST", {
      orderId: "order_free",
      paymentId: "pay_free",
    })
  );
  assert.notEqual(unauthTokenRes.status, 200);

  // Production mode without ALLOW_RAZORPAY_TEST_SIGNING must fail with 403 even if authenticated
  const prevEnv = process.env.NODE_ENV;
  const prevAllow = process.env.ALLOW_RAZORPAY_TEST_SIGNING;
  (process.env as any).NODE_ENV = "production";
  delete process.env.ALLOW_RAZORPAY_TEST_SIGNING;
  try {
    const prodRes = await testTokenPOST(
      makeReq(
        "http://localhost:3001/api/payment/razorpay/test-token",
        "POST",
        { orderId: "order_free", paymentId: "pay_free" },
        authHeaderFor("customer")
      )
    );
    assert.equal(prodRes.status, 403);
  } finally {
    (process.env as any).NODE_ENV = prevEnv;
    if (prevAllow !== undefined) process.env.ALLOW_RAZORPAY_TEST_SIGNING = prevAllow;
  }
});

test("AUDIT-4: Webhook replay twice is deduplicated and malformed sig returns 400", async () => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "sec_rzp_live_test_90ab38c18204";
  const badRes = await webhookPOST(
    makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", JSON.stringify({ event: "payment.captured" }), {
      "x-razorpay-signature": "short_tampered",
    })
  );
  assert.equal(badRes.status, 400);

  const eventId = `evt_audit_${Date.now()}`;
  const payloadStr = JSON.stringify({
    event: "payment.captured",
    payload: { payment: { entity: { id: "pay_replay_test_1", order_id: "OD869762645133" } } },
  });
  const sig = crypto.createHmac("sha256", webhookSecret).update(payloadStr).digest("hex");

  const w1 = await webhookPOST(
    makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", payloadStr, {
      "x-razorpay-signature": sig,
      "x-razorpay-event-id": eventId,
    })
  );
  const w1Body = await w1.json();
  const w2 = await webhookPOST(
    makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", payloadStr, {
      "x-razorpay-signature": sig,
      "x-razorpay-event-id": eventId,
    })
  );
  const w2Body = await w2.json();

  assert.equal(w1.status, 200);
  assert.equal(w1Body.deduplicated, false);
  assert.equal(w2.status, 200);
  assert.equal(w2Body.deduplicated, true);
});

test("AUDIT-5: Unauthenticated & wrong-role requests to Admin, Seller & Orders return 401/403", async () => {
  const unauthMetrics = await adminMetricsGET(makeReq("http://localhost:3001/api/admin/metrics", "GET"));
  assert.equal(unauthMetrics.status, 401);

  const custMetrics = await adminMetricsGET(
    makeReq("http://localhost:3001/api/admin/metrics", "GET", undefined, authHeaderFor("customer"))
  );
  assert.equal(custMetrics.status, 403);

  const unauthSellers = await sellersGET(makeReq("http://localhost:3001/api/sellers", "GET"));
  assert.equal(unauthSellers.status, 401);

  const unauthOrders = await ordersGET(makeReq("http://localhost:3001/api/orders", "GET"));
  assert.equal(unauthOrders.status, 401);

  const custVerifySeller = await sellerByIdPUT(
    makeReq("http://localhost:3001/api/sellers/seller-apex-gadgets", "PUT", { action: "verify" }, authHeaderFor("customer")),
    { params: { id: "seller-apex-gadgets" } }
  );
  assert.equal(custVerifySeller.status, 403);

  const sellerPayoutSettle = await payoutsPUT(
    makeReq(
      "http://localhost:3001/api/payouts",
      "PUT",
      { id: "PAYOUT-1003", utr: "CMS123456789012" },
      authHeaderFor("seller", "seller-retailnet")
    )
  );
  assert.equal(sellerPayoutSettle.status, 403);
});

test("AUDIT-6: XSS payloads in product title are sanitized cleanly", async () => {
  const xss = `<script>alert('xss')</script><img src=x onerror=alert(1)>SafePhone`;
  const pRes = await productsPOST(
    makeReq(
      "http://localhost:3001/api/products",
      "POST",
      {
        title: xss,
        brand: "XSSBrand",
        category: "electronics",
        price: 500,
      },
      authHeaderFor("seller", "seller-retailnet")
    )
  );
  assert.equal(pRes.status, 201);
  const pData = await pRes.json();
  if (pData.product?.id) db.deleteProduct(pData.product.id);
  assert.ok(!pData.product.title.includes("<script>"));
  assert.ok(!pData.product.title.includes("onerror="));
  assert.equal(pData.product.title, "SafePhone");
});

test("AUDIT-7: Brute-force login triggers 429 rate limit and blocks unverified admin elevation", async () => {
  authRateLimiter.reset();
  const resAdmin = await loginPOST(
    makeReq("http://localhost:3001/api/auth/login", "POST", {
      phoneOrEmail: "attacker@evil.com",
      role: "admin",
      otp: "000000",
    })
  );
  assert.equal(resAdmin.status, 401);

  let got429 = false;
  for (let i = 0; i < 10; i++) {
    const r = await loginPOST(
      makeReq("http://localhost:3001/api/auth/login", "POST", {
        phoneOrEmail: "bruteforce@test.com",
        otp: "999999",
      })
    );
    if (r.status === 429) {
      got429 = true;
      assert.ok(Number(r.headers.get("retry-after")) >= 1);
      break;
    }
  }
  assert.ok(got429, "Expected 429 rate limiting after rapid failed login attempts");
});

test("AUDIT-8: Coupon stacking / conflicting coupons rejected with 400", async () => {
  const cRes = await couponsPOST(
    makeReq("http://localhost:3001/api/coupons", "POST", {
      code: "WELCOME200",
      orderTotal: 1000,
      appliedCodes: ["FESTIVE10"],
    })
  );
  assert.equal(cRes.status, 400);
  const data = await cRes.json();
  assert.equal(data.code, "CONFLICTING_COUPONS");
});
