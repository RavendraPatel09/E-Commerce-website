"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const auth_1 = require("../../../lib/auth");
const sanitize_1 = require("../../../lib/sanitize");
const notifications_1 = require("../../../lib/notifications");
const logger_1 = require("../../../lib/logger");
async function GET(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const { searchParams } = new URL(request.url);
        const sellerId = searchParams.get("sellerId") || undefined;
        const orderId = searchParams.get("orderId") || undefined;
        let refunds = db_1.db.getRefunds(session.role === "seller" ? session.sellerId : sellerId, orderId);
        if (session.role === "customer") {
            refunds = refunds.filter((r) => {
                const ord = db_1.db.getOrderById(r.orderId);
                return ord && ord.userId === session.userId;
            });
        }
        return server_1.NextResponse.json({ success: true, refunds });
    }
    catch (error) {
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
        const { orderId, productId, reason } = body;
        const cleanReason = (0, sanitize_1.stripHtmlAndScripts)(reason, 500);
        if (!orderId || !productId || !cleanReason) {
            return server_1.NextResponse.json({ success: false, error: "orderId, productId, and return reason are required" }, { status: 400 });
        }
        const order = db_1.db.getOrderById(orderId);
        if (!order) {
            return server_1.NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
        }
        if (session.role !== "admin" && order.userId !== session.userId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You cannot request return for another user's order" }, { status: 403 });
        }
        const item = order.items.find((i) => i.productId === productId) || order.items[0];
        if (!item) {
            return server_1.NextResponse.json({ success: false, error: "Item not found in order" }, { status: 404 });
        }
        const refund = db_1.db.createRefund({
            orderId,
            productId: item.productId,
            sellerId: item.sellerId,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            amount: item.price * item.quantity,
            reason: cleanReason,
            status: "REQUESTED",
            refundMethod: `Original Source (${order.paymentMethod})`,
            expectedCompletionDate: "Within 3-5 business days after pickup & QC",
        });
        item.status = "RETURN_REQUESTED";
        await (0, notifications_1.dispatchOrderNotification)({
            eventType: "REFUND_INITIATED",
            orderId: order.id,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            customerPhone: order.customerPhone,
            totalAmount: refund.amount,
            correlationId: order.correlationId || correlationId,
        });
        return server_1.NextResponse.json({ success: true, refund }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { id, status, rejectionReason } = body;
        if (!id || !status) {
            return server_1.NextResponse.json({ success: false, error: "Refund id and status are required" }, { status: 400 });
        }
        const existing = db_1.db.getRefunds().find((r) => r.id === id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Refund not found" }, { status: 404 });
        }
        if (session.role === "seller" && existing.sellerId !== session.sellerId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: Refund belongs to another seller" }, { status: 403 });
        }
        const refund = db_1.db.updateRefundStatus(id, status, (0, sanitize_1.stripHtmlAndScripts)(rejectionReason, 300));
        if (!refund) {
            return server_1.NextResponse.json({ success: false, error: "Refund not found" }, { status: 404 });
        }
        const order = db_1.db.getOrderById(refund.orderId);
        if (order) {
            const item = order.items.find((i) => i.productId === refund.productId);
            if (item) {
                if (status === "PROCESSED")
                    item.status = "REFUNDED";
                else if (status === "REJECTED")
                    item.status = "DELIVERED";
            }
        }
        return server_1.NextResponse.json({ success: true, refund });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
