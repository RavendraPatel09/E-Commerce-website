"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.revalidate = exports.dynamic = void 0;
exports.GET = GET;
const server_1 = require("next/server");
const db_1 = require("../../../../lib/db");
const auth_1 = require("../../../../lib/auth");
const logger_1 = require("../../../../lib/logger");
exports.dynamic = "force-dynamic";
exports.revalidate = 0;
async function GET(request) {
    const correlationId = (0, logger_1.createCorrelationId)(request.headers.get("x-correlation-id"));
    try {
        const auth = (0, auth_1.requireAuth)(request, ["admin"]);
        if (auth.errorResponse)
            return auth.errorResponse;
        const products = db_1.db.getAllProducts(true);
        const orders = db_1.db.getAllOrders();
        const sellers = db_1.db.getAllSellers();
        const payouts = db_1.db.getPayouts();
        const refunds = db_1.db.getRefunds();
        const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        const totalOrders = orders.length;
        const lowStockProducts = products.filter((p) => p.stockCount <= 15);
        let totalCommission = 0;
        orders.forEach((o) => {
            o.items.forEach((item) => {
                totalCommission += item.commissionAmount || Math.round(item.price * item.quantity * 0.1);
            });
        });
        const pendingSellerVerifications = sellers.filter((s) => s.status === "PENDING_VERIFICATION").length;
        const pendingProductApprovals = products.filter((p) => p.approvalStatus === "PENDING_APPROVAL").length;
        const pendingPayoutRequests = payouts.filter((p) => p.status === "PENDING").length;
        const pendingRefundRequests = refunds.filter((r) => r.status === "REQUESTED").length;
        return server_1.NextResponse.json({
            success: true,
            metrics: {
                totalRevenue,
                totalOrders,
                totalProducts: products.length,
                totalSellers: sellers.length,
                activeSellers: sellers.filter((s) => s.status === "VERIFIED").length,
                pendingSellerVerifications,
                pendingProductApprovals,
                pendingPayoutRequests,
                pendingRefundRequests,
                marketplaceCommission: totalCommission,
                lowStockCount: lowStockProducts.length,
            },
            lowStockProducts,
            recentOrders: orders.slice(0, 10),
        });
    }
    catch (error) {
        (0, logger_1.logStructured)("error", "admin.metrics.error", { correlationId, route: "/api/admin/metrics", err: error });
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
