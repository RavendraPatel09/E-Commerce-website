import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart | BharatKart",
  description: "Review your BharatKart shopping bag, multi-seller delivery ETAs, and apply coupons.",
  robots: { index: false, follow: false },
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
