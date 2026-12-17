import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

interface ProductPageProps {
  params: { id: string };
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = db.getProductById(params.id);
  if (!product) {
    return {
      title: "Product Not Found | BharatKart",
      description: "The requested product could not be found on BharatKart.",
    };
  }

  return {
    title: `${product.title} — Buy Online at Best Price | BharatKart`,
    description: `${product.description.slice(0, 150)} Price: ₹${product.price.toLocaleString("en-IN")}. Fast delivery & GST invoice on BharatKart.`,
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 155),
      images: product.images?.length ? product.images : [product.thumbnail],
      type: "website",
    },
  };
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const product = db.getProductById(params.id);

  if (!product) {
    notFound();
  }

  const similarProducts = db
    .getAllProducts()
    .filter((p) => p.category === product.category && p.id !== product.id);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images?.length ? product.images : [product.thumbnail],
    description: product.description,
    sku: product.variants?.[0]?.sku || product.id,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      url: `${appUrl}/product/${product.id}`,
      priceCurrency: "INR",
      price: product.price,
      availability: product.inStock && product.stockCount > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: product.seller?.name || "BharatKart Partner Seller",
      },
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount || product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ProductDetailClient product={product} similarProducts={similarProducts} />
    </>
  );
}
