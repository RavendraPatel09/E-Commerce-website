import crypto from "crypto";

export type LogLevel = "info" | "warn" | "error";

export interface StructuredLogEntry {
  timestamp: string;
  level: LogLevel;
  event: string;
  correlationId: string;
  userId?: string;
  orderId?: string;
  paymentId?: string;
  route?: string;
  statusCode?: number;
  durationMs?: number;
  message?: string;
  meta?: Record<string, unknown>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

export function createCorrelationId(existingHeader?: string | null): string {
  if (existingHeader && /^[a-zA-Z0-9_-]{8,64}$/.test(existingHeader.trim())) {
    return existingHeader.trim();
  }
  return `bk_${Date.now().toString(36)}_${crypto.randomBytes(6).toString("hex")}`;
}

function writeToLogSink(entry: StructuredLogEntry) {
  try {
    if (typeof window !== "undefined") return;
    const fs = require("fs");
    const path = require("path");
    const logDir = path.join(process.cwd(), ".data", "logs");
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    const logFile = path.join(logDir, "marketplace.ndjson");
    fs.appendFileSync(logFile, JSON.stringify(entry) + "\n", "utf8");
  } catch {
    // Non-fatal in read-only environments
  }
}

async function forwardToSentryIfConfigured(entry: StructuredLogEntry) {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn || entry.level !== "error") return;
  try {
    const parsed = new URL(dsn);
    const projectId = parsed.pathname.replace(/^\//, "");
    const publicKey = parsed.username;
    const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const envelopeHeader = JSON.stringify({
      event_id: crypto.randomBytes(16).toString("hex"),
      sent_at: new Date().toISOString(),
      dsn,
    });
    const itemHeader = JSON.stringify({ type: "event" });
    const eventPayload = JSON.stringify({
      level: "error",
      platform: "node",
      timestamp: Date.now() / 1000,
      tags: {
        correlationId: entry.correlationId,
        event: entry.event,
        route: entry.route || "unknown",
      },
      extra: {
        orderId: entry.orderId,
        paymentId: entry.paymentId,
        userId: entry.userId,
        meta: entry.meta,
      },
      message: entry.error?.message || entry.message || entry.event,
    });
    await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-sentry-envelope",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}, sentry_client=bharatkart-logger/1.0`,
      },
      body: `${envelopeHeader}\n${itemHeader}\n${eventPayload}`,
    }).catch(() => {});
  } catch {
    // Never throw inside error reporter
  }
}

export function logStructured(
  level: LogLevel,
  event: string,
  details: Omit<StructuredLogEntry, "timestamp" | "level" | "event" | "correlationId"> & {
    correlationId?: string;
    err?: unknown;
  } = {}
): StructuredLogEntry {
  const { err, correlationId, ...rest } = details;
  const entry: StructuredLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    correlationId: correlationId || createCorrelationId(),
    ...rest,
  };

  if (err instanceof Error) {
    entry.error = {
      name: err.name,
      message: err.message,
      stack: err.stack,
    };
  } else if (err !== undefined) {
    entry.error = {
      name: "UnknownError",
      message: String(err),
    };
  }

  writeToLogSink(entry);

  if (level === "error") {
    console.error(JSON.stringify(entry));
    void forwardToSentryIfConfigured(entry);
  } else if (level === "warn") {
    console.warn(JSON.stringify(entry));
  } else if (process.env.NODE_ENV !== "test") {
    console.info(JSON.stringify(entry));
  }

  return entry;
}

export function readRecentLogs(limit: number = 50): StructuredLogEntry[] {
  try {
    if (typeof window !== "undefined") return [];
    const fs = require("fs");
    const path = require("path");
    const logFile = path.join(process.cwd(), ".data", "logs", "marketplace.ndjson");
    if (!fs.existsSync(logFile)) return [];
    const lines = fs.readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean);
    return lines.slice(-limit).map((l: string) => JSON.parse(l));
  } catch {
    return [];
  }
}
