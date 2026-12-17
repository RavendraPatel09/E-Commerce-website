import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";

const STORE_FILE = path.join(process.cwd(), ".data", "marketplace_store.json");
const storeBackup = fs.existsSync(STORE_FILE) ? fs.readFileSync(STORE_FILE, "utf8") : null;

import { db } from "../src/lib/db";
import { createSessionToken, AUTH_COOKIE_NAME } from "../src/lib/auth";
import { calculateGstSplit } from "../src/lib/gst";
import { calculateMultiSellerShipping } from "../src/lib/shipping";
import { TokenBucketRateLimiter } from "../src/lib/rate-limit";
import { getDispatchedNotifications } from "../src/lib/notifications";
import { readRecentLogs } from "../src/lib/logger";
import { POST as ordersPOST } from "../src/app/api/orders/route";
import { POST as cancelOrderPOST } from "../src/app/api/orders/[id]/cancel/route";
import { PUT as sellerOrdersPUT } from "../src/app/api/sellers/[id]/orders/route";
import { GET as healthGET } from "../src/app/api/health/route";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";

test.after(() => {
  if (storeBackup !== null) {
    fs.writeFileSync(STORE_FILE, storeBackup, "utf8");
  }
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

function authHeader(role: "customer" | "seller" | "admin", sellerId?: string) {
  const token = createSessionToken({
    userId: role === "admin" ? "user-admin" : role === "seller" ? `user-${sellerId}` : "user-1",
    name: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "9876543210",
    role,
    sellerId,
  });
  return { cookie: `${AUTH_COOKIE_NAME}=${token}` };
}

test("PHASE2-1: Optimistic locking & variant stock prevent oversell on concurrent orders", async () => {
  const prod = db.addProduct({
    title: "Variant Lock Phone",
    brand: "TestBrand",
    category: "mobiles",
    price: 20000,
    originalPrice: 25000,
    discountPercentage: 20,
    rating: 4.5,
    ratingCount: 5,
    reviewCount: 1,
    images: ["https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"],
    thumbnail: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400",
    inStock: true,
    stockCount: 10,
    isAssured: true,
    description: "Lock test",
    highlights: ["Test"],
    specifications: [],
    variants: [{ id: "v-last-1", name: "Black 128GB", sku: "VLP-1", price: 20000, originalPrice: 25000, stock: 1 }],
    seller: db.getAllSellers()[0],
    fastestDeliveryDays: 1,
  });

  // 1a. Concurrent variant order: variant stock=1 even though stockCount=10 -> only 1 succeeds
  const payload = {
    items: [{ productId: prod.id, variantId: "v-last-1", quantity: 1 }],
    shippingAddress: { fullName: "Test", phone: "9876543210", pincode: "560001", locality: "Indiranagar", addressLine: "1", city: "Bengaluru", state: "Karnataka", type: "HOME" },
    paymentMethod: "COD",
  };
  const [a, b] = await Promise.all([
    ordersPOST(makeReq("http://localhost:3001/api/orders", "POST", payload, authHeader("customer"))),
    ordersPOST(makeReq("http://localhost:3001/api/orders", "POST", payload, authHeader("customer"))),
  ]);
  const statuses = [a.status, b.status].sort();
  assert.deepEqual(statuses, [201, 409]);

  // 1b. Optimistic version conflict guard
  const staleRes = await ordersPOST(
    makeReq(
      "http://localhost:3001/api/orders",
      "POST",
      {
        ...payload,
        items: [{ productId: prod.id, quantity: 1 }],
        expectedVersions: { [prod.id]: 1 }, // stale version (already incremented to 2)
      },
      authHeader("customer")
    )
  );
  assert.equal(staleRes.status, 409);

  db.deleteProduct(prod.id);
});

test("PHASE2-2: Token bucket rate limiter enforces burst, refill & temporary lockout", () => {
  const limiter = new TokenBucketRateLimiter({
    capacity: 2,
    refillPerSecond: 0.1,
    lockoutMs: 30_000,
    maxViolationsBeforeLockout: 2,
  });
  const t0 = 1_000_000;
  assert.equal(limiter.consume("ip:1", 1, t0).allowed, true);
  assert.equal(limiter.consume("ip:1", 1, t0 + 100).allowed, true);
  // 3rd attempt exceeds capacity -> violation 1
  const r3 = limiter.consume("ip:1", 1, t0 + 200);
  assert.equal(r3.allowed, false);
  assert.equal(r3.lockedOut, false);
  // 4th attempt -> violation 2 -> lockout triggered
  const r4 = limiter.consume("ip:1", 1, t0 + 300);
  assert.equal(r4.allowed, false);
  assert.equal(r4.lockedOut, true);
  assert.equal(r4.retryAfterSeconds, 30);
});

test("PHASE2-3 & 6: Order -> Fulfillment -> Cancellation triggers structured logs with correlationId and Email/SMS notifications", async () => {
  const prod = db.getProductById("prod-sony-wh1000xm5")!;
  const initialStock = prod.stockCount;
  const corrId = `corr_e2e_${Date.now()}`;

  // Place order
  const orderRes = await ordersPOST(
    makeReq(
      "http://localhost:3001/api/orders",
      "POST",
      {
        items: [{ productId: prod.id, quantity: 1 }],
        shippingAddress: { fullName: "Rahul", phone: "9876543210", pincode: "560001", locality: "Indiranagar", addressLine: "402", city: "Bengaluru", state: "Karnataka", type: "HOME" },
        paymentMethod: "UPI",
      },
      { ...authHeader("customer"), "x-correlation-id": corrId }
    )
  );
  assert.equal(orderRes.status, 201);
  const { order } = await orderRes.json();
  assert.equal(order.correlationId, corrId);
  assert.equal(prod.stockCount, initialStock - 1);

  // Verify ORDER_PLACED notifications
  let notifs = getDispatchedNotifications(order.id);
  assert.ok(notifs.some((n) => n.eventType === "ORDER_PLACED" && n.channel === "EMAIL" && n.correlationId === corrId));
  assert.ok(notifs.some((n) => n.eventType === "ORDER_PLACED" && n.channel === "SMS" && n.correlationId === corrId));

  // Cancel pre-dispatch -> restores stock & creates refund-to-source timeline
  const cancelRes = await cancelOrderPOST(
    makeReq(`http://localhost:3001/api/orders/${order.id}/cancel`, "POST", { reason: "Changed mind" }, authHeader("customer")),
    { params: { id: order.id } }
  );
  assert.equal(cancelRes.status, 200);
  const cancelData = await cancelRes.json();
  assert.equal(cancelData.order.currentStatus, "Cancelled");
  assert.equal(prod.stockCount, initialStock, "Stock must be restored after pre-dispatch cancellation");
  assert.ok(cancelData.refund && cancelData.refund.timeline.length === 4, "Prepaid cancellation must generate 4-step refund-to-source timeline");

  // Re-cancelling or cancelling post-dispatch fails cleanly (400)
  const cancelAgain = await cancelOrderPOST(
    makeReq(`http://localhost:3001/api/orders/${order.id}/cancel`, "POST", { reason: "Retry" }, authHeader("customer")),
    { params: { id: order.id } }
  );
  assert.equal(cancelAgain.status, 400);

  // Seller ship -> delivered notifications on active order
  const shipRes = await sellerOrdersPUT(
    makeReq(
      `http://localhost:3001/api/sellers/seller-omnitech/orders`,
      "PUT",
      { orderId: "OD82910481928", productId: "prod-sony-wh1000xm5", status: "DELIVERED", trackingNumber: "BD123", courierPartner: "BlueDart" },
      { ...authHeader("seller", "seller-omnitech"), "x-correlation-id": corrId }
    ),
    { params: { id: "seller-omnitech" } }
  );
  assert.equal(shipRes.status, 200);
  const deliveredNotifs = getDispatchedNotifications("OD82910481928");
  assert.ok(deliveredNotifs.some((n) => n.eventType === "ORDER_DELIVERED" && n.channel === "EMAIL"));

  // Post-dispatch cancellation guard
  const postDispatchCancel = await cancelOrderPOST(
    makeReq("http://localhost:3001/api/orders/OD82910481928/cancel", "POST", { reason: "Too late" }, authHeader("customer")),
    { params: { id: "OD82910481928" } }
  );
  assert.equal(postDispatchCancel.status, 400);

  // Structured logs check
  const logs = readRecentLogs(30);
  assert.ok(logs.some((l) => l.correlationId === corrId && l.event === "order.created"));
});

test("PHASE2-5: Multi-seller cart splits shipping cost & ETA per seller independently", () => {
  const plan = calculateMultiSellerShipping(
    [
      { productId: "p1", title: "Low Value Cable", price: 299, quantity: 1, sellerId: "seller-retailnet", sellerName: "RetailNet", sellerState: "Karnataka", fastestDeliveryDays: 1 },
      { productId: "p2", title: "Premium Jacket", price: 1999, quantity: 1, sellerId: "seller-truecom", sellerName: "TrueCom", sellerState: "Delhi", fastestDeliveryDays: 2 },
    ],
    "Karnataka"
  );

  assert.equal(plan.sellerCount, 2);
  const s1 = plan.shipments.find((s) => s.sellerId === "seller-retailnet")!;
  const s2 = plan.shipments.find((s) => s.sellerId === "seller-truecom")!;
  assert.equal(s1.shippingFee, 49, "Seller 1 subtotal ₹299 < ₹499 threshold must incur ₹49 shipping");
  assert.equal(s1.deliveryDays, 1, "Intra-state seller keeps base 1-day ETA");
  assert.equal(s2.shippingFee, 0, "Seller 2 subtotal ₹1999 >= ₹499 qualifies for FREE shipping");
  assert.equal(s2.deliveryDays, 3, "Inter-state Delhi -> Karnataka adds 1 transit day (2+1=3)");
  assert.equal(plan.totalShippingFee, 49);
});

test("PHASE2-7: GST split logic (CGST+SGST vs IGST) verified across 4 state combinations", () => {
  // 1. Intra-state: Karnataka -> Karnataka (18% GST -> 9% CGST + 9% SGST)
  const kaToKa = calculateGstSplit({ amountInclusiveOfTax: 11800, buyerState: "Karnataka", sellerState: "Karnataka", category: "electronics" });
  assert.equal(kaToKa.taxType, "CGST_SGST");
  assert.equal(kaToKa.taxableValue, 10000);
  assert.equal(kaToKa.cgstAmount, 900);
  assert.equal(kaToKa.sgstAmount, 900);
  assert.equal(kaToKa.igstAmount, 0);

  // 2. Inter-state: Karnataka -> Maharashtra (18% IGST)
  const kaToMh = calculateGstSplit({ amountInclusiveOfTax: 11800, buyerState: "Maharashtra", sellerState: "Karnataka", category: "mobiles" });
  assert.equal(kaToMh.taxType, "IGST");
  assert.equal(kaToMh.taxableValue, 10000);
  assert.equal(kaToMh.igstAmount, 1800);
  assert.equal(kaToMh.cgstAmount, 0);
  assert.equal(kaToMh.sgstAmount, 0);

  // 3. Intra-state: Maharashtra -> Maharashtra (12% fashion > ₹1000 -> 6% CGST + 6% SGST)
  const mhToMh = calculateGstSplit({ amountInclusiveOfTax: 2240, buyerState: "Maharashtra", sellerState: "Maharashtra", category: "fashion" });
  assert.equal(mhToMh.taxType, "CGST_SGST");
  assert.equal(mhToMh.gstRatePercent, 12);
  assert.equal(mhToMh.taxableValue, 2000);
  assert.equal(mhToMh.cgstAmount, 120);
  assert.equal(mhToMh.sgstAmount, 120);

  // 4. State alias normalization: "New Delhi" -> "Delhi" intra-state (5% grocery -> 2.5% + 2.5%)
  const delhiAlias = calculateGstSplit({ amountInclusiveOfTax: 1050, buyerState: "New Delhi", sellerState: "Delhi", category: "grocery" });
  assert.equal(delhiAlias.taxType, "CGST_SGST");
  assert.equal(delhiAlias.gstRatePercent, 5);
  assert.equal(delhiAlias.cgstAmount, 25);
  assert.equal(delhiAlias.sgstAmount, 25);
});

test("PHASE2-9 & 12: Health-check endpoint, dynamic sitemap.xml, and robots.txt", async () => {
  const healthRes = await healthGET();
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.status, "ok");
  assert.equal(healthJson.checks.database.status, "up");
  assert.equal(healthJson.checks.paymentGateway.status, "up");

  const mapEntries = sitemap();
  assert.ok(mapEntries.some((e) => e.url.endsWith("/terms")));
  assert.ok(mapEntries.some((e) => e.url.endsWith("/privacy-policy")));
  assert.ok(mapEntries.some((e) => e.url.endsWith("/return-policy")));
  assert.ok(mapEntries.some((e) => e.url.includes("/product/prod-apple-iphone-15-pro")));
  assert.ok(mapEntries.some((e) => e.url.includes("/category/electronics")));

  const robotsCfg = robots();
  assert.ok(String(robotsCfg.sitemap).endsWith("/sitemap.xml"));
});
