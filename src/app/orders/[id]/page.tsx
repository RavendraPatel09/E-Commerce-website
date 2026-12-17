import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/utils";
import { OrderActionButtons } from "@/components/orders/OrderActionButtons";
import {
  CheckCircle2,
  Circle,
  MapPin,
  ChevronLeft,
} from "lucide-react";

interface OrderDetailPageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  const order = db.getOrderById(params.id);

  if (!order) {
    notFound();
  }

  const refunds = db.getRefunds(undefined, order.id);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-xs font-bold text-[#1b5cd4] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to My Orders</span>
      </Link>

      {/* Top Banner with Tracking Progress */}
      <div className="bg-white border border-gray-200 rounded-sm p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2 mb-6">
          <div>
            <span className="text-xs text-gray-600">Order ID: </span>
            <strong className="text-sm font-mono text-gray-900 font-bold">{order.id}</strong>
            {order.correlationId && (
              <span className="ml-3 text-[11px] font-mono text-gray-600">
                Ref: {order.correlationId}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded ${
                order.currentStatus === "Cancelled"
                  ? "bg-red-50 text-red-800"
                  : "bg-blue-50 text-[#1b5cd4]"
              }`}
            >
              Status: {order.currentStatus}
            </span>
          </div>
        </div>

        {/* Visual Tracking Progress Timeline */}
        <div className="py-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-6">
            Delivery Timeline
          </h2>

          <div className="relative flex flex-col md:flex-row justify-between gap-6 md:gap-0">
            {order.trackingSteps.map((step, idx) => {
              const isLast = idx === order.trackingSteps.length - 1;
              const statusHierarchy = ["Ordered", "Order Confirmed", "Shipped", "Out For Delivery", "Delivered"];
              const currentIdx = statusHierarchy.indexOf(order.currentStatus);
              const stepIdx = statusHierarchy.indexOf(step.status);
              const isStepCompleted = step.completed || (currentIdx !== -1 && stepIdx !== -1 && stepIdx <= currentIdx);
              const isCancelledStep = step.status === "Cancelled";

              return (
                <div key={idx} className="flex-1 flex md:flex-col items-start md:items-center relative text-left md:text-center group">
                  {!isLast && (
                    <div
                      className={`hidden md:block absolute top-3.5 left-1/2 w-full h-1 -z-0 ${
                        isStepCompleted && (currentIdx > idx || step.completed) ? "bg-emerald-600" : "bg-gray-200"
                      }`}
                    />
                  )}

                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 mr-3 md:mr-0 md:mb-2 ${
                      isCancelledStep
                        ? "bg-red-600 text-white"
                        : isStepCompleted
                        ? "bg-emerald-600 text-white shadow-md ring-4 ring-emerald-50"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {isStepCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="text-xs">
                    <p className={`font-bold ${isStepCompleted ? "text-gray-900" : "text-gray-600"}`}>
                      {step.status}
                    </p>
                    <p className="text-[11px] text-gray-600 mt-0.5">{step.date}</p>
                    <p className="text-[10px] text-gray-600 max-w-[140px] hidden md:block mx-auto mt-0.5">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid: Order Items & Delivery Address */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-sm p-4 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">
            Items in This Order ({order.items.length})
          </h3>

          <div className="space-y-4 divide-y divide-gray-100 text-xs">
            {order.items.map((item, idx) => (
              <div key={idx} className="pt-3 first:pt-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 relative border rounded shrink-0">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="64px"
                      loading="lazy"
                      className="object-contain p-1"
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</h4>
                    <p className="text-gray-600">Seller: {item.sellerName}</p>
                    <p className="text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-sm text-gray-900">
                    {formatINR(item.price * item.quantity)}
                  </p>
                  <span className="text-[#1e7224] font-bold text-[11px]">
                    {item.status || "CONFIRMED"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <OrderActionButtons order={order} refunds={refunds} />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-gray-200 rounded-sm p-4 shadow-sm text-xs space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-gray-600 text-[11px] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#1b5cd4]" /> Delivery Address
            </h4>
            <p className="font-bold text-gray-900 text-sm">{order.shippingAddress.fullName}</p>
            <p className="text-gray-700 leading-relaxed">
              {order.shippingAddress.addressLine}, {order.shippingAddress.locality},{" "}
              {order.shippingAddress.city}, {order.shippingAddress.state} -{" "}
              <strong>{order.shippingAddress.pincode}</strong>
            </p>
            <p className="text-gray-600">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-sm p-4 shadow-sm text-xs space-y-2.5">
            <h4 className="font-bold uppercase tracking-wider text-gray-600 text-[11px]">
              Payment &amp; GST Summary
            </h4>
            <div className="flex justify-between">
              <span className="text-gray-700">Payment Mode</span>
              <span className="font-bold text-gray-900">{order.paymentMethod} ({order.paymentStatus})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.gstSummary && (
              <>
                <div className="flex justify-between text-gray-600">
                  <span>Taxable Value</span>
                  <span>{formatINR(order.gstSummary.taxableValue)}</span>
                </div>
                {order.gstSummary.cgstAmount > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>CGST + SGST</span>
                    <span>{formatINR(order.gstSummary.cgstAmount)} + {formatINR(order.gstSummary.sgstAmount)}</span>
                  </div>
                )}
                {order.gstSummary.igstAmount > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>IGST</span>
                    <span>{formatINR(order.gstSummary.igstAmount)}</span>
                  </div>
                )}
              </>
            )}
            {order.couponDiscount ? (
              <div className="flex justify-between text-[#1e7224]">
                <span>Coupon ({order.couponCode})</span>
                <span>- {formatINR(order.couponDiscount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span className="text-gray-700">Delivery Fee</span>
              <span className="text-[#1e7224] font-bold">
                {order.deliveryFee > 0 ? formatINR(order.deliveryFee) : "FREE"}
              </span>
            </div>
            <div className="border-t border-dashed border-gray-200 pt-2 flex justify-between font-bold text-sm text-gray-900">
              <span>Total Paid</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
