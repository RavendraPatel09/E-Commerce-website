"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
exports.PUT = PUT;
exports.DELETE = DELETE;
const server_1 = require("next/server");
const db_1 = require("../../../../lib/db");
const auth_1 = require("../../../../lib/auth");
const sanitize_1 = require("../../../../lib/sanitize");
async function GET(request, { params }) {
    try {
        const product = db_1.db.getProductById(params.id);
        if (!product) {
            return server_1.NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }
        const related = db_1.db
            .getAllProducts()
            .filter((p) => p.category === product.category && p.id !== product.id)
            .slice(0, 6);
        return server_1.NextResponse.json({ success: true, product, related });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function PUT(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const existing = db_1.db.getProductById(params.id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }
        if (session.role === "seller" && existing.sellerId !== session.sellerId && existing.seller?.id !== session.sellerId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You cannot modify another seller's product" }, { status: 403 });
        }
        const body = await request.json();
        if (body.title)
            body.title = (0, sanitize_1.stripHtmlAndScripts)(body.title, 200);
        if (body.description)
            body.description = (0, sanitize_1.stripHtmlAndScripts)(body.description, 2000);
        const updated = db_1.db.updateProduct(params.id, body);
        return server_1.NextResponse.json({ success: true, product: updated });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function DELETE(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin", "seller"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const { session } = auth;
        const existing = db_1.db.getProductById(params.id);
        if (!existing) {
            return server_1.NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
        }
        if (session.role === "seller" && existing.sellerId !== session.sellerId && existing.seller?.id !== session.sellerId) {
            return server_1.NextResponse.json({ success: false, error: "Forbidden: You cannot delete another seller's product" }, { status: 403 });
        }
        db_1.db.deleteProduct(params.id);
        return server_1.NextResponse.json({ success: true, message: "Product deleted successfully" });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
