"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("../../../../../lib/db");
const auth_1 = require("../../../../../lib/auth");
const notifications_1 = require("../../../../../lib/notifications");
const logger_1 = require("../../../../../lib/logger");
const sanitize_1 = require("../../../../../lib/sanitize");
async function POST(request, { params }) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const existing = db_1.db.getOrderById(params.id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }
        if (session.role !== "admin" && existing.userId !== session.userId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You cannot cancel another customer's order" }, { status: 403 });
        }
        const body = await request.json().catch(() => ({}));
        const reason = (0, sanitize_1.stripHtmlAndScripts)(body?.reason, 300) || "Customer requested pre-dispatch cancellation";
        const result = db_1.db.cancelOrder(params.id, reason);
        if (!result.success || !result.order) {
            return server_1.NextResponse.json({ success: false, error: result.error || "Unable to cancel order" }, { status: 400 });
        }
        await (0, notifications_1.dispatchOrderNotification)({
            eventType: "ORDER_CANCELLED",
            orderId: result.order.id,
            customerName: result.order.customerName,
            customerEmail: result.order.customerEmail,
            customerPhone: result.order.customerPhone,
            totalAmount: result.order.totalAmount,
            correlationId: result.order.correlationId || correlationId,
        });
        (0, logger_1.logStructured)("info", "order.cancelled_pre_dispatch", {
            correlationId: result.order.correlationId || correlationId,
            userId: session.userId,
            orderId: result.order.id,
            meta: { reason, refundCreated: !!result.refund },
        });
        return server_1.NextResponse.json({
            success: true,
            order: result.order,
            refund: result.refund || null,
            message: result.refund
                ? "Order cancelled & inventory restored. Refund initiated to original payment source (3-5 business days)."
                : "Order cancelled & inventory restored.",
        }, { headers: { "x-correlation-id": correlationId } });
    }
    catch (error) {
        (0, logger_1.logStructured)("error", "order.cancel.error", { correlationId, orderId: params.id, err: error });
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
