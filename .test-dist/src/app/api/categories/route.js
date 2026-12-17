"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const server_1 = require("next/server");
const db_1 = require("../../../lib/db");
async function GET() {
    try {
        const categories = db_1.db.getAllCategories();
        return server_1.NextResponse.json({ success: true, categories });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
