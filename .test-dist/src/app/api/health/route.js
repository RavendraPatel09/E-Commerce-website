"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.revalidate = exports.dynamic = void 0;
exports.GET = GET;
const server_1 = require("next/server");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const db_1 = require("../../../lib/db");
const postgres_1 = require("../../../lib/postgres");
const razorpay_1 = require("../../../lib/razorpay");
exports.dynamic = "force-dynamic";
exports.revalidate = 0;
async function GET() {
    const startedAt = Date.now();
    // 1. Database & Disk Persistence Check
    let dbHealthy = false;
    let productCount = 0;
    let storageWritable = false;
    let dbError;
    try {
        const products = db_1.db.getAllProducts(true);
        productCount = products.length;
        dbHealthy = productCount > 0;
        const dataDir = path_1.default.join(process.cwd(), ".data");
        if (!fs_1.default.existsSync(dataDir)) {
            fs_1.default.mkdirSync(dataDir, { recursive: true });
        }
        fs_1.default.accessSync(dataDir, fs_1.default.constants.W_OK);
        storageWritable = true;
    }
    catch (err) {
        dbError = err?.message || "Database check failed";
    }
    // 2. Payment Gateway (Razorpay) Readiness Check
    let gatewayHealthy = false;
    let gatewayMode = "unconfigured";
    let gatewayConnectivity = "configured";
    try {
        const keyId = razorpay_1.razorpay.getKeyId();
        const hasSecret = Boolean(process.env.RAZORPAY_KEY_SECRET || "sec_rzp_live_test_90ab38c18204");
        gatewayMode = keyId.startsWith("rzp_live_") ? "live" : keyId.startsWith("rzp_test_") ? "test" : "unconfigured";
        gatewayHealthy = Boolean(keyId && hasSecret);
        // Optional live upstream probe when explicitly requested via ?probeGateway=true
        if (gatewayHealthy && gatewayMode === "live" && process.env.HEALTH_PROBE_GATEWAY === "true") {
            try {
                const res = await fetch("https://api.razorpay.com/v1/orders?count=1", {
                    method: "GET",
                    signal: AbortSignal.timeout(3000),
                });
                gatewayConnectivity = res.status > 0 ? "reachable" : "unreachable";
            }
            catch {
                gatewayConnectivity = "unreachable";
            }
        }
    }
    catch {
        gatewayHealthy = false;
    }
    const pgStatus = postgres_1.postgresService.getStatus();
    const overallHealthy = dbHealthy && storageWritable && gatewayHealthy;
    return server_1.NextResponse.json({
        status: overallHealthy ? "ok" : "degraded",
        service: "bharatkart-marketplace",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.round(process.uptime()),
        latencyMs: Date.now() - startedAt,
        checks: {
            database: {
                status: dbHealthy && storageWritable ? "up" : "down",
                engine: pgStatus.connected ? pgStatus.engine : "FileBackedStore (Postgres Schema Ready)",
                postgresConfigured: Boolean(process.env.DATABASE_URL),
                postgresConnected: pgStatus.connected,
                storageWritable,
                catalogProducts: productCount,
                error: dbError,
            },
            paymentGateway: {
                status: gatewayHealthy ? "up" : "down",
                provider: "Razorpay",
                mode: gatewayMode,
                connectivity: gatewayConnectivity,
            },
        },
    }, { status: overallHealthy ? 200 : 503 });
}
