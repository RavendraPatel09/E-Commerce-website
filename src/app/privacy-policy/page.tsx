import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | BharatKart",
  description: "BharatKart Privacy Policy explaining data collection, payment security, PII masking, and user privacy rights.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-sm p-6 md:p-10 shadow-sm space-y-6 text-gray-800">
      <div className="bg-amber-50 border border-amber-300 text-amber-950 px-4 py-2.5 rounded-sm text-xs font-semibold">
        TEMPLATE LEGAL DOCUMENT — Placeholder Privacy Policy provided for demonstration and staging verification. Review for DPDP Act 2023 compliance before live launch.
      </div>

      <header className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900">Privacy Policy</h1>
        <p className="text-xs text-gray-600 mt-1">Last Updated: November 2026 • BharatKart Internet Private Limited</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">1. Information We Collect</h2>
        <p>
          We collect contact details (name, email, phone), delivery addresses with PIN codes for logistics routing, order history, and seller KYC metadata (GSTIN, PAN, bank account identifiers) strictly necessary to fulfill orders and settle vendor payouts.
        </p>
      </section>

      <section id="security" className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">2. Payment &amp; Financial Data Protection</h2>
        <p>
          Card and UPI credentials are tokenized by PCI-DSS compliant payment gateway partners (Razorpay). BharatKart stores only gateway transaction references and applies regulatory masking to seller bank accounts, PAN, GSTIN, and phone numbers in administrative views.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">3. Session Security &amp; Cookies</h2>
        <p>
          Authentication tokens are stored in HTTP-only HMAC-signed cookies to protect against cross-site scripting (XSS) token theft. Cart preferences are persisted locally in your browser storage for continuity across browsing sessions.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed">
        <h2 className="text-base font-bold text-gray-900">4. Retention &amp; Deletion Requests</h2>
        <p>
          Tax invoices and financial ledger entries are retained per Indian statutory GST and accounting laws. Customers may request account data review or deletion via privacy-template@bharatkart.com.
        </p>
      </section>
    </div>
  );
}
