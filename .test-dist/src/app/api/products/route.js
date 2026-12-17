"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
exports.PUT = PUT;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const auth_1 = require("../../../lib/auth");
const sanitize_1 = require("../../../lib/sanitize");
async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get("search")?.toLowerCase().trim();
        const category = searchParams.get("category");
        const subCategory = searchParams.get("subCategory");
        const brands = searchParams.get("brand")?.split(",").map((b) => b.trim().toLowerCase()).filter(Boolean);
        const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
        const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
        const minRating = searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined;
        const minDiscount = searchParams.get("minDiscount") ? Number(searchParams.get("minDiscount")) : undefined;
        const isAssured = searchParams.get("isAssured") === "true";
        const inStockOnly = searchParams.get("inStockOnly") === "true";
        const sort = searchParams.get("sort") || "relevance";
        const page = Math.max(1, Number(searchParams.get("page")) || 1);
        const limit = Math.max(1, Number(searchParams.get("limit")) || 12);
        const requestedAdmin = searchParams.get("admin") === "true";
        const sellerId = searchParams.get("sellerId");
        const approvalStatus = searchParams.get("approvalStatus");
        const session = (0, auth_1.getSessionFromRequest)(request);
        const includeUnapproved = requestedAdmin && session?.role === "admin";
        let all;
        if (sellerId) {
            const sellerList = db_1.db.getSellerProducts(sellerId);
            const isOwningSellerOrAdmin = session?.role === "admin" || (session?.role === "seller" && session.sellerId === sellerId);
            all = isOwningSellerOrAdmin
                ? sellerList
                : sellerList.filter((p) => p.approvalStatus === "APPROVED" || !p.approvalStatus);
        }
        else {
            all = db_1.db.getAllProducts(includeUnapproved);
        }
        if (approvalStatus) {
            all = all.filter((p) => p.approvalStatus === approvalStatus);
        }
        // 1. Full-text search
        if (search) {
            all = all.filter((p) => p.title.toLowerCase().includes(search) ||
                p.brand.toLowerCase().includes(search) ||
                p.category.toLowerCase().includes(search) ||
                p.description.toLowerCase().includes(search) ||
                p.highlights.some((h) => h.toLowerCase().includes(search)));
        }
        // 2. Category
        if (category && category !== "all") {
            all = all.filter((p) => p.category.toLowerCase() === category.toLowerCase());
        }
        // 3. SubCategory
        if (subCategory) {
            all = all.filter((p) => p.subCategory?.toLowerCase() === subCategory.toLowerCase());
        }
        // 4. Brands
        if (brands && brands.length > 0) {
            all = all.filter((p) => brands.includes(p.brand.toLowerCase()));
        }
        // 5. Price bounds
        if (minPrice !== undefined && !isNaN(minPrice)) {
            all = all.filter((p) => p.price >= minPrice);
        }
        if (maxPrice !== undefined && !isNaN(maxPrice)) {
            all = all.filter((p) => p.price <= maxPrice);
        }
        // 6. Rating
        if (minRating !== undefined && !isNaN(minRating)) {
            all = all.filter((p) => p.rating >= minRating);
        }
        // 7. Discount
        if (minDiscount !== undefined && !isNaN(minDiscount)) {
            all = all.filter((p) => p.discountPercentage >= minDiscount);
        }
        // 8. Assured
        if (isAssured) {
            all = all.filter((p) => p.isAssured);
        }
        // 9. In Stock Only
        if (inStockOnly) {
            all = all.filter((p) => p.inStock);
        }
        // Compute facet statistics for filter sidebar
        const rawAll = db_1.db.getAllProducts();
        const availableBrands = Array.from(new Set(rawAll.map((p) => p.brand))).sort();
        const minAvailablePrice = Math.min(...rawAll.map((p) => p.price));
        const maxAvailablePrice = Math.max(...rawAll.map((p) => p.price));
        // 10. Sorting
        switch (sort) {
            case "price_asc":
                all.sort((a, b) => a.price - b.price);
                break;
            case "price_desc":
                all.sort((a, b) => b.price - a.price);
                break;
            case "newest":
                all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                break;
            case "rating":
                all.sort((a, b) => b.rating - a.rating);
                break;
            case "discount":
                all.sort((a, b) => b.discountPercentage - a.discountPercentage);
                break;
            case "popularity":
            case "relevance":
            default:
                all.sort((a, b) => b.ratingCount - a.ratingCount);
                break;
        }
        // 11. Pagination
        const total = all.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const paginatedProducts = all.slice(startIndex, startIndex + limit);
        return server_1.NextResponse.json({
            success: true,
            products: paginatedProducts,
            total,
            totalPages,
            currentPage: page,
            limit,
            facets: {
                brands: availableBrands,
                priceRange: { min: minAvailablePrice, max: maxAvailablePrice },
            },
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function POST(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const cleanTitle = (0, sanitize_1.stripHtmlAndScripts)(body?.title, 200);
        const cleanBrand = (0, sanitize_1.stripHtmlAndScripts)(body?.brand, 80);
        const cleanCategory = (0, sanitize_1.stripHtmlAndScripts)(body?.category, 60);
        if (!cleanTitle || !body.price || !cleanBrand || !cleanCategory) {
            return server_1.NextResponse.json({ success: false, error: "Missing required fields: title, price, brand, category" }, { status: 400 });
        }
        const priceNum = Number(body.price);
        const originalPrice = Number(body.originalPrice || priceNum);
        if (!Number.isFinite(priceNum) || priceNum <= 0) {
            return server_1.NextResponse.json({ success: false, error: "Price must be a positive number" }, { status: 400 });
        }
        const discount = Math.round(((originalPrice - priceNum) / originalPrice) * 100);
        const sellerId = session.role === "seller" && session.sellerId
            ? session.sellerId
            : body.sellerId || (body.seller && body.seller.id) || "seller-retailnet";
        const matchedSeller = db_1.db.getSellerById(sellerId);
        const isPendingApproval = session.role !== "admin";
        const fallbackImg = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80";
        const cleanThumb = (0, sanitize_1.sanitizeImageUrl)(body.thumbnail, fallbackImg);
        const cleanImages = Array.isArray(body.images) && body.images.length > 0
            ? body.images.map((u) => (0, sanitize_1.sanitizeImageUrl)(u, fallbackImg)).filter(Boolean)
            : [cleanThumb];
        const product = db_1.db.addProduct({
            title: cleanTitle,
            brand: cleanBrand,
            category: cleanCategory,
            subCategory: (0, sanitize_1.stripHtmlAndScripts)(body.subCategory, 60) || "general",
            price: priceNum,
            originalPrice: originalPrice > 0 ? originalPrice : priceNum,
            discountPercentage: discount > 0 ? discount : 0,
            rating: 4.5,
            ratingCount: 1,
            reviewCount: 0,
            thumbnail: cleanThumb,
            images: cleanImages,
            inStock: true,
            stockCount: Math.max(0, Number(body.stockCount) || 20),
            isAssured: body.isAssured ?? true,
            description: (0, sanitize_1.stripHtmlAndScripts)(body.description, 2000) || "Premium quality product on BharatKart.",
            highlights: (0, sanitize_1.sanitizeStringArray)(body.highlights, 12, 200).length > 0
                ? (0, sanitize_1.sanitizeStringArray)(body.highlights, 12, 200)
                : ["100% Genuine product", "Brand warranty included"],
            specifications: body.specifications || [
                { category: "General", items: [{ key: "Brand", value: cleanBrand }] },
            ],
            seller: matchedSeller
                ? {
                    id: matchedSeller.id,
                    name: matchedSeller.name,
                    rating: matchedSeller.rating,
                    joinedYear: matchedSeller.joinedYear,
                    city: matchedSeller.city,
                    state: matchedSeller.state,
                    badge: matchedSeller.badge,
                }
                : body.seller || {
                    id: sellerId,
                    name: (0, sanitize_1.stripHtmlAndScripts)(body.sellerName, 100) || "Registered Partner Seller",
                    rating: 4.7,
                    joinedYear: 2024,
                    city: "Bengaluru",
                    state: "Karnataka",
                    badge: "Verified Partner",
                },
            sellerId,
            approvalStatus: isPendingApproval ? "PENDING_APPROVAL" : (body.approvalStatus === "PENDING_APPROVAL" ? "PENDING_APPROVAL" : "APPROVED"),
            fastestDeliveryDays: 2,
        });
        return server_1.NextResponse.json({ success: true, product }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const body = await request.json();
        const { id, action, status, reason, stockCount, inStock, price } = body;
        if (!id) {
            return server_1.NextResponse.json({ success: false, error: "Product id is required" }, { status: 400 });
        }
        const existing = db_1.db.getProductById(id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }
        if (action === "approve" || action === "reject" || status) {
            if (session.role !== "admin") {
                return server_1.NextResponse.json({ success: false, error: "Forbidden: Only admins can approve or reject products" }, { status: 403 });
            }
            const approvalState = action === "approve" ? "APPROVED" : action === "reject" ? "REJECTED" : status;
            const updated = db_1.db.approveProduct(id, approvalState, (0, sanitize_1.stripHtmlAndScripts)(reason, 300));
            return server_1.NextResponse.json({ success: true, product: updated });
        }
        if (session.role === "seller" && existing.sellerId !== session.sellerId && existing.seller?.id !== session.sellerId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You can only update your own products" }, { status: 403 });
        }
        if (stockCount !== undefined || inStock !== undefined || price !== undefined) {
            const updated = db_1.db.updateProductStock(id, stockCount, inStock, price);
            return server_1.NextResponse.json({ success: true, product: updated });
        }
        const sanitizedUpdates = { ...body };
        if (sanitizedUpdates.title)
            sanitizedUpdates.title = (0, sanitize_1.stripHtmlAndScripts)(sanitizedUpdates.title, 200);
        if (sanitizedUpdates.description)
            sanitizedUpdates.description = (0, sanitize_1.stripHtmlAndScripts)(sanitizedUpdates.description, 2000);
        const updated = db_1.db.updateProduct(id, sanitizedUpdates);
        return server_1.NextResponse.json({ success: true, product: updated });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
