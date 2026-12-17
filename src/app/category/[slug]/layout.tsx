import type { Metadata } from "next";
import { db } from "@/lib/db";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const cat = db.getCategoryBySlug(params.slug);
  const name = cat?.name || params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: `${name} Store — Best Deals & Offers Online | BharatKart`,
    description: `Shop authentic ${name} products on BharatKart with instant discounts, verified sellers, and fast delivery across India.`,
  };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
