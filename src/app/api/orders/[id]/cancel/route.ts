import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { dispatchOrderNotification } from "@/lib/notifications";
import { createCorrelationId, logStructured } from "@/lib/logger";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const existing = db.getOrderById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    if (session.role !== "admin" && existing.userId !== session.userId) {
      return NextResponse.json({ success: false, error: "Forbidden: You cannot cancel another customer's order" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const reason = stripHtmlAndScripts(body?.reason, 300) || "Customer requested pre-dispatch cancellation";

    const result = db.cancelOrder(params.id, reason);
    if (!result.success || !result.order) {
      return NextResponse.json({ success: false, error: result.error || "Unable to cancel order" }, { status: 400 });
    }

    await dispatchOrderNotification({
      eventType: "ORDER_CANCELLED",
      orderId: result.order.id,
      customerName: result.order.customerName,
      customerEmail: result.order.customerEmail,
      customerPhone: result.order.customerPhone,
      totalAmount: result.order.totalAmount,
      correlationId: result.order.correlationId || correlationId,
    });

    logStructured("info", "order.cancelled_pre_dispatch", {
      correlationId: result.order.correlationId || correlationId,
      userId: session.userId,
      orderId: result.order.id,
      meta: { reason, refundCreated: !!result.refund },
    });

    return NextResponse.json(
      {
        success: true,
        order: result.order,
        refund: result.refund || null,
        message: result.refund
          ? "Order cancelled & inventory restored. Refund initiated to original payment source (3-5 business days)."
          : "Order cancelled & inventory restored.",
      },
      { headers: { "x-correlation-id": correlationId } }
    );
  } catch (error: any) {
    logStructured("error", "order.cancel.error", { correlationId, orderId: params.id, err: error });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
