"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Order, Refund } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { FileText, RotateCcw, HelpCircle, Check, XCircle, CheckCircle2, Clock } from "lucide-react";

interface OrderActionButtonsProps {
  order: Order;
  refunds?: Refund[];
}

export function OrderActionButtons({ order, refunds: initialRefunds = [] }: OrderActionButtonsProps) {
  const router = useRouter();
  const [downloaded, setDownloaded] = useState(false);
  const [helped, setHelped] = useState(false);

  const [refunds, setRefunds] = useState<Refund[]>(initialRefunds);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("Ordered by mistake / Changing variant");
  const [isCancelling, setIsCancelling] = useState(false);

  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState("Product size/spec mismatch or damaged outer seal");
  const [isReturning, setIsReturning] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const canCancelPreDispatch = ["Ordered", "Order Confirmed"].includes(order.currentStatus);
  const canRequestReturn = order.currentStatus === "Delivered" && refunds.length === 0;

  const handleDownloadInvoice = () => {
    setDownloaded(true);
    const gst = order.gstSummary;
    const itemLines = order.items
      .map(
        (it, i) =>
          `${i + 1}. ${it.title} (Qty: ${it.quantity}) | Seller: ${it.sellerName} (${it.sellerState || "Karnataka"}) -> ${formatINR(
            it.price * it.quantity
          )}`
      )
      .join("\n");

    const taxSection = gst
      ? gst.taxType === "CGST_SGST"
        ? `   Taxable Value: ${formatINR(gst.taxableValue)}\n   CGST (Intra-State): ${formatINR(
            gst.cgstAmount
          )}\n   SGST (Intra-State): ${formatINR(gst.sgstAmount)}\n   Total Tax: ${formatINR(gst.totalTaxAmount)}`
        : `   Taxable Value: ${formatINR(gst.taxableValue)}\n   IGST (Inter-State): ${formatINR(
            gst.igstAmount
          )}\n   Total Tax: ${formatINR(gst.totalTaxAmount)}`
      : "   Taxable Value & GST: Included in MRP";

    const invoiceContent = `===============================================================
              TAX INVOICE / CASH MEMO
              BHARATKART E-COMMERCE PRIVATE LIMITED
     GSTIN: 29AABCB1234F1Z6 | CIN: U51109KA2012PTC066107
===============================================================
Order Reference: ${order.id}
Correlation ID: ${order.correlationId || "N/A"}
Invoice Date: ${new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}

Billing & Shipping Address:
${order.shippingAddress.fullName}
${order.shippingAddress.addressLine}, ${order.shippingAddress.locality}
${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
Phone: ${order.shippingAddress.phone}

Line Items:
${itemLines}

Tax Breakdown (Buyer State: ${order.shippingAddress.state}):
${taxSection}
   Delivery Charges: ${order.deliveryFee > 0 ? formatINR(order.deliveryFee) : "FREE"}
   Total Payable: ${formatINR(order.totalAmount)}

Payment Method: ${order.paymentMethod} (${order.paymentStatus})
Order Status: ${order.currentStatus}

This is a digitally generated tax invoice authorized by BharatKart.
===============================================================`;
    const blob = new Blob([invoiceContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Tax_Invoice_${order.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setTimeout(() => setDownloaded(false), 4000);
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    setActionMessage("");
    setIsCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionError(data.error || "Failed to cancel order");
      } else {
        setShowCancelModal(false);
        setActionMessage(data.message || "Order cancelled successfully.");
        if (data.refund) {
          setRefunds((prev) => [data.refund, ...prev]);
        }
        router.refresh();
      }
    } catch {
      setActionError("Network error cancelling order");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError("");
    setActionMessage("");
    setIsReturning(true);
    try {
      const firstItem = order.items[0];
      const res = await fetch("/api/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          orderId: order.id,
          productId: firstItem.productId,
          reason: returnReason,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setActionError(data.error || "Failed to submit return request");
      } else {
        setShowReturnModal(false);
        setRefunds((prev) => [data.refund, ...prev]);
        setActionMessage("Return & refund-to-source request submitted.");
        router.refresh();
      }
    } catch {
      setActionError("Network error submitting return request");
    } finally {
      setIsReturning(false);
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t border-gray-100">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleDownloadInvoice}
          className="border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs py-2 px-4 rounded-sm flex items-center gap-1.5 transition-colors"
        >
          {downloaded ? <Check className="w-4 h-4 text-[#1e7224]" /> : <FileText className="w-4 h-4 text-blue-700" />}
          <span>{downloaded ? "Invoice Downloaded" : "Download GST Tax Invoice"}</span>
        </button>

        {canCancelPreDispatch && (
          <button
            type="button"
            onClick={() => setShowCancelModal((v) => !v)}
            className="border border-red-300 bg-red-50 hover:bg-red-100 text-red-800 font-bold text-xs py-2 px-4 rounded-sm flex items-center gap-1.5 transition-colors"
          >
            <XCircle className="w-4 h-4" />
            <span>Cancel Order (Pre-Dispatch)</span>
          </button>
        )}

        {canRequestReturn && (
          <button
            type="button"
            onClick={() => setShowReturnModal((v) => !v)}
            className="border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs py-2 px-4 rounded-sm flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-orange-700" />
            <span>Request Return &amp; Refund</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setHelped(true);
            setActionMessage(`Support Ticket logged for ${order.id} (Correlation: ${order.correlationId || order.id}).`);
          }}
          className="border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs py-2 px-4 rounded-sm flex items-center gap-1.5 transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-purple-700" />
          <span>{helped ? "Support Ticket Logged" : "Need Help?"}</span>
        </button>
      </div>

      {actionMessage && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-2 rounded text-xs font-semibold">
          {actionMessage}
        </div>
      )}
      {actionError && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded text-xs font-semibold">
          {actionError}
        </div>
      )}

      {/* Pre-Dispatch Cancellation Form */}
      {showCancelModal && (
        <form onSubmit={handleConfirmCancel} className="bg-red-50/70 border border-red-200 rounded p-4 space-y-3 text-xs">
          <p className="font-bold text-red-900">Confirm Pre-Dispatch Cancellation</p>
          <div>
            <label htmlFor="cancel-reason" className="block font-semibold text-gray-700 mb-1">
              Cancellation Reason
            </label>
            <input
              id="cancel-reason"
              type="text"
              required
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded bg-white text-gray-900"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isCancelling}
              className="bg-red-700 hover:bg-red-800 text-white font-bold px-4 py-2 rounded-sm"
            >
              {isCancelling ? "Cancelling..." : "Confirm Cancel Order"}
            </button>
            <button
              type="button"
              onClick={() => setShowCancelModal(false)}
              className="px-4 py-2 border border-gray-300 bg-white rounded-sm font-semibold text-gray-700"
            >
              Keep Order
            </button>
          </div>
        </form>
      )}

      {/* Return Request Form */}
      {showReturnModal && (
        <form onSubmit={handleSubmitReturn} className="bg-orange-50/70 border border-orange-200 rounded p-4 space-y-3 text-xs">
          <p className="font-bold text-gray-900">Request Return &amp; Refund to Original Payment Source</p>
          <div>
            <label htmlFor="return-reason" className="block font-semibold text-gray-700 mb-1">
              Reason for Return
            </label>
            <input
              id="return-reason"
              type="text"
              required
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded bg-white text-gray-900"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isReturning}
              className="bg-[#c94100] hover:bg-[#b03800] text-white font-bold px-4 py-2 rounded-sm"
            >
              {isReturning ? "Submitting..." : "Submit Return Request"}
            </button>
            <button
              type="button"
              onClick={() => setShowReturnModal(false)}
              className="px-4 py-2 border border-gray-300 bg-white rounded-sm font-semibold text-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Refund-to-Source Timeline Display */}
      {refunds.length > 0 && (
        <div className="bg-blue-50/50 border border-blue-200 rounded-sm p-4 space-y-3">
          {refunds.map((ref) => (
            <div key={ref.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 pb-2 text-xs">
                <div>
                  <span className="font-bold text-gray-900">Refund-to-Source Tracker ({ref.id})</span>
                  <span className="ml-2 text-gray-600">• {ref.refundMethod || `Original Source (${order.paymentMethod})`}</span>
                </div>
                <span className="font-extrabold text-[#1e7224]">
                  {formatINR(ref.amount)} ({ref.status})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-[11px]">
                {(ref.timeline || []).map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    {step.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#1e7224] shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className={`font-bold ${step.completed ? "text-gray-900" : "text-gray-600"}`}>{step.stage}</p>
                      <p className="text-gray-600">{step.date}</p>
                      <p className="text-gray-600 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              {ref.arn && (
                <p className="text-[11px] font-mono text-gray-700">
                  Bank ARN: <strong>{ref.arn}</strong> | Gateway Refund ID: {ref.paymentGatewayRefundId}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
