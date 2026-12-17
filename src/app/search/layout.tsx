import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Products | BharatKart",
  description: "Search across smartphones, electronics, fashion, appliances and home furniture on BharatKart.",
};

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
