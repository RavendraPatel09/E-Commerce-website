"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { ShieldCheck, Tag, X, Truck } from "lucide-react";

export function PriceDetailsCard() {
  const {
    totalItems,
    originalTotal,
    totalDiscount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    shippingPlan,
    deliveryFee,
    finalTotal,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponError("");
    setCouponSuccess("");
    setIsApplying(true);

    const res = await applyCoupon(couponInput.trim());
    setIsApplying(false);

    if (res.success) {
      setCouponSuccess(`Coupon ${couponInput.toUpperCase()} applied!`);
      setCouponInput("");
    } else {
      setCouponError(res.message || "Failed to apply coupon");
    }
  };

  const netSavings = totalDiscount + (appliedCoupon?.discount || 0);

  return (
    <div className="w-full bg-white border border-gray-200 rounded-sm overflow-hidden text-gray-800 shadow-sm">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
          Price Details
        </h2>
      </div>

      <div className="p-4 space-y-3.5 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-700">Price ({totalItems} {totalItems === 1 ? "item" : "items"})</span>
          <span className="font-medium">{formatINR(originalTotal)}</span>
        </div>

        <div className="flex justify-between text-[#1e7224]">
          <span>Discount</span>
          <span className="font-semibold">- {formatINR(totalDiscount)}</span>
        </div>

        {appliedCoupon && (
          <div className="flex justify-between items-center text-[#1e7224]">
            <div className="flex items-center gap-1.5">
              <span>Coupon ({appliedCoupon.code})</span>
              <button
                type="button"
                onClick={removeCoupon}
                aria-label="Remove active coupon"
                className="text-gray-600 hover:text-red-700 p-0.5"
                title="Remove coupon"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="font-semibold">- {formatINR(appliedCoupon.discount)}</span>
          </div>
        )}

        {/* Multi-Seller Split Delivery Charges */}
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <span className="text-gray-700">
              Delivery ({shippingPlan.sellerCount || 1} {shippingPlan.sellerCount === 1 ? "shipment" : "seller shipments"})
            </span>
            {deliveryFee === 0 ? (
              <span className="text-[#1e7224] font-bold">FREE</span>
            ) : (
              <span className="font-bold text-gray-900">{formatINR(deliveryFee)}</span>
            )}
          </div>

          {shippingPlan.shipments.length > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded p-2 space-y-1 text-[11px] text-gray-700">
              {shippingPlan.shipments.map((s) => (
                <div key={s.sellerId} className="flex items-center justify-between gap-2">
                  <span className="truncate flex items-center gap-1">
                    <Truck className="w-3 h-3 text-blue-700 shrink-0" />
                    {s.sellerName} ({s.estimatedDeliveryDate})
                  </span>
                  <span className={`font-bold shrink-0 ${s.shippingFee === 0 ? "text-[#1e7224]" : "text-gray-900"}`}>
                    {s.shippingFee === 0 ? "FREE" : formatINR(s.shippingFee)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-dashed border-gray-300 pt-3 flex justify-between text-base font-extrabold text-gray-900">
          <span>Total Amount</span>
          <span>{formatINR(finalTotal)}</span>
        </div>

        <p className="text-[11px] text-gray-600">
          Includes GST (CGST+SGST for intra-state or IGST for inter-state sellers).
        </p>

        {netSavings > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-sm p-2 text-xs font-bold text-[#1e7224] text-center">
            You will save {formatINR(netSavings)} on this order!
          </div>
        )}
      </div>

      {/* Coupon Application Box */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <label htmlFor="cart-coupon-input" className="flex items-center gap-1 text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
          <Tag className="w-3.5 h-3.5 text-blue-700" /> Apply Coupon
        </label>

        <form onSubmit={handleApplyCoupon} className="flex gap-2">
          <input
            id="cart-coupon-input"
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
            placeholder="e.g. WELCOME200, FESTIVE10"
            className="flex-1 p-2 border border-gray-300 rounded text-xs font-mono font-bold uppercase focus:outline-none focus:border-blue-700 text-gray-900"
          />
          <button
            type="submit"
            disabled={isApplying || !couponInput.trim()}
            className="bg-[#1b5cd4] hover:bg-blue-800 disabled:opacity-40 text-white font-bold text-xs px-4 py-2 rounded transition-colors"
          >
            {isApplying ? "..." : "Apply"}
          </button>
        </form>

        {couponError && <p role="alert" className="text-[11px] text-red-700 mt-1.5 font-semibold">{couponError}</p>}
        {couponSuccess && <p className="text-[11px] text-[#1e7224] mt-1.5 font-bold">{couponSuccess}</p>}
      </div>

      <div className="p-3 bg-gray-100/60 border-t border-gray-200 flex items-center justify-center gap-2 text-xs text-gray-700 font-medium">
        <ShieldCheck className="w-4 h-4 text-gray-600" />
        <span>Safe and Secure Payments. 100% Authentic products.</span>
      </div>
    </div>
  );
}
