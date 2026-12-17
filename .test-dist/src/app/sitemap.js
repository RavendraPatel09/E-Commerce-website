"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.default = sitemap;
const db_1 = require("../lib/db");
exports.dynamic = "force-dynamic";
function sitemap() {
    const rawBase = (process.env.NEXT_PUBLIC_APP_URL || "https://bharatkart.com").trim().replace(/\/+$/, "");
    const baseUrl = /^https?:\/\//i.test(rawBase) ? rawBase : "https://bharatkart.com";
    const now = new Date();
    const staticRoutes = [
        { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
        { url: `${baseUrl}/search`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
        { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
        { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
        { url: `${baseUrl}/return-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    ];
    const categoryRoutes = db_1.db.getAllCategories().map((cat) => ({
        url: `${baseUrl}/category/${cat.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.85,
    }));
    const productRoutes = db_1.db.getAllProducts(false).map((prod) => ({
        url: `${baseUrl}/product/${prod.id}`,
        lastModified: new Date(prod.createdAt || now),
        changeFrequency: "weekly",
        priority: 0.9,
    }));
    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
