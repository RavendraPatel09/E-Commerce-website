"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.POST = POST;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
const auth_1 = require("../../../lib/auth");
const sanitize_1 = require("../../../lib/sanitize");
async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const requestedAdmin = searchParams.get("admin") === "true";
        const session = (0, auth_1.getSessionFromRequest)(request);
        const isAdmin = requestedAdmin && session?.role === "admin";
        const banners = isAdmin ? db_1.db.getAllBannersAdmin() : db_1.db.getAllBanners();
        return server_1.NextResponse.json({ success: true, banners });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function POST(request) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const body = await request.json();
        const title = (0, sanitize_1.stripHtmlAndScripts)(body?.title, 160);
        const imageUrl = (0, sanitize_1.sanitizeImageUrl)(body?.imageUrl);
        const ctaLink = (0, sanitize_1.stripHtmlAndScripts)(body?.ctaLink, 200);
        if (!title || !imageUrl || !ctaLink) {
            return server_1.NextResponse.json({ success: false, error: "Missing required fields: title, imageUrl, ctaLink" }, { status: 400 });
        }
        const banner = db_1.db.addBanner({
            title,
            subtitle: (0, sanitize_1.stripHtmlAndScripts)(body.subtitle, 240),
            ctaText: (0, sanitize_1.stripHtmlAndScripts)(body.ctaText, 40) || "Shop Now",
            ctaLink,
            imageUrl,
            badge: (0, sanitize_1.stripHtmlAndScripts)(body.badge, 40) || "SPECIAL OFFER",
            backgroundColor: body.backgroundColor || "#1c2b59",
            textColor: body.textColor || "#ffffff",
            active: body.active ?? true,
        });
        return server_1.NextResponse.json({ success: true, banner }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
