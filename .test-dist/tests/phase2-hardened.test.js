"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = __importDefault(require("node:test"));
const strict_1 = __importDefault(require("node:assert/strict"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const server_1 = require("next/server");
const STORE_FILE = path_1.default.join(process.cwd(), ".data", "marketplace_store.json");
const storeBackup = fs_1.default.existsSync(STORE_FILE) ? fs_1.default.readFileSync(STORE_FILE, "utf8") : null;
const db_1 = require("../src/lib/db");
const auth_1 = require("../src/lib/auth");
const gst_1 = require("../src/lib/gst");
const shipping_1 = require("../src/lib/shipping");
const rate_limit_1 = require("../src/lib/rate-limit");
const notifications_1 = require("../src/lib/notifications");
const logger_1 = require("../src/lib/logger");
const route_1 = require("../src/app/api/orders/route");
const route_2 = require("../src/app/api/orders/[id]/cancel/route");
const route_3 = require("../src/app/api/sellers/[id]/orders/route");
const route_4 = require("../src/app/api/health/route");
const sitemap_1 = __importDefault(require("../src/app/sitemap"));
const robots_1 = __importDefault(require("../src/app/robots"));
node_test_1.default.after(() => {
    if (storeBackup !== null) {
        fs_1.default.writeFileSync(STORE_FILE, storeBackup, "utf8");
    }
});
function makeReq(url, method, body, headers = {}) {
    const init = {
        method,
        headers: { "content-type": "application/json", ...headers },
    };
    if (body !== undefined) {
        init.body = typeof body === "string" ? body : JSON.stringify(body);
    }
    return new server_1.NextRequest(url, init);
}
function authHeader(role, sellerId) {
    const token = (0, auth_1.createSessionToken)({
        userId: role === "admin" ? "user-admin" : role === "seller" ? `user-${sellerId}` : "user-1",
        name: "Rahul Sharma",
        email: "rahul.sharma@example.com",
        phone: "9876543210",
        role,
        sellerId,
    });
    return { cookie: `${auth_1.AUTH_COOKIE_NAME}=${token}` };
}
(0, node_test_1.default)("PHASE2-1: Optimistic locking & variant stock prevent oversell on concurrent orders", async () => {
    const prod = db_1.db.addProduct({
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
        seller: db_1.db.getAllSellers()[0],
        fastestDeliveryDays: 1,
    });
    // 1a. Concurrent variant order: variant stock=1 even though stockCount=10 -> only 1 succeeds
    const payload = {
        items: [{ productId: prod.id, variantId: "v-last-1", quantity: 1 }],
        shippingAddress: { fullName: "Test", phone: "9876543210", pincode: "560001", locality: "Indiranagar", addressLine: "1", city: "Bengaluru", state: "Karnataka", type: "HOME" },
        paymentMethod: "COD",
    };
    const [a, b] = await Promise.all([
        (0, route_1.POST)(makeReq("http://localhost:3001/api/orders", "POST", payload, authHeader("customer"))),
        (0, route_1.POST)(makeReq("http://localhost:3001/api/orders", "POST", payload, authHeader("customer"))),
    ]);
    const statuses = [a.status, b.status].sort();
    strict_1.default.deepEqual(statuses, [201, 409]);
    // 1b. Optimistic version conflict guard
    const staleRes = await (0, route_1.POST)(makeReq("http://localhost:3001/api/orders", "POST", {
        ...payload,
        items: [{ productId: prod.id, quantity: 1 }],
        expectedVersions: { [prod.id]: 1 }, // stale version (already incremented to 2)
    }, authHeader("customer")));
    strict_1.default.equal(staleRes.status, 409);
    db_1.db.deleteProduct(prod.id);
});
(0, node_test_1.default)("PHASE2-2: Token bucket rate limiter enforces burst, refill & temporary lockout", () => {
    const limiter = new rate_limit_1.TokenBucketRateLimiter({
        capacity: 2,
        refillPerSecond: 0.1,
        lockoutMs: 30_000,
        maxViolationsBeforeLockout: 2,
    });
    const t0 = 1_000_000;
    strict_1.default.equal(limiter.consume("ip:1", 1, t0).allowed, true);
    strict_1.default.equal(limiter.consume("ip:1", 1, t0 + 100).allowed, true);
    // 3rd attempt exceeds capacity -> violation 1
    const r3 = limiter.consume("ip:1", 1, t0 + 200);
    strict_1.default.equal(r3.allowed, false);
    strict_1.default.equal(r3.lockedOut, false);
    // 4th attempt -> violation 2 -> lockout triggered
    const r4 = limiter.consume("ip:1", 1, t0 + 300);
    strict_1.default.equal(r4.allowed, false);
    strict_1.default.equal(r4.lockedOut, true);
    strict_1.default.equal(r4.retryAfterSeconds, 30);
});
(0, node_test_1.default)("PHASE2-3 & 6: Order -> Fulfillment -> Cancellation triggers structured logs with correlationId and Email/SMS notifications", async () => {
    const prod = db_1.db.getProductById("prod-sony-wh1000xm5");
    const initialStock = prod.stockCount;
    const corrId = `corr_e2e_${Date.now()}`;
    // Place order
    const orderRes = await (0, route_1.POST)(makeReq("http://localhost:3001/api/orders", "POST", {
        items: [{ productId: prod.id, quantity: 1 }],
        shippingAddress: { fullName: "Rahul", phone: "9876543210", pincode: "560001", locality: "Indiranagar", addressLine: "402", city: "Bengaluru", state: "Karnataka", type: "HOME" },
        paymentMethod: "UPI",
    }, { ...authHeader("customer"), "x-correlation-id": corrId }));
    strict_1.default.equal(orderRes.status, 201);
    const { order } = await orderRes.json();
    strict_1.default.equal(order.correlationId, corrId);
    strict_1.default.equal(prod.stockCount, initialStock - 1);
    // Verify ORDER_PLACED notifications
    let notifs = (0, notifications_1.getDispatchedNotifications)(order.id);
    strict_1.default.ok(notifs.some((n) => n.eventType === "ORDER_PLACED" && n.channel === "EMAIL" && n.correlationId === corrId));
    strict_1.default.ok(notifs.some((n) => n.eventType === "ORDER_PLACED" && n.channel === "SMS" && n.correlationId === corrId));
    // Cancel pre-dispatch -> restores stock & creates refund-to-source timeline
    const cancelRes = await (0, route_2.POST)(makeReq(`http://localhost:3001/api/orders/${order.id}/cancel`, "POST", { reason: "Changed mind" }, authHeader("customer")), { params: { id: order.id } });
    strict_1.default.equal(cancelRes.status, 200);
    const cancelData = await cancelRes.json();
    strict_1.default.equal(cancelData.order.currentStatus, "Cancelled");
    strict_1.default.equal(prod.stockCount, initialStock, "Stock must be restored after pre-dispatch cancellation");
    strict_1.default.ok(cancelData.refund && cancelData.refund.timeline.length === 4, "Prepaid cancellation must generate 4-step refund-to-source timeline");
    // Re-cancelling or cancelling post-dispatch fails cleanly (400)
    const cancelAgain = await (0, route_2.POST)(makeReq(`http://localhost:3001/api/orders/${order.id}/cancel`, "POST", { reason: "Retry" }, authHeader("customer")), { params: { id: order.id } });
    strict_1.default.equal(cancelAgain.status, 400);
    // Seller ship -> delivered notifications on active order
    const shipRes = await (0, route_3.PUT)(makeReq(`http://localhost:3001/api/sellers/seller-omnitech/orders`, "PUT", { orderId: "OD82910481928", productId: "prod-sony-wh1000xm5", status: "DELIVERED", trackingNumber: "BD123", courierPartner: "BlueDart" }, { ...authHeader("seller", "seller-omnitech"), "x-correlation-id": corrId }), { params: { id: "seller-omnitech" } });
    strict_1.default.equal(shipRes.status, 200);
    const deliveredNotifs = (0, notifications_1.getDispatchedNotifications)("OD82910481928");
    strict_1.default.ok(deliveredNotifs.some((n) => n.eventType === "ORDER_DELIVERED" && n.channel === "EMAIL"));
    // Post-dispatch cancellation guard
    const postDispatchCancel = await (0, route_2.POST)(makeReq("http://localhost:3001/api/orders/OD82910481928/cancel", "POST", { reason: "Too late" }, authHeader("customer")), { params: { id: "OD82910481928" } });
    strict_1.default.equal(postDispatchCancel.status, 400);
    // Structured logs check
    const logs = (0, logger_1.readRecentLogs)(30);
    strict_1.default.ok(logs.some((l) => l.correlationId === corrId && l.event === "order.created"));
});
(0, node_test_1.default)("PHASE2-5: Multi-seller cart splits shipping cost & ETA per seller independently", () => {
    const plan = (0, shipping_1.calculateMultiSellerShipping)([
        { productId: "p1", title: "Low Value Cable", price: 299, quantity: 1, sellerId: "seller-retailnet", sellerName: "RetailNet", sellerState: "Karnataka", fastestDeliveryDays: 1 },
        { productId: "p2", title: "Premium Jacket", price: 1999, quantity: 1, sellerId: "seller-truecom", sellerName: "TrueCom", sellerState: "Delhi", fastestDeliveryDays: 2 },
    ], "Karnataka");
    strict_1.default.equal(plan.sellerCount, 2);
    const s1 = plan.shipments.find((s) => s.sellerId === "seller-retailnet");
    const s2 = plan.shipments.find((s) => s.sellerId === "seller-truecom");
    strict_1.default.equal(s1.shippingFee, 49, "Seller 1 subtotal ₹299 < ₹499 threshold must incur ₹49 shipping");
    strict_1.default.equal(s1.deliveryDays, 1, "Intra-state seller keeps base 1-day ETA");
    strict_1.default.equal(s2.shippingFee, 0, "Seller 2 subtotal ₹1999 >= ₹499 qualifies for FREE shipping");
    strict_1.default.equal(s2.deliveryDays, 3, "Inter-state Delhi -> Karnataka adds 1 transit day (2+1=3)");
    strict_1.default.equal(plan.totalShippingFee, 49);
});
(0, node_test_1.default)("PHASE2-7: GST split logic (CGST+SGST vs IGST) verified across 4 state combinations", () => {
    // 1. Intra-state: Karnataka -> Karnataka (18% GST -> 9% CGST + 9% SGST)
    const kaToKa = (0, gst_1.calculateGstSplit)({ amountInclusiveOfTax: 11800, buyerState: "Karnataka", sellerState: "Karnataka", category: "electronics" });
    strict_1.default.equal(kaToKa.taxType, "CGST_SGST");
    strict_1.default.equal(kaToKa.taxableValue, 10000);
    strict_1.default.equal(kaToKa.cgstAmount, 900);
    strict_1.default.equal(kaToKa.sgstAmount, 900);
    strict_1.default.equal(kaToKa.igstAmount, 0);
    // 2. Inter-state: Karnataka -> Maharashtra (18% IGST)
    const kaToMh = (0, gst_1.calculateGstSplit)({ amountInclusiveOfTax: 11800, buyerState: "Maharashtra", sellerState: "Karnataka", category: "mobiles" });
    strict_1.default.equal(kaToMh.taxType, "IGST");
    strict_1.default.equal(kaToMh.taxableValue, 10000);
    strict_1.default.equal(kaToMh.igstAmount, 1800);
    strict_1.default.equal(kaToMh.cgstAmount, 0);
    strict_1.default.equal(kaToMh.sgstAmount, 0);
    // 3. Intra-state: Maharashtra -> Maharashtra (12% fashion > ₹1000 -> 6% CGST + 6% SGST)
    const mhToMh = (0, gst_1.calculateGstSplit)({ amountInclusiveOfTax: 2240, buyerState: "Maharashtra", sellerState: "Maharashtra", category: "fashion" });
    strict_1.default.equal(mhToMh.taxType, "CGST_SGST");
    strict_1.default.equal(mhToMh.gstRatePercent, 12);
    strict_1.default.equal(mhToMh.taxableValue, 2000);
    strict_1.default.equal(mhToMh.cgstAmount, 120);
    strict_1.default.equal(mhToMh.sgstAmount, 120);
    // 4. State alias normalization: "New Delhi" -> "Delhi" intra-state (5% grocery -> 2.5% + 2.5%)
    const delhiAlias = (0, gst_1.calculateGstSplit)({ amountInclusiveOfTax: 1050, buyerState: "New Delhi", sellerState: "Delhi", category: "grocery" });
    strict_1.default.equal(delhiAlias.taxType, "CGST_SGST");
    strict_1.default.equal(delhiAlias.gstRatePercent, 5);
    strict_1.default.equal(delhiAlias.cgstAmount, 25);
    strict_1.default.equal(delhiAlias.sgstAmount, 25);
});
(0, node_test_1.default)("PHASE2-9 & 12: Health-check endpoint, dynamic sitemap.xml, and robots.txt", async () => {
    const healthRes = await (0, route_4.GET)();
    strict_1.default.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    strict_1.default.equal(healthJson.status, "ok");
    strict_1.default.equal(healthJson.checks.database.status, "up");
    strict_1.default.equal(healthJson.checks.paymentGateway.status, "up");
    const mapEntries = (0, sitemap_1.default)();
    strict_1.default.ok(mapEntries.some((e) => e.url.endsWith("/terms")));
    strict_1.default.ok(mapEntries.some((e) => e.url.endsWith("/privacy-policy")));
    strict_1.default.ok(mapEntries.some((e) => e.url.endsWith("/return-policy")));
    strict_1.default.ok(mapEntries.some((e) => e.url.includes("/product/prod-apple-iphone-15-pro")));
    strict_1.default.ok(mapEntries.some((e) => e.url.includes("/category/electronics")));
    const robotsCfg = (0, robots_1.default)();
    strict_1.default.ok(String(robotsCfg.sitemap).endsWith("/sitemap.xml"));
});
