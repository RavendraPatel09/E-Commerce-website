"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../../lib/db");
const auth_1 = require("../../../../lib/auth");
const notifications_1 = require("../../../../lib/notifications");
const logger_1 = require("../../../../lib/logger");
async function GET(request, { params }) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const order = db_1.db.getOrderById(params.id);
        if (!order) {
            return server_1.NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }
        const isSellerForOrder = session.role === "seller" &&
            session.sellerId &&
            order.items.some((it) => it.sellerId === session.sellerId);
        if (session.role !== "admin" && !isSellerForOrder && order.userId !== session.userId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You do not own this order" }, { status: 403 });
        }
        const refunds = db_1.db.getRefunds(undefined, order.id);
        return server_1.NextResponse.json({ success: true, order, refunds }, { headers: { "x-correlation-id": correlationId } });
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
        const existing = db_1.db.getOrderById(params.id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }
        if (session.role === "seller" && !existing.items.some((i) => i.sellerId === session.sellerId)) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Order does not contain your items" }, { status: 403 });
        }
        const body = await request.json();
        const { status } = body;
        if (!status) {
            return server_1.NextResponse.json({ success: false, error: "Status is required" }, { status: 400 });
        }
        const order = db_1.db.updateOrderStatus(params.id, status);
        if (!order) {
            return server_1.NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }
        if (status === "Shipped" || status === "Delivered") {
            await (0, notifications_1.dispatchOrderNotification)({
                eventType: status === "Delivered" ? "ORDER_DELIVERED" : "ORDER_SHIPPED",
                orderId: order.id,
                customerName: order.customerName,
                customerEmail: order.customerEmail,
                customerPhone: order.customerPhone,
                correlationId: order.correlationId || correlationId,
            });
        }
        (0, logger_1.logStructured)("info", "order.status_updated", {
            correlationId: order.correlationId || correlationId,
            userId: session.userId,
            orderId: order.id,
            meta: { status },
        });
        return server_1.NextResponse.json({ success: true, order }, { headers: { "x-correlation-id": correlationId } });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
