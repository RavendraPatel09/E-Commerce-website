"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCorrelationId = createCorrelationId;
exports.logStructured = logStructured;
exports.readRecentLogs = readRecentLogs;
const crypto_1 = __importDefault(require("crypto"));
function createCorrelationId(existingHeader) {
    if (existingHeader && /^[a-zA-Z0-9_-]{8,64}$/.test(existingHeader.trim())) {
        return existingHeader.trim();
    }
    return `bk_${Date.now().toString(36)}_${crypto_1.default.randomBytes(6).toString("hex")}`;
}
function writeToLogSink(entry) {
    try {
        if (typeof window !== "undefined")
            return;
        const fs = require("fs");
        const path = require("path");
        const logDir = path.join(process.cwd(), ".data", "logs");
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }
        const logFile = path.join(logDir, "marketplace.ndjson");
        fs.appendFileSync(logFile, JSON.stringify(entry) + "\n", "utf8");
    }
    catch {
        // Non-fatal in read-only environments
    }
}
async function forwardToSentryIfConfigured(entry) {
    const dsn = process.env.SENTRY_DSN;
    if (!dsn || entry.level !== "error")
        return;
    try {
        const parsed = new URL(dsn);
        const projectId = parsed.pathname.replace(/^\//, "");
        const publicKey = parsed.username;
        const endpoint = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
        const envelopeHeader = JSON.stringify({
            event_id: crypto_1.default.randomBytes(16).toString("hex"),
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
        }).catch(() => { });
    }
    catch {
        // Never throw inside error reporter
    }
}
function logStructured(level, event, details = {}) {
    const { err, correlationId, ...rest } = details;
    const entry = {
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
    }
    else if (err !== undefined) {
        entry.error = {
            name: "UnknownError",
            message: String(err),
        };
    }
    writeToLogSink(entry);
    if (level === "error") {
        console.error(JSON.stringify(entry));
        void forwardToSentryIfConfigured(entry);
    }
    else if (level === "warn") {
        console.warn(JSON.stringify(entry));
    }
    else if (process.env.NODE_ENV !== "test") {
        console.info(JSON.stringify(entry));
    }
    return entry;
}
function readRecentLogs(limit = 50) {
    try {
        if (typeof window !== "undefined")
            return [];
        const fs = require("fs");
        const path = require("path");
        const logFile = path.join(process.cwd(), ".data", "logs", "marketplace.ndjson");
        if (!fs.existsSync(logFile))
            return [];
        const lines = fs.readFileSync(logFile, "utf8").trim().split("\n").filter(Boolean);
        return lines.slice(-limit).map((l) => JSON.parse(l));
    }
    catch {
        return [];
    }
}
