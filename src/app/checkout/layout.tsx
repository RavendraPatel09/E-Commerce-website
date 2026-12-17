import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure Checkout | BharatKart",
  description: "Complete your order securely via UPI, Cards, NetBanking, Razorpay or Cash on Delivery.",
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
