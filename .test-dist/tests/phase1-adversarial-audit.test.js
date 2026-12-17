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
const crypto_1 = __importDefault(require("crypto"));
const STORE_FILE = path_1.default.join(process.cwd(), ".data", "marketplace_store.json");
const storeBackup = fs_1.default.existsSync(STORE_FILE) ? fs_1.default.readFileSync(STORE_FILE, "utf8") : null;
const db_1 = require("../src/lib/db");
const auth_1 = require("../src/lib/auth");
const rate_limit_1 = require("../src/lib/rate-limit");
const route_1 = require("../src/app/api/auth/login/route");
const route_2 = require("../src/app/api/orders/route");
const route_3 = require("../src/app/api/admin/metrics/route");
const route_4 = require("../src/app/api/sellers/route");
const route_5 = require("../src/app/api/sellers/[id]/route");
const route_6 = require("../src/app/api/payouts/route");
const route_7 = require("../src/app/api/products/route");
const route_8 = require("../src/app/api/payment/razorpay/verify/route");
const route_9 = require("../src/app/api/payment/razorpay/test-token/route");
const route_10 = require("../src/app/api/payment/razorpay/webhook/route");
const route_11 = require("../src/app/api/coupons/route");
node_test_1.default.after(() => {
    if (storeBackup !== null) {
        fs_1.default.writeFileSync(STORE_FILE, storeBackup, "utf8");
    }
    rate_limit_1.authRateLimiter.reset();
    rate_limit_1.otpRateLimiter.reset();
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
function authHeaderFor(role, sellerId) {
    const token = (0, auth_1.createSessionToken)({
        userId: role === "admin" ? "user-admin" : role === "seller" ? `user-${sellerId}` : "user-1",
        name: role,
        email: `${role}@bharatkart.com`,
        phone: "9876543210",
        role,
        sellerId,
    });
    return { cookie: `${auth_1.AUTH_COOKIE_NAME}=${token}` };
}
(0, node_test_1.default)("AUDIT-1: Concurrent orders on last unit of stock must NOT oversell", async () => {
    const prod = db_1.db.addProduct({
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
        seller: db_1.db.getAllSellers()[0],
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
        (0, route_2.POST)(makeReq("http://localhost:3001/api/orders", "POST", payload, custHdrs)),
        (0, route_2.POST)(makeReq("http://localhost:3001/api/orders", "POST", payload, custHdrs)),
    ]);
    const statuses = [r1.status, r2.status];
    const successes = statuses.filter((s) => s === 201).length;
    const conflicts = statuses.filter((s) => s === 409).length;
    db_1.db.deleteProduct(prod.id);
    strict_1.default.equal(successes, 1, `Expected exactly 1 order to win last unit, got ${statuses.join(", ")}`);
    strict_1.default.equal(conflicts, 1, `Expected 1 concurrent order to get 409 Conflict, got ${statuses.join(", ")}`);
});
(0, node_test_1.default)("AUDIT-2: Client-tampered item price ignored and negative quantity rejected", async () => {
    const prod = db_1.db.getAllProducts()[0];
    const custHdrs = authHeaderFor("customer");
    const rNeg = await (0, route_2.POST)(makeReq("http://localhost:3001/api/orders", "POST", {
        items: [{ productId: prod.id, quantity: -2, price: 1 }],
        shippingAddress: { fullName: "Attacker", pincode: "560001", phone: "9876543210", addressLine: "x", city: "Bengaluru", state: "Karnataka", locality: "x", type: "HOME" },
        paymentMethod: "COD",
    }, custHdrs));
    strict_1.default.equal(rNeg.status, 400);
    const rTamper = await (0, route_2.POST)(makeReq("http://localhost:3001/api/orders", "POST", {
        items: [{ productId: prod.id, quantity: 1, price: 1 }],
        shippingAddress: { fullName: "Attacker", pincode: "560001", phone: "9876543210", addressLine: "x", city: "Bengaluru", state: "Karnataka", locality: "x", type: "HOME" },
        paymentMethod: "COD",
    }, custHdrs));
    const body = await rTamper.json();
    strict_1.default.equal(rTamper.status, 201);
    strict_1.default.equal(body.order.subtotal, prod.price, "Server must enforce authoritative catalog price, ignoring tampered ₹1");
});
(0, node_test_1.default)("AUDIT-3: Tampered Razorpay signature rejected and test-token blocked unauthenticated & in prod", async () => {
    const res = await (0, route_8.POST)(makeReq("http://localhost:3001/api/payment/razorpay/verify", "POST", {
        orderId: "order_test123",
        paymentId: "pay_test123",
        signature: "0".repeat(64),
    }));
    strict_1.default.equal(res.status, 400);
    // Unauthenticated call must fail
    const unauthTokenRes = await (0, route_9.POST)(makeReq("http://localhost:3001/api/payment/razorpay/test-token", "POST", {
        orderId: "order_free",
        paymentId: "pay_free",
    }));
    strict_1.default.notEqual(unauthTokenRes.status, 200);
    // Production mode without ALLOW_RAZORPAY_TEST_SIGNING must fail with 403 even if authenticated
    const prevEnv = process.env.NODE_ENV;
    const prevAllow = process.env.ALLOW_RAZORPAY_TEST_SIGNING;
    process.env.NODE_ENV = "production";
    delete process.env.ALLOW_RAZORPAY_TEST_SIGNING;
    try {
        const prodRes = await (0, route_9.POST)(makeReq("http://localhost:3001/api/payment/razorpay/test-token", "POST", { orderId: "order_free", paymentId: "pay_free" }, authHeaderFor("customer")));
        strict_1.default.equal(prodRes.status, 403);
    }
    finally {
        process.env.NODE_ENV = prevEnv;
        if (prevAllow !== undefined)
            process.env.ALLOW_RAZORPAY_TEST_SIGNING = prevAllow;
    }
});
(0, node_test_1.default)("AUDIT-4: Webhook replay twice is deduplicated and malformed sig returns 400", async () => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "sec_rzp_live_test_90ab38c18204";
    const badRes = await (0, route_10.POST)(makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", JSON.stringify({ event: "payment.captured" }), {
        "x-razorpay-signature": "short_tampered",
    }));
    strict_1.default.equal(badRes.status, 400);
    const eventId = `evt_audit_${Date.now()}`;
    const payloadStr = JSON.stringify({
        event: "payment.captured",
        payload: { payment: { entity: { id: "pay_replay_test_1", order_id: "OD869762645133" } } },
    });
    const sig = crypto_1.default.createHmac("sha256", webhookSecret).update(payloadStr).digest("hex");
    const w1 = await (0, route_10.POST)(makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", payloadStr, {
        "x-razorpay-signature": sig,
        "x-razorpay-event-id": eventId,
    }));
    const w1Body = await w1.json();
    const w2 = await (0, route_10.POST)(makeReq("http://localhost:3001/api/payment/razorpay/webhook", "POST", payloadStr, {
        "x-razorpay-signature": sig,
        "x-razorpay-event-id": eventId,
    }));
    const w2Body = await w2.json();
    strict_1.default.equal(w1.status, 200);
    strict_1.default.equal(w1Body.deduplicated, false);
    strict_1.default.equal(w2.status, 200);
    strict_1.default.equal(w2Body.deduplicated, true);
});
(0, node_test_1.default)("AUDIT-5: Unauthenticated & wrong-role requests to Admin, Seller & Orders return 401/403", async () => {
    const unauthMetrics = await (0, route_3.GET)(makeReq("http://localhost:3001/api/admin/metrics", "GET"));
    strict_1.default.equal(unauthMetrics.status, 401);
    const custMetrics = await (0, route_3.GET)(makeReq("http://localhost:3001/api/admin/metrics", "GET", undefined, authHeaderFor("customer")));
    strict_1.default.equal(custMetrics.status, 403);
    const unauthSellers = await (0, route_4.GET)(makeReq("http://localhost:3001/api/sellers", "GET"));
    strict_1.default.equal(unauthSellers.status, 401);
    const unauthOrders = await (0, route_2.GET)(makeReq("http://localhost:3001/api/orders", "GET"));
    strict_1.default.equal(unauthOrders.status, 401);
    const custVerifySeller = await (0, route_5.PUT)(makeReq("http://localhost:3001/api/sellers/seller-apex-gadgets", "PUT", { action: "verify" }, authHeaderFor("customer")), { params: { id: "seller-apex-gadgets" } });
    strict_1.default.equal(custVerifySeller.status, 403);
    const sellerPayoutSettle = await (0, route_6.PUT)(makeReq("http://localhost:3001/api/payouts", "PUT", { id: "PAYOUT-1003", utr: "CMS123456789012" }, authHeaderFor("seller", "seller-retailnet")));
    strict_1.default.equal(sellerPayoutSettle.status, 403);
});
(0, node_test_1.default)("AUDIT-6: XSS payloads in product title are sanitized cleanly", async () => {
    const xss = `<script>alert('xss')</script><img src=x onerror=alert(1)>SafePhone`;
    const pRes = await (0, route_7.POST)(makeReq("http://localhost:3001/api/products", "POST", {
        title: xss,
        brand: "XSSBrand",
        category: "electronics",
        price: 500,
    }, authHeaderFor("seller", "seller-retailnet")));
    strict_1.default.equal(pRes.status, 201);
    const pData = await pRes.json();
    if (pData.product?.id)
        db_1.db.deleteProduct(pData.product.id);
    strict_1.default.ok(!pData.product.title.includes("<script>"));
    strict_1.default.ok(!pData.product.title.includes("onerror="));
    strict_1.default.equal(pData.product.title, "SafePhone");
});
(0, node_test_1.default)("AUDIT-7: Brute-force login triggers 429 rate limit and blocks unverified admin elevation", async () => {
    rate_limit_1.authRateLimiter.reset();
    const resAdmin = await (0, route_1.POST)(makeReq("http://localhost:3001/api/auth/login", "POST", {
        phoneOrEmail: "attacker@evil.com",
        role: "admin",
        otp: "000000",
    }));
    strict_1.default.equal(resAdmin.status, 401);
    let got429 = false;
    for (let i = 0; i < 10; i++) {
        const r = await (0, route_1.POST)(makeReq("http://localhost:3001/api/auth/login", "POST", {
            phoneOrEmail: "bruteforce@test.com",
            otp: "999999",
        }));
        if (r.status === 429) {
            got429 = true;
            strict_1.default.ok(Number(r.headers.get("retry-after")) >= 1);
            break;
        }
    }
    strict_1.default.ok(got429, "Expected 429 rate limiting after rapid failed login attempts");
});
(0, node_test_1.default)("AUDIT-8: Coupon stacking / conflicting coupons rejected with 400", async () => {
    const cRes = await (0, route_11.POST)(makeReq("http://localhost:3001/api/coupons", "POST", {
        code: "WELCOME200",
        orderTotal: 1000,
        appliedCodes: ["FESTIVE10"],
    }));
    strict_1.default.equal(cRes.status, 400);
    const data = await cRes.json();
    strict_1.default.equal(data.code, "CONFLICTING_COUPONS");
});
