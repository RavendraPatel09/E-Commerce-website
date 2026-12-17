import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | BharatKart",
  description: "BharatKart Marketplace Terms of Use, Buyer & Seller Obligations, Payments, and Dispute Resolution.",
};

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-sm p-6 md:p-10 shadow-sm space-y-6 text-gray-800">
      <div className="bg-amber-50 border border-amber-300 text-amber-950 px-4 py-2.5 rounded-sm text-xs font-semibold">
        TEMPLATE LEGAL DOCUMENT — Placeholder Terms of Service provided for demonstration and staging verification. Replace with counsel-reviewed text prior to commercial launch.
      </div>

      <header className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900">Terms of Service</h1>
        <p className="text-xs text-gray-600 mt-1">Effective Date: November 2026 • BharatKart Internet Private Limited</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">1. Electronic Record &amp; Platform Role</h2>
        <p>
          This document is an electronic record under the Information Technology Act, 2000 and applicable rules. BharatKart operates an online multi-vendor marketplace connecting buyers with independent verified third-party sellers across India.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">2. Account Security &amp; Eligibility</h2>
        <p>
          Use of the platform is available only to persons competent to contract under the Indian Contract Act, 1872. You are responsible for safeguarding OTP credentials and active sessions. Unauthorized automated credential stuffing or scraping triggers rate limiting and temporary lockout.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">3. Pricing, Taxes (GST), and Multi-Seller Fulfillment</h2>
        <p>
          All product prices displayed in Indian Rupees (INR) are authoritative catalog prices inclusive of applicable GST (split into CGST+SGST for intra-state supply or IGST for inter-state supply based on buyer shipping state and seller pickup state). Items sold by distinct sellers ship as independent fulfillment shipments with per-seller shipping fees and ETAs.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">4. Pre-Dispatch Cancellation &amp; Payments</h2>
        <p>
          Orders may be cancelled prior to seller dispatch directly from <Link href="/orders" className="text-[#1b5cd4] underline font-semibold">My Orders</Link>. Online payments processed via Razorpay undergo server-side cryptographic signature verification. See our <Link href="/return-policy" className="text-[#1b5cd4] underline font-semibold">Return &amp; Refund Policy</Link> for refund timelines.
        </p>
      </section>

      <section id="grievance" className="space-y-2 text-sm leading-relaxed border-t border-gray-200 pt-4">
        <h2 className="text-base font-bold text-gray-900">5. Grievance Officer (Consumer Protection E-Commerce Rules)</h2>
        <p>
          Grievance Officer: Legal &amp; Compliance Desk, BharatKart Internet Private Limited, Outer Ring Road, Bengaluru 560103, Karnataka. Email: grievance-template@bharatkart.com.
        </p>
      </section>
    </div>
  );
}
