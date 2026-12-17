"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/utils";
import { calculateGstSplit } from "@/lib/gst";
import { PaymentMethods } from "./PaymentMethods";
import confetti from "canvas-confetti";
import {
  Plus,
  Truck,
  AlertTriangle,
  Store,
  LogIn,
} from "lucide-react";

export function CheckoutForm() {
  const router = useRouter();
  const { cartItems, appliedCoupon, finalTotal, shippingPlan, clearCart } = useCart();
  const {
    user,
    isAuthenticated,
    isLoadingAuth,
    sessionExpired,
    setIsLoginModalOpen,
    markSessionExpired,
    addresses,
    addAddress,
    selectedAddress,
    setSelectedAddress,
  } = useAuth();

  const [activeStep, setActiveStep] = useState<number>(2);
  const [isAddingNewAddr, setIsAddingNewAddr] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const [newAddrForm, setNewAddrForm] = useState({
    fullName: user?.name || "",
    phone: "9876543210",
    pincode: "560001",
    locality: "Indiranagar, 100ft Road",
    addressLine: "Flat 402, Skyline Residency",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "Near Metro",
    type: "HOME" as "HOME" | "WORK",
  });

  const gstPreview = useMemo(() => {
    const buyerState = selectedAddress?.state || "Karnataka";
    let cgst = 0;
    let sgst = 0;
    let igst = 0;
    let taxable = 0;
    for (const item of cartItems) {
      const sellerState = item.product.seller?.state || "Karnataka";
      const split = calculateGstSplit({
        amountInclusiveOfTax: item.selectedPrice * item.quantity,
        buyerState,
        sellerState,
        category: item.product.category,
      });
      taxable += split.taxableValue;
      cgst += split.cgstAmount;
      sgst += split.sgstAmount;
      igst += split.igstAmount;
    }
    const r2 = (n: number) => Math.round(n * 100) / 100;
    return {
      buyerState,
      taxableValue: r2(taxable),
      cgstAmount: r2(cgst),
      sgstAmount: r2(sgst),
      igstAmount: r2(igst),
      totalTax: r2(cgst + sgst + igst),
    };
  }, [cartItems, selectedAddress?.state]);

  const handleCreateNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addAddress({
      ...newAddrForm,
      isDefault: true,
    });
    setSelectedAddress(created);
    setIsAddingNewAddr(false);
  };

  const handlePlaceOrder = async () => {
    setCheckoutError("");
    if (!isAuthenticated || !user) {
      markSessionExpired();
      setIsLoginModalOpen(true);
      return;
    }
    if (!selectedAddress) {
      setCheckoutError("Please select a delivery address");
      return;
    }
    if (cartItems.length === 0) {
      setCheckoutError("Your cart is empty");
      return;
    }

    setIsProcessingOrder(true);

    try {
      let rzpPayload: any = {};

      if (paymentMethod === "RAZORPAY") {
        const rzpOrderRes = await fetch("/api/payment/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: finalTotal }),
        });
        const rzpOrder = await rzpOrderRes.json();
        if (!rzpOrder.success || !rzpOrder.orderId) {
          throw new Error(rzpOrder.error || "Failed to initialize Razorpay payment order");
        }

        const paymentId = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

        const tokenRes = await fetch("/api/payment/razorpay/test-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            orderId: rzpOrder.orderId,
            paymentId,
          }),
        });
        if (tokenRes.status === 401) {
          markSessionExpired();
          setIsLoginModalOpen(true);
          return;
        }
        const tokenData = await tokenRes.json();
        if (!tokenData.success || !tokenData.signature) {
          throw new Error(tokenData.error || "Failed to authorize Razorpay payment token");
        }

        rzpPayload = {
          razorpayOrderId: rzpOrder.orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: tokenData.signature,
        };
      }

      const orderPayload = {
        customerName: selectedAddress.fullName,
        customerEmail: user.email,
        customerPhone: selectedAddress.phone,
        items: cartItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          variantName: item.variantName,
          quantity: item.quantity,
        })),
        shippingAddress: selectedAddress,
        paymentMethod,
        couponCode: appliedCoupon?.code,
        ...rzpPayload,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(orderPayload),
      });

      if (res.status === 401) {
        markSessionExpired();
        setIsLoginModalOpen(true);
        return;
      }

      const data = await res.json();

      if (data.success && data.order) {
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}

        clearCart();
        router.push(`/order-success/${data.order.id}`);
      } else {
        setCheckoutError(data.error || "Order placement failed. Please try again.");
      }
    } catch (err: any) {
      setCheckoutError(err.message || "Network error while placing order.");
    } finally {
      setIsProcessingOrder(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Graceful Session Expiry / Re-Auth Guard (Preserves Cart & Addresses) */}
      {!isLoadingAuth && (!isAuthenticated || sessionExpired) && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-300 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">
                {sessionExpired ? "Session Expired — Please Re-authenticate" : "Sign In Required to Complete Checkout"}
              </p>
              <p className="text-amber-900 mt-0.5">
                Your shopping cart ({cartItems.length} item{cartItems.length === 1 ? "" : "s"}) and saved delivery addresses are preserved safely.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsLoginModalOpen(true)}
            className="bg-[#1b5cd4] hover:bg-blue-800 text-white font-bold text-xs px-5 py-2.5 rounded-sm flex items-center gap-1.5 shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Continue</span>
          </button>
        </div>
      )}

      {checkoutError && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-sm text-xs font-semibold">
          {checkoutError}
        </div>
      )}

      {/* ================= STEP 1: LOGIN ================= */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden shadow-sm">
        <div className="p-4 flex items-center justify-between bg-white border-b border-gray-100">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 bg-[#1b5cd4] text-white rounded-sm text-xs font-bold flex items-center justify-center">
              1
            </span>
            <div>
              <span className="text-xs font-bold text-gray-600 uppercase tracking-wider block">
                LOGIN
              </span>
              <span className="text-sm font-semibold text-gray-900">
                {user ? `${user.name} (${user.phone})` : "Authentication Required"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsLoginModalOpen(true)}
            className="text-xs font-bold text-[#1b5cd4] uppercase hover:underline"
          >
            {user ? "Switch Account" : "Sign In"}
          </button>
        </div>
      </div>

      {/* ================= STEP 2: DELIVERY ADDRESS ================= */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden shadow-sm">
        <div
          onClick={() => setActiveStep(2)}
          className={`p-4 flex items-center justify-between cursor-pointer ${
            activeStep === 2 ? "bg-[#1b5cd4] text-white" : "bg-white text-gray-900 border-b border-gray-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-sm text-xs font-bold flex items-center justify-center ${
                activeStep === 2 ? "bg-white text-[#1b5cd4]" : "bg-gray-100 text-gray-800"
              }`}
            >
              2
            </span>
            <span className="text-sm font-bold uppercase tracking-wider">
              DELIVERY ADDRESS
            </span>
          </div>

          {activeStep !== 2 && selectedAddress && (
            <span className="text-xs text-gray-600 font-medium truncate max-w-xs">
              {selectedAddress.fullName}, {selectedAddress.pincode}
            </span>
          )}
        </div>

        {activeStep === 2 && (
          <div className="p-4 space-y-4 text-xs">
            <div className="space-y-3">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                const radioId = `address-radio-${addr.id}`;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={`p-4 border rounded-sm cursor-pointer transition-all ${
                      isSelected ? "border-blue-700 bg-blue-50/20" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <label htmlFor={radioId} className="flex items-center gap-2 cursor-pointer">
                        <input
                          id={radioId}
                          type="radio"
                          name="addressRadio"
                          checked={isSelected}
                          aria-label={`Deliver to ${addr.fullName}, ${addr.city} ${addr.pincode}`}
                          onChange={() => setSelectedAddress(addr)}
                          className="w-4 h-4 text-blue-700 cursor-pointer"
                        />
                        <span className="font-bold text-sm text-gray-900">{addr.fullName}</span>
                        <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                          {addr.type}
                        </span>
                        <span className="font-bold text-gray-800 ml-2">{addr.phone}</span>
                      </label>
                    </div>

                    <div className="pl-6 pt-1 text-gray-700 leading-relaxed">
                      <p>{addr.addressLine}, {addr.locality}</p>
                      <p>{addr.city}, {addr.state} - <strong className="text-gray-900">{addr.pincode}</strong></p>
                      {addr.landmark && <p className="text-gray-600">Landmark: {addr.landmark}</p>}
                    </div>

                    {isSelected && (
                      <div className="pl-6 pt-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveStep(3);
                          }}
                          className="bg-[#c94100] hover:bg-[#b03800] text-white font-bold text-xs py-2 px-6 rounded-sm uppercase tracking-wide shadow-sm"
                        >
                          Deliver Here
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!isAddingNewAddr ? (
              <button
                type="button"
                onClick={() => setIsAddingNewAddr(true)}
                className="w-full py-3 border border-dashed border-blue-700 rounded text-blue-700 font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add a New Delivery Address</span>
              </button>
            ) : (
              <form onSubmit={handleCreateNewAddress} className="p-4 border border-blue-200 bg-gray-50 rounded-sm space-y-3">
                <h4 className="font-bold text-gray-900 uppercase tracking-wider text-xs">
                  Enter New Address
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="addr-fullname" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Full Name</label>
                    <input
                      id="addr-fullname"
                      type="text"
                      required
                      value={newAddrForm.fullName}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, fullName: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-phone" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">10-Digit Mobile Number</label>
                    <input
                      id="addr-phone"
                      type="text"
                      required
                      value={newAddrForm.phone}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, phone: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-pincode" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Pincode</label>
                    <input
                      id="addr-pincode"
                      type="text"
                      required
                      maxLength={6}
                      value={newAddrForm.pincode}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, pincode: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-locality" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Locality</label>
                    <input
                      id="addr-locality"
                      type="text"
                      required
                      value={newAddrForm.locality}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, locality: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="addr-line" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Address (Area and Street)</label>
                  <textarea
                    id="addr-line"
                    required
                    rows={2}
                    value={newAddrForm.addressLine}
                    onChange={(e) => setNewAddrForm({ ...newAddrForm, addressLine: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="addr-city" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">City / District</label>
                    <input
                      id="addr-city"
                      type="text"
                      required
                      value={newAddrForm.city}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, city: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="addr-state" className="block text-[11px] font-bold text-gray-700 uppercase mb-1">State</label>
                    <input
                      id="addr-state"
                      type="text"
                      required
                      value={newAddrForm.state}
                      onChange={(e) => setNewAddrForm({ ...newAddrForm, state: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded text-xs focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button
                    type="submit"
                    className="bg-[#1b5cd4] hover:bg-blue-800 text-white font-bold text-xs py-2 px-5 rounded-sm uppercase tracking-wide"
                  >
                    Save &amp; Deliver Here
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingNewAddr(false)}
                    className="text-gray-700 font-bold text-xs hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* ================= STEP 3: ORDER SUMMARY (MULTI-SELLER SPLIT + GST) ================= */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden shadow-sm">
        <div
          onClick={() => setActiveStep(3)}
          className={`p-4 flex items-center justify-between cursor-pointer ${
            activeStep === 3 ? "bg-[#1b5cd4] text-white" : "bg-white text-gray-900 border-b border-gray-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-sm text-xs font-bold flex items-center justify-center ${
                activeStep === 3 ? "bg-white text-[#1b5cd4]" : "bg-gray-100 text-gray-800"
              }`}
            >
              3
            </span>
            <span className="text-sm font-bold uppercase tracking-wider">
              ORDER SUMMARY ({shippingPlan.sellerCount || 1} {shippingPlan.sellerCount === 1 ? "SELLER SHIPMENT" : "SELLER SHIPMENTS"})
            </span>
          </div>

          {activeStep !== 3 && (
            <span className="text-xs text-gray-600 font-medium">
              {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
            </span>
          )}
        </div>

        {activeStep === 3 && (
          <div className="p-4 space-y-4 text-xs">
            {/* Group by Seller Shipment */}
            {shippingPlan.shipments.map((shipment, sIdx) => {
              const sellerItems = cartItems.filter(
                (ci) => (ci.product.seller?.id || ci.product.sellerId || "seller-retailnet") === shipment.sellerId
              );
              return (
                <div key={shipment.sellerId} className="border border-gray-200 rounded-sm overflow-hidden">
                  <div className="bg-gray-50 px-3.5 py-2 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-gray-800">
                      <Store className="w-3.5 h-3.5 text-[#1b5cd4]" />
                      <span>Shipment {sIdx + 1}: {shipment.sellerName} ({shipment.sellerState})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-700 flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-emerald-700" />
                        Est. Delivery: <strong>{shipment.estimatedDeliveryDate}</strong>
                      </span>
                      <span className={`font-bold ${shipment.shippingFee === 0 ? "text-[#1e7224]" : "text-gray-900"}`}>
                        {shipment.shippingFee === 0 ? "FREE Shipping" : `Shipping: ${formatINR(shipment.shippingFee)}`}
                      </span>
                    </div>
                  </div>
                  <div className="divide-y divide-gray-100 px-3.5">
                    {sellerItems.map((item) => (
                      <div key={`${item.productId}-${item.variantId || "d"}`} className="py-3 flex gap-4 items-center justify-between">
                        <div className="flex gap-3 items-center">
                          <div className="w-16 h-16 relative border border-gray-100 rounded p-1 shrink-0">
                            <Image
                              src={item.product.thumbnail}
                              alt={item.product.title}
                              fill
                              sizes="64px"
                              loading="lazy"
                              className="object-contain"
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 line-clamp-1">{item.product.title}</h4>
                            {item.variantName && <p className="text-gray-600">Variant: {item.variantName}</p>}
                            <p className="text-gray-600">Qty: {item.quantity}</p>
                            <p className="font-extrabold text-sm text-gray-900 mt-0.5">
                              {formatINR(item.selectedPrice * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* GST Split Preview */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-sm p-3 text-xs space-y-1 text-gray-700">
              <p className="font-bold text-gray-900">Tax Breakdown (Destination: {gstPreview.buyerState})</p>
              <div className="flex flex-wrap gap-4">
                <span>Taxable Value: <strong>{formatINR(gstPreview.taxableValue)}</strong></span>
                {gstPreview.cgstAmount > 0 && (
                  <span>CGST: <strong>{formatINR(gstPreview.cgstAmount)}</strong> + SGST: <strong>{formatINR(gstPreview.sgstAmount)}</strong></span>
                )}
                {gstPreview.igstAmount > 0 && (
                  <span>IGST: <strong>{formatINR(gstPreview.igstAmount)}</strong></span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
              <span className="text-gray-700">
                Order confirmation email &amp; SMS will be sent to <strong>{user?.email || "your registered email"}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="bg-[#c94100] hover:bg-[#b03800] text-white font-extrabold text-xs py-3 px-8 rounded-sm uppercase tracking-wide shadow-sm shrink-0"
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= STEP 4: PAYMENT OPTIONS ================= */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden shadow-sm">
        <div
          onClick={() => setActiveStep(4)}
          className={`p-4 flex items-center justify-between cursor-pointer ${
            activeStep === 4 ? "bg-[#1b5cd4] text-white" : "bg-white text-gray-900"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-sm text-xs font-bold flex items-center justify-center ${
                activeStep === 4 ? "bg-white text-[#1b5cd4]" : "bg-gray-100 text-gray-800"
              }`}
            >
              4
            </span>
            <span className="text-sm font-bold uppercase tracking-wider">
              PAYMENT OPTIONS
            </span>
          </div>
        </div>

        {activeStep === 4 && (
          <div className="p-4">
            <PaymentMethods
              totalAmount={finalTotal}
              selectedMethod={paymentMethod}
              onSelectMethod={setPaymentMethod}
              onPlaceOrder={handlePlaceOrder}
              isProcessing={isProcessingOrder}
            />
          </div>
        )}
      </div>
    </div>
  );
}
