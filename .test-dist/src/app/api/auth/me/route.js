"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dynamic = void 0;
exports.GET = GET;
const server_1 = require("next/server");
const auth_1 = require("../../../../lib/auth");
exports.dynamic = "force-dynamic";
async function GET(request) {
    try {
        const session = (0, auth_1.getSessionFromRequest)(request);
        if (!session) {
            return server_1.NextResponse.json({
                success: false,
                isAuthenticated: false,
                user: null,
                error: "Session missing or expired",
            }, { status: 401 });
        }
        return server_1.NextResponse.json({
            success: true,
            isAuthenticated: true,
            user: {
                id: session.userId,
                name: session.name,
                email: session.email,
                phone: session.phone,
                role: session.role,
                sellerId: session.sellerId,
                createdAt: new Date(session.iat * 1000).toISOString(),
            },
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
