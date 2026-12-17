import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const rawBase = (process.env.NEXT_PUBLIC_APP_URL || "https://bharatkart.com").trim().replace(/\/+$/, "");
  const baseUrl = /^https?:\/\//i.test(rawBase) ? rawBase : "https://bharatkart.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/category/", "/product/", "/search", "/terms", "/privacy-policy", "/return-policy"],
        disallow: ["/admin", "/seller/dashboard", "/api/", "/checkout", "/cart", "/orders"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
