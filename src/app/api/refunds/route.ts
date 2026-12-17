import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { stripHtmlAndScripts } from "@/lib/sanitize";
import { dispatchOrderNotification } from "@/lib/notifications";
import { createCorrelationId } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const { searchParams } = new URL(request.url);
    const sellerId = searchParams.get("sellerId") || undefined;
    const orderId = searchParams.get("orderId") || undefined;

    let refunds = db.getRefunds(session.role === "seller" ? session.sellerId : sellerId, orderId);
    if (session.role === "customer") {
      refunds = refunds.filter((r) => {
        const ord = db.getOrderById(r.orderId);
        return ord && ord.userId === session.userId;
      });
    }

    return NextResponse.json({ success: true, refunds });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const { orderId, productId, reason } = body;
    const cleanReason = stripHtmlAndScripts(reason, 500);

    if (!orderId || !productId || !cleanReason) {
      return NextResponse.json(
        { success: false, error: "orderId, productId, and return reason are required" },
        { status: 400 }
      );
    }

    const order = db.getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }
    if (session.role !== "admin" && order.userId !== session.userId) {
      return NextResponse.json({ success: false, error: "Forbidden: You cannot request return for another user's order" }, { status: 403 });
    }

    const item = order.items.find((i) => i.productId === productId) || order.items[0];
    if (!item) {
      return NextResponse.json({ success: false, error: "Item not found in order" }, { status: 404 });
    }

    const refund = db.createRefund({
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

    await dispatchOrderNotification({
      eventType: "REFUND_INITIATED",
      orderId: order.id,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      totalAmount: refund.amount,
      correlationId: order.correlationId || correlationId,
    });

    return NextResponse.json({ success: true, refund }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const { id, status, rejectionReason } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "Refund id and status are required" },
        { status: 400 }
      );
    }

    const existing = db.getRefunds().find((r) => r.id === id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Refund not found" }, { status: 404 });
    }
    if (session.role === "seller" && existing.sellerId !== session.sellerId) {
      return NextResponse.json({ success: false, error: "Forbidden: Refund belongs to another seller" }, { status: 403 });
    }

    const refund = db.updateRefundStatus(id, status, stripHtmlAndScripts(rejectionReason, 300));
    if (!refund) {
      return NextResponse.json({ success: false, error: "Refund not found" }, { status: 404 });
    }

    const order = db.getOrderById(refund.orderId);
    if (order) {
      const item = order.items.find((i) => i.productId === refund.productId);
      if (item) {
        if (status === "PROCESSED") item.status = "REFUNDED";
        else if (status === "REJECTED") item.status = "DELIVERED";
      }
    }

    return NextResponse.json({ success: true, refund });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
