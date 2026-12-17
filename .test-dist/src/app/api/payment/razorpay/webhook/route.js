"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.POST = POST;
const server_1 = require("next/server");
const crypto_1 = __importDefault(require("crypto"));
const db_1 = require("../../../../../lib/db");
const logger_1 = require("../../../../../lib/logger");
exports.dynamic = "force-dynamic";
async function POST(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const rawBody = await request.text();
        const signature = request.headers.get("x-razorpay-signature");
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "sec_rzp_live_test_90ab38c18204";
        if (!signature) {
            return server_1.NextResponse.json({ success: false, error: "Missing x-razorpay-signature header" }, { status: 400 });
        }
        const expectedSignature = crypto_1.default.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
        const expectedBuf = Buffer.from(expectedSignature, "utf-8");
        const sigBuf = Buffer.from(signature, "utf-8");
        if (expectedBuf.length !== sigBuf.length || !crypto_1.default.timingSafeEqual(expectedBuf, sigBuf)) {
            (0, logger_1.logStructured)("warn", "payment.webhook.invalid_signature", {
                correlationId,
                route: "/api/payment/razorpay/webhook",
            });
            return server_1.NextResponse.json({ success: false, error: "Invalid webhook signature" }, { status: 400 });
        }
        const payload = JSON.parse(rawBody);
        const event = payload.event;
        const eventIdHeader = request.headers.get("x-razorpay-event-id");
        const eventKey = eventIdHeader ||
            `evt_${crypto_1.default.createHash("sha256").update(rawBody).digest("hex").slice(0, 24)}`;
        // Idempotent webhook replay guard
        if (db_1.db.hasWebhookEvent(eventKey)) {
            (0, logger_1.logStructured)("info", "payment.webhook.deduplicated", {
                correlationId,
                route: "/api/payment/razorpay/webhook",
                meta: { event, eventKey },
            });
            return server_1.NextResponse.json({
                success: true,
                status: "already_processed",
                deduplicated: true,
                event,
                eventId: eventKey,
            });
        }
        const paymentEntity = payload.payload?.payment?.entity;
        const orderEntity = payload.payload?.order?.entity;
        const refundEntity = payload.payload?.refund?.entity;
        if (event === "payment.captured" || event === "order.paid") {
            const orderId = paymentEntity?.order_id || orderEntity?.id;
            const paymentId = paymentEntity?.id;
            if (orderId || paymentId) {
                db_1.db.markOrderPaid(orderId || "", paymentId);
            }
        }
        else if (event === "payment.failed") {
            const paymentId = paymentEntity?.id;
            const orders = db_1.db.getAllOrders();
            const matchedOrder = orders.find((o) => o.paymentId === paymentId);
            if (matchedOrder && matchedOrder.paymentStatus !== "PAID") {
                matchedOrder.paymentStatus = "PENDING";
            }
        }
        else if (event === "refund.processed") {
            const refundId = refundEntity?.id;
            const allRefunds = db_1.db.getRefunds();
            const matchedRefund = allRefunds.find((r) => r.paymentGatewayRefundId === refundId || r.id === refundId);
            if (matchedRefund) {
                db_1.db.updateRefundStatus(matchedRefund.id, "PROCESSED", undefined, refundId, refundEntity?.arn);
            }
        }
        db_1.db.recordWebhookEvent(eventKey);
        (0, logger_1.logStructured)("info", "payment.webhook.processed", {
            correlationId,
            route: "/api/payment/razorpay/webhook",
            paymentId: paymentEntity?.id,
            meta: { event, eventKey },
        });
        return server_1.NextResponse.json({
            success: true,
            status: "webhook_processed",
            deduplicated: false,
            event,
            eventId: eventKey,
        });
    }
    catch (error) {
        (0, logger_1.logStructured)("error", "payment.webhook.error", {
            correlationId,
            route: "/api/payment/razorpay/webhook",
            err: error,
        });
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
