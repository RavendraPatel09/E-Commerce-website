"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const utils_1 = require("../../../lib/utils");
const razorpay_1 = require("../../../lib/razorpay");
const auth_1 = require("../../../lib/auth");
const gst_1 = require("../../../lib/gst");
const shipping_1 = require("../../../lib/shipping");
const notifications_1 = require("../../../lib/notifications");
const logger_1 = require("../../../lib/logger");
const sanitize_1 = require("../../../lib/sanitize");
async function GET(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const { searchParams } = new URL(request.url);
        const requestedUserId = searchParams.get("userId");
        let orders = db_1.db.getAllOrders();
        if (session.role === "admin") {
            if (requestedUserId) {
                orders = orders.filter((o) => o.userId === requestedUserId);
            }
        }
        else if (session.role === "seller" && session.sellerId) {
            orders = orders.filter((o) => o.items.some((i) => i.sellerId === session.sellerId));
        }
        else {
            // Customers can only ever view their own orders
            orders = orders.filter((o) => o.userId === session.userId);
        }
        orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        return server_1.NextResponse.json({ success: true, orders }, { headers: { "x-correlation-id": correlationId } });
    }
    catch (error) {
        (0, logger_1.logStructured)("error", "orders.get.error", { correlationId, route: "/api/orders", err: error });
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function POST(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { customerName, customerEmail, customerPhone, items, shippingAddress, paymentMethod = "COD", couponCode, appliedCoupons, razorpayOrderId, razorpayPaymentId, razorpaySignature, expectedVersions, } = body;
        if (!Array.isArray(items) || items.length === 0) {
            return server_1.NextResponse.json({ success: false, error: "No items provided in order" }, { status: 400 });
        }
        if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.pincode || !shippingAddress.state) {
            return server_1.NextResponse.json({ success: false, error: "A complete shipping address with state and pincode is required" }, { status: 400 });
        }
        // Reject coupon stacking on server
        if (Array.isArray(appliedCoupons) && appliedCoupons.length > 1) {
            return server_1.NextResponse.json({
                success: false,
                code: "CONFLICTING_COUPONS",
                error: "Conflicting coupons detected. Only one promotional coupon may be applied per order.",
            }, { status: 400 });
        }
        // 1. Validate quantities & resolve authoritative catalog/variant prices (NEVER trust client price)
        const allProducts = db_1.db.getAllProducts();
        let subtotal = 0;
        let discount = 0;
        let taxableValueSum = 0;
        let cgstSum = 0;
        let sgstSum = 0;
        let igstSum = 0;
        const taxTypesSeen = new Set();
        const validatedItems = [];
        for (const item of items) {
            const qty = Number(item.quantity);
            if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
                return server_1.NextResponse.json({ success: false, code: "INVALID_QUANTITY", error: `Quantity must be a positive integer between 1 and 50 (received ${item.quantity})` }, { status: 400 });
            }
            const product = allProducts.find((p) => p.id === item.productId);
            if (!product) {
                return server_1.NextResponse.json({ success: false, error: `Product ${item.productId} was not found in catalog` }, { status: 404 });
            }
            const matchedVariant = item.variantId
                ? product.variants?.find((v) => v.id === item.variantId)
                : undefined;
            if (item.variantId && !matchedVariant) {
                return server_1.NextResponse.json({ success: false, error: `Selected variant ${item.variantId} is no longer available` }, { status: 400 });
            }
            const authoritativeUnitPrice = matchedVariant ? matchedVariant.price : product.price;
            const authoritativeOriginalPrice = matchedVariant ? matchedVariant.originalPrice : product.originalPrice || authoritativeUnitPrice;
            const lineTotal = authoritativeUnitPrice * qty;
            subtotal += lineTotal;
            discount += Math.max(0, (authoritativeOriginalPrice - authoritativeUnitPrice) * qty);
            const sellerId = product.seller?.id || product.sellerId || "seller-retailnet";
            const sellerRecord = db_1.db.getSellerById(sellerId);
            const sellerState = sellerRecord?.pickupAddress?.state || product.seller?.state || "Karnataka";
            const sellerName = product.seller?.name || sellerRecord?.name || "RetailNet SuperStore";
            const gstSplit = (0, gst_1.calculateGstSplit)({
                amountInclusiveOfTax: lineTotal,
                buyerState: shippingAddress.state,
                sellerState,
                category: product.category,
            });
            taxableValueSum += gstSplit.taxableValue;
            cgstSum += gstSplit.cgstAmount;
            sgstSum += gstSplit.sgstAmount;
            igstSum += gstSplit.igstAmount;
            taxTypesSeen.add(gstSplit.taxType);
            const displayTitle = matchedVariant?.name
                ? `${product.title} (${matchedVariant.name})`
                : item.variantName
                    ? `${product.title} (${(0, sanitize_1.stripHtmlAndScripts)(item.variantName, 60)})`
                    : product.title;
            validatedItems.push({
                productId: product.id,
                title: displayTitle,
                brand: product.brand,
                thumbnail: product.thumbnail,
                variantId: matchedVariant?.id,
                variantName: matchedVariant?.name || (item.variantName ? (0, sanitize_1.stripHtmlAndScripts)(item.variantName, 60) : undefined),
                quantity: qty,
                price: authoritativeUnitPrice,
                sellerId,
                sellerName,
                sellerState,
                fastestDeliveryDays: product.fastestDeliveryDays || 2,
                gstDetails: {
                    taxType: gstSplit.taxType,
                    gstRatePercent: gstSplit.gstRatePercent,
                    taxableValue: gstSplit.taxableValue,
                    cgstAmount: gstSplit.cgstAmount,
                    sgstAmount: gstSplit.sgstAmount,
                    igstAmount: gstSplit.igstAmount,
                    totalTaxAmount: gstSplit.totalTaxAmount,
                },
            });
        }
        // 2. Payment Verification BEFORE atomic order creation
        let finalPaymentStatus = "COD_PENDING";
        let finalPaymentId = razorpayPaymentId || undefined;
        if (paymentMethod === "RAZORPAY") {
            if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
                return server_1.NextResponse.json({
                    success: false,
                    error: "Payment verification failed: Missing required Razorpay credentials (orderId, paymentId, signature)",
                }, { status: 400 });
            }
            const isSignatureValid = razorpay_1.razorpay.verifySignature({
                orderId: razorpayOrderId,
                paymentId: razorpayPaymentId,
                signature: razorpaySignature,
            });
            if (!isSignatureValid) {
                (0, logger_1.logStructured)("warn", "payment.razorpay.signature_rejected", {
                    correlationId,
                    userId: session.userId,
                    paymentId: razorpayPaymentId,
                    route: "/api/orders",
                });
                return server_1.NextResponse.json({ success: false, error: "Invalid Razorpay payment signature. Payment could not be verified on the server." }, { status: 400 });
            }
            finalPaymentStatus = "PAID";
        }
        else if (paymentMethod === "COD") {
            finalPaymentStatus = "COD_PENDING";
        }
        else {
            finalPaymentStatus = "PAID";
            finalPaymentId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        }
        // 3. Coupon calculation on server
        let couponDiscount = 0;
        if (couponCode) {
            const coupon = db_1.db.getCoupon(couponCode);
            if (!coupon) {
                return server_1.NextResponse.json({ success: false, error: `Invalid coupon code: ${couponCode}` }, { status: 400 });
            }
            if (new Date(coupon.expiresAt).getTime() < Date.now()) {
                return server_1.NextResponse.json({ success: false, error: `Coupon ${coupon.code} has expired` }, { status: 400 });
            }
            if (subtotal < coupon.minOrderValue) {
                return server_1.NextResponse.json({ success: false, error: `Minimum order value for ${coupon.code} is ₹${coupon.minOrderValue}` }, { status: 400 });
            }
            if (coupon.discountType === "FIXED") {
                couponDiscount = coupon.discountValue;
            }
            else {
                couponDiscount = Math.round((subtotal * coupon.discountValue) / 100);
                if (coupon.maxDiscount && couponDiscount > coupon.maxDiscount) {
                    couponDiscount = coupon.maxDiscount;
                }
            }
        }
        // 4. Multi-seller shipping calculation (per seller fee & ETA)
        const shippingPlan = (0, shipping_1.calculateMultiSellerShipping)(validatedItems.map((it) => ({
            productId: it.productId,
            title: it.title,
            price: it.price,
            quantity: it.quantity,
            sellerId: it.sellerId,
            sellerName: it.sellerName,
            sellerState: it.sellerState,
            fastestDeliveryDays: it.fastestDeliveryDays,
        })), shippingAddress.state);
        const deliveryFee = shippingPlan.totalShippingFee;
        const totalAmount = Math.max(0, subtotal - couponDiscount + deliveryFee);
        const maxDeliveryDays = Math.max(...shippingPlan.shipments.map((s) => s.deliveryDays), 2);
        const expectedDelivery = (0, utils_1.getEstimatedDeliveryDate)(maxDeliveryDays);
        const taxSummaryType = taxTypesSeen.size > 1 ? "MIXED" : taxTypesSeen.has("CGST_SGST") ? "CGST_SGST" : "IGST";
        const r2 = (n) => Math.round(n * 100) / 100;
        // 5. Atomic Inventory Lock + Order Persistence
        const order = await db_1.db.createOrderAtomic({
            userId: session.userId,
            correlationId,
            customerName: (0, sanitize_1.stripHtmlAndScripts)(customerName || shippingAddress.fullName, 120),
            customerEmail: (0, sanitize_1.stripHtmlAndScripts)(customerEmail || session.email, 160),
            customerPhone: (0, sanitize_1.stripHtmlAndScripts)(customerPhone || shippingAddress.phone, 24),
            items: validatedItems.map(({ fastestDeliveryDays: _fd, ...rest }) => rest),
            shippingAddress,
            paymentMethod,
            paymentStatus: finalPaymentStatus,
            paymentId: finalPaymentId,
            subtotal,
            discount,
            couponCode,
            couponDiscount,
            deliveryFee,
            totalAmount,
            sellerShipments: shippingPlan.shipments.map((s) => ({
                sellerId: s.sellerId,
                sellerName: s.sellerName,
                sellerState: s.sellerState,
                itemCount: s.itemCount,
                subtotal: s.subtotal,
                shippingFee: s.shippingFee,
                deliveryDays: s.deliveryDays,
                estimatedDeliveryDate: s.estimatedDeliveryDate,
            })),
            gstSummary: {
                taxType: taxSummaryType,
                taxableValue: r2(taxableValueSum),
                cgstAmount: r2(cgstSum),
                sgstAmount: r2(sgstSum),
                igstAmount: r2(igstSum),
                totalTaxAmount: r2(cgstSum + sgstSum + igstSum),
            },
            expectedDeliveryDate: expectedDelivery,
        }, expectedVersions);
        // 6. Dispatch transactional Email + SMS confirmation
        await (0, notifications_1.dispatchOrderNotification)({
            eventType: "ORDER_PLACED",
            orderId: order.id,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            customerPhone: order.customerPhone,
            totalAmount: order.totalAmount,
            correlationId,
        });
        (0, logger_1.logStructured)("info", "order.created", {
            correlationId,
            userId: session.userId,
            orderId: order.id,
            paymentId: finalPaymentId,
            route: "/api/orders",
            statusCode: 201,
            meta: { totalAmount, sellerCount: shippingPlan.sellerCount, taxType: taxSummaryType },
        });
        return server_1.NextResponse.json({ success: true, order, correlationId }, { status: 201, headers: { "x-correlation-id": correlationId } });
    }
    catch (error) {
        const msg = error?.message || "Order creation failed";
        if (msg.startsWith("INSUFFICIENT_STOCK:") || msg.startsWith("CONCURRENT_MODIFICATION:")) {
            (0, logger_1.logStructured)("warn", "order.inventory_conflict", { correlationId, route: "/api/orders", message: msg });
            return server_1.NextResponse.json({ success: false, code: "INVENTORY_CONFLICT", error: msg }, { status: 409 });
        }
        if (msg.startsWith("INVALID_QUANTITY:") || msg.startsWith("VARIANT_NOT_FOUND:")) {
            return server_1.NextResponse.json({ success: false, error: msg }, { status: 400 });
        }
        (0, logger_1.logStructured)("error", "orders.post.error", { correlationId, route: "/api/orders", err: error });
        return server_1.NextResponse.json({ success: false, error: msg }, { status: 500 });
    }
}
