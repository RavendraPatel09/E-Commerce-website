"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PUT = PUT;
exports.DELETE = DELETE;
const server_1 = require("next/server");
const db_1 = require("../../../../lib/db");
const auth_1 = require("../../../../lib/auth");
async function PUT(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const body = await request.json();
        const updated = db_1.db.updateSection(params.id, body);
        if (!updated) {
            return server_1.NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true, section: updated });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
async function DELETE(request, { params }) {
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const deleted = db_1.db.deleteSection(params.id);
        if (!deleted) {
            return server_1.NextResponse.json({ success: false, error: "Section not found" }, { status: 404 });
        }
        return server_1.NextResponse.json({ success: true });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
