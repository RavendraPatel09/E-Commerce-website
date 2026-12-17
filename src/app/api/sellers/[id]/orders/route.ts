import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { dispatchOrderNotification } from "@/lib/notifications";
import { createCorrelationId, logStructured } from "@/lib/logger";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    if (session.role === "seller" && session.sellerId !== params.id) {
      return NextResponse.json({ success: false, error: "Forbidden: Cannot inspect another seller's orders" }, { status: 403 });
    }

    const seller = db.getSellerById(params.id);
    if (!seller) {
      return NextResponse.json({ success: false, error: "Seller not found" }, { status: 404 });
    }

    const sellerOrders = db.getSellerOrders(params.id);
    return NextResponse.json({
      success: true,
      orders: sellerOrders,
      totalOrders: sellerOrders.length,
    });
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

    if (session.role === "seller" && session.sellerId !== params.id) {
      return NextResponse.json({ success: false, error: "Forbidden: Cannot modify another seller's orders" }, { status: 403 });
    }

    const body = await request.json();
    const { orderId, productId, status, trackingNumber, courierPartner } = body;

    if (!orderId || !productId || !status) {
      return NextResponse.json(
        { success: false, error: "orderId, productId, and status are required" },
        { status: 400 }
      );
    }

    const cleanTracking = stripHtmlAndScripts(trackingNumber, 64) || undefined;
    const cleanCourier = stripHtmlAndScripts(courierPartner, 64) || undefined;

    const updated = db.updateOrderItemStatus(
      orderId,
      productId,
      status,
      cleanTracking,
      cleanCourier
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Could not update order item. Check orderId and productId." },
        { status: 404 }
      );
    }

    const order = db.getOrderById(orderId);
    if (order && (status === "SHIPPED" || status === "DELIVERED")) {
      await dispatchOrderNotification({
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

    logStructured("info", "seller.order_item.updated", {
      correlationId: order?.correlationId || correlationId,
      orderId,
      userId: session.userId,
      meta: { sellerId: params.id, productId, status, trackingNumber: cleanTracking },
    });

    return NextResponse.json({ success: true, order }, { headers: { "x-correlation-id": correlationId } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
