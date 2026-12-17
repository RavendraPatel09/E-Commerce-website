import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { dispatchOrderNotification } from "@/lib/notifications";
import { createCorrelationId, logStructured } from "@/lib/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const order = db.getOrderById(params.id);
    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const isSellerForOrder =
      session.role === "seller" &&
      session.sellerId &&
      order.items.some((it) => it.sellerId === session.sellerId);

    if (session.role !== "admin" && !isSellerForOrder && order.userId !== session.userId) {
      return NextResponse.json({ success: false, error: "Forbidden: You do not own this order" }, { status: 403 });
    }

    const refunds = db.getRefunds(undefined, order.id);
    return NextResponse.json({ success: true, order, refunds }, { headers: { "x-correlation-id": correlationId } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const correlationId = createCorrelationId(request.headers.get("x-correlation-id"));
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const existing = db.getOrderById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }
    if (session.role === "seller" && !existing.items.some((i) => i.sellerId === session.sellerId)) {
      return NextResponse.json({ success: false, error: "Forbidden: Order does not contain your items" }, { status: 403 });
    }

    const body = await request.json();
    const { status } = body;
    if (!status) {
      return NextResponse.json({ success: false, error: "Status is required" }, { status: 400 });
    }

    const order = db.updateOrderStatus(params.id, status);
    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    if (status === "Shipped" || status === "Delivered") {
      await dispatchOrderNotification({
        eventType: status === "Delivered" ? "ORDER_DELIVERED" : "ORDER_SHIPPED",
        orderId: order.id,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone,
        correlationId: order.correlationId || correlationId,
      });
    }

    logStructured("info", "order.status_updated", {
      correlationId: order.correlationId || correlationId,
      userId: session.userId,
      orderId: order.id,
      meta: { status },
    });

    return NextResponse.json({ success: true, order }, { headers: { "x-correlation-id": correlationId } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
