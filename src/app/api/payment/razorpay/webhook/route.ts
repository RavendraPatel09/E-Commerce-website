import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { createCorrelationId, logStructured } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || "sec_rzp_live_test_90ab38c18204";

    if (!signature) {
      return NextResponse.json({ success: false, error: "Missing x-razorpay-signature header" }, { status: 400 });
    }

    const expectedSignature = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    const expectedBuf = Buffer.from(expectedSignature, "utf-8");
    const sigBuf = Buffer.from(signature, "utf-8");

    if (expectedBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expectedBuf, sigBuf)) {
      logStructured("warn", "payment.webhook.invalid_signature", {
        correlationId,
        route: "/api/payment/razorpay/webhook",
      });
      return NextResponse.json({ success: false, error: "Invalid webhook signature" }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const eventIdHeader = request.headers.get("x-razorpay-event-id");
    const eventKey =
      eventIdHeader ||
      `evt_${crypto.createHash("sha256").update(rawBody).digest("hex").slice(0, 24)}`;

    // Idempotent webhook replay guard
    if (db.hasWebhookEvent(eventKey)) {
      logStructured("info", "payment.webhook.deduplicated", {
        correlationId,
        route: "/api/payment/razorpay/webhook",
        meta: { event, eventKey },
      });
      return NextResponse.json({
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
        db.markOrderPaid(orderId || "", paymentId);
      }
    } else if (event === "payment.failed") {
      const paymentId = paymentEntity?.id;
      const orders = db.getAllOrders();
      const matchedOrder = orders.find((o) => o.paymentId === paymentId);
      if (matchedOrder && matchedOrder.paymentStatus !== "PAID") {
        matchedOrder.paymentStatus = "PENDING";
      }
    } else if (event === "refund.processed") {
      const refundId = refundEntity?.id;
      const allRefunds = db.getRefunds();
      const matchedRefund = allRefunds.find(
        (r) => r.paymentGatewayRefundId === refundId || r.id === refundId
      );
      if (matchedRefund) {
        db.updateRefundStatus(matchedRefund.id, "PROCESSED", undefined, refundId, refundEntity?.arn);
      }
    }

    db.recordWebhookEvent(eventKey);
    logStructured("info", "payment.webhook.processed", {
      correlationId,
      route: "/api/payment/razorpay/webhook",
      paymentId: paymentEntity?.id,
      meta: { event, eventKey },
    });

    return NextResponse.json({
      success: true,
      status: "webhook_processed",
      deduplicated: false,
      event,
      eventId: eventKey,
    });
  } catch (error: any) {
    logStructured("error", "payment.webhook.error", {
      correlationId,
      route: "/api/payment/razorpay/webhook",
      err: error,
    });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
