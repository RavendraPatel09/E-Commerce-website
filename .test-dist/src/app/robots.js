"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = robots;
function robots() {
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
