"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.otpRateLimiter = exports.authRateLimiter = exports.TokenBucketRateLimiter = void 0;
class TokenBucketRateLimiter {
    buckets = new Map();
    config;
    constructor(config) {
        this.config = {
            capacity: config.capacity,
            refillPerSecond: config.refillPerSecond,
            lockoutMs: config.lockoutMs ?? 60_000,
            maxViolationsBeforeLockout: config.maxViolationsBeforeLockout ?? 3,
        };
    }
    consume(key, cost = 1, now = Date.now()) {
        let bucket = this.buckets.get(key);
        if (!bucket) {
            bucket = {
                tokens: this.config.capacity,
                lastRefill: now,
                violations: 0,
                lockedUntil: 0,
            };
            this.buckets.set(key, bucket);
        }
        if (bucket.lockedUntil > now) {
            return {
                allowed: false,
                remaining: 0,
                retryAfterSeconds: Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1000)),
                lockedOut: true,
            };
        }
        // Refill tokens based on elapsed time
        const elapsedSeconds = Math.max(0, (now - bucket.lastRefill) / 1000);
        bucket.tokens = Math.min(this.config.capacity, bucket.tokens + elapsedSeconds * this.config.refillPerSecond);
        bucket.lastRefill = now;
        if (bucket.tokens >= cost) {
            bucket.tokens -= cost;
            bucket.violations = 0;
            return {
                allowed: true,
                remaining: Math.floor(bucket.tokens),
                retryAfterSeconds: 0,
                lockedOut: false,
            };
        }
        bucket.violations += 1;
        if (bucket.violations >= this.config.maxViolationsBeforeLockout) {
            bucket.lockedUntil = now + this.config.lockoutMs;
            return {
                allowed: false,
                remaining: 0,
                retryAfterSeconds: Math.max(1, Math.ceil(this.config.lockoutMs / 1000)),
                lockedOut: true,
            };
        }
        const deficit = cost - bucket.tokens;
        const retryAfterSeconds = Math.max(1, Math.ceil(deficit / this.config.refillPerSecond));
        return {
            allowed: false,
            remaining: 0,
            retryAfterSeconds,
            lockedOut: false,
        };
    }
    recordFailedAttempt(key, now = Date.now()) {
        return this.consume(key, 1, now);
    }
    reset(key) {
        if (key)
            this.buckets.delete(key);
        else
            this.buckets.clear();
    }
}
exports.TokenBucketRateLimiter = TokenBucketRateLimiter;
// Strict auth limiter: 5 burst attempts, refills 1 every 15s, 60s lockout on sustained brute force
exports.authRateLimiter = global.__authRateLimiter ||
    (global.__authRateLimiter = new TokenBucketRateLimiter({
        capacity: 5,
        refillPerSecond: 1 / 15,
        lockoutMs: 60_000,
        maxViolationsBeforeLockout: 2,
    }));
// OTP request limiter: max 3 OTP requests burst, 1 per 30s
exports.otpRateLimiter = global.__otpRateLimiter ||
    (global.__otpRateLimiter = new TokenBucketRateLimiter({
        capacity: 3,
        refillPerSecond: 1 / 30,
        lockoutMs: 120_000,
        maxViolationsBeforeLockout: 2,
    }));
