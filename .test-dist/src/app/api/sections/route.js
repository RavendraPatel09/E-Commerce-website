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
        const sections = isAdmin ? db_1.db.getAllSectionsAdmin() : db_1.db.getAllSections();
        const allProducts = db_1.db.getAllProducts();
        const enrichedSections = sections.map((sec) => {
            const sectionProducts = sec.productIds
                .map((pid) => allProducts.find((p) => p.id === pid))
                .filter(Boolean);
            return {
                ...sec,
                products: sectionProducts,
            };
        });
        return server_1.NextResponse.json({ success: true, sections: enrichedSections });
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
        if (!title || !body.productIds) {
            return server_1.NextResponse.json({ success: false, error: "Missing required fields: title, productIds" }, { status: 400 });
        }
        const section = db_1.db.addSection({
            title,
            subtitle: (0, sanitize_1.stripHtmlAndScripts)(body.subtitle, 240),
            dealTag: (0, sanitize_1.stripHtmlAndScripts)(body.dealTag, 60) || "Best Deals",
            type: body.type || "carousel",
            productIds: body.productIds,
            viewAllLink: (0, sanitize_1.stripHtmlAndScripts)(body.viewAllLink, 200) || "/search",
            order: body.order || 99,
            active: body.active ?? true,
        });
        return server_1.NextResponse.json({ success: true, section }, { status: 201 });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
