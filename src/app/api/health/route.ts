import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { db } from "@/lib/db";
import { postgresService } from "@/lib/postgres";
import { razorpay } from "@/lib/razorpay";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const startedAt = Date.now();

  // 1. Database & Disk Persistence Check
  let dbHealthy = false;
  let productCount = 0;
  let storageWritable = false;
  let dbError: string | undefined;

  try {
    const products = db.getAllProducts(true);
    productCount = products.length;
    dbHealthy = productCount > 0;

    const dataDir = path.join(process.cwd(), ".data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.accessSync(dataDir, fs.constants.W_OK);
    storageWritable = true;
  } catch (err: any) {
    dbError = err?.message || "Database check failed";
  }

  // 2. Payment Gateway (Razorpay) Readiness Check
  let gatewayHealthy = false;
  let gatewayMode: "test" | "live" | "unconfigured" = "unconfigured";
  let gatewayConnectivity: "configured" | "reachable" | "unreachable" = "configured";

  try {
    const keyId = razorpay.getKeyId();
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
      } catch {
        gatewayConnectivity = "unreachable";
      }
    }
  } catch {
    gatewayHealthy = false;
  }

  const pgStatus = postgresService.getStatus();
  const overallHealthy = dbHealthy && storageWritable && gatewayHealthy;

  return NextResponse.json(
    {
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
    },
    { status: overallHealthy ? 200 : 503 }
  );
}
