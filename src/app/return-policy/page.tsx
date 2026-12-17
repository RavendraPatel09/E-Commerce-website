import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Return, Cancellation & Refund Policy | BharatKart",
  description: "BharatKart 7-day replacement, pre-dispatch order cancellation, and refund-to-source processing timelines.",
};

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-sm p-6 md:p-10 shadow-sm space-y-6 text-gray-800">
      <div className="bg-amber-50 border border-amber-300 text-amber-950 px-4 py-2.5 rounded-sm text-xs font-semibold">
        TEMPLATE LEGAL DOCUMENT — Placeholder Return &amp; Refund Policy provided for demonstration and staging verification.
      </div>

      <header className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900">Return, Cancellation &amp; Refund Policy</h1>
        <p className="text-xs text-gray-600 mt-1">Effective Date: November 2026 • Applicable across BharatKart India</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">1. Pre-Dispatch Order Cancellation</h2>
        <p>
          Orders in <strong>Ordered</strong> or <strong>Order Confirmed</strong> state can be cancelled immediately before seller dispatch from your <Link href="/orders" className="text-[#1b5cd4] underline font-semibold">Order Detail Page</Link>. Reserved inventory is restored immediately and prepaid funds are automatically queued for refund-to-source.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">2. 7-Day Replacement &amp; Return Window</h2>
        <p>
          Delivered electronics, appliances, and fashion items qualify for a 7-day replacement or return window if damaged, defective, wrong variant, or incomplete upon delivery. Submit a return claim directly inside the Order Details page.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">3. Refund-to-Source Timeline</h2>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Step 1 — Refund Requested</strong>: Logged immediately upon cancellation or return claim.</li>
          <li><strong>Step 2 — Pickup &amp; Quality Check</strong>: Courier pickup scheduled within 24–48 hours for delivered returns.</li>
          <li><strong>Step 3 — Gateway Reversal Initiated</strong>: Triggered to original UPI / Card / NetBanking source via Razorpay.</li>
          <li><strong>Step 4 — Credited to Source Account</strong>: Reflects in bank statement with ARN within <strong>3–5 business days</strong>.</li>
        </ul>
      </section>
    </div>
  );
}
