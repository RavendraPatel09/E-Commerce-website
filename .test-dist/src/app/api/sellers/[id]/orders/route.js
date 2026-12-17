"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../../../lib/db");
const auth_1 = require("../../../../../lib/auth");
const notifications_1 = require("../../../../../lib/notifications");
const logger_1 = require("../../../../../lib/logger");
const sanitize_1 = require("../../../../../lib/sanitize");
async function GET(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        if (session.role === "seller" && session.sellerId !== params.id) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Cannot inspect another seller's orders" }, { status: 403 });
        }
        const seller = db_1.db.getSellerById(params.id);
        if (!seller) {
            return server_1.NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
        }
        const sellerOrders = db_1.db.getSellerOrders(params.id);
        return server_1.NextResponse.json({
            success: true,
            orders: sellerOrders,
            totalOrders: sellerOrders.length,
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request, { params }) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        if (session.role === "seller" && session.sellerId !== params.id) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Cannot modify another seller's orders" }, { status: 403 });
        }
        const body = await request.json();
        const { orderId, productId, status, trackingNumber, courierPartner } = body;
        if (!orderId || !productId || !status) {
            return server_1.NextResponse.json({ success: false, error: "orderId, productId, and status are required" }, { status: 400 });
        }
        const cleanTracking = (0, sanitize_1.stripHtmlAndScripts)(trackingNumber, 64) || undefined;
        const cleanCourier = (0, sanitize_1.stripHtmlAndScripts)(courierPartner, 64) || undefined;
        const updated = db_1.db.updateOrderItemStatus(orderId, productId, status, cleanTracking, cleanCourier);
        if (!updated) {
            return server_1.NextResponse.json({ success: false, error: "Could not update order item. Check orderId and productId." }, { status: 404 });
        }
        const order = db_1.db.getOrderById(orderId);
        if (order && (status === "SHIPPED" || status === "DELIVERED")) {
            await (0, notifications_1.dispatchOrderNotification)({
                eventType: status === "DELIVERED" ? "ORDER_DELIVERED" : "ORDER_SHIPPED",
                orderId: order.id,
                customerName: order.customerName,
                customerEmail: order.customerEmail,
                customerPhone: order.customerPhone,
                trackingNumber: cleanTracking,
                courierPartner: cleanCourier,
                correlationId: order.correlationId || correlationId,
            });
        }
        (0, logger_1.logStructured)("info", "seller.order_item.updated", {
            correlationId: order?.correlationId || correlationId,
            orderId,
            userId: session.userId,
            meta: { sellerId: params.id, productId, status, trackingNumber: cleanTracking },
        });
        return server_1.NextResponse.json({ success: true, order }, { headers: { "x-correlation-id": correlationId } });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
