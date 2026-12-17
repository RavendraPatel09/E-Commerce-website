"use strict";
/**
 * Medusa Headless E-Commerce Integration Layer for BharatKart
 * Maps BharatKart Marketplace storefront to Medusa REST endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.medusaClient = exports.MedusaClient = void 0;
class MedusaClient {
    baseUrl;
    publishableKey;
    constructor() {
        this.baseUrl = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
        this.publishableKey =
            process.env.MEDUSA_PUBLISHABLE_KEY || "pk_test_bharatkart_medusa_publishable_key";
    }
    getBaseUrl() {
        return this.baseUrl;
    }
    async getProducts() {
        try {
            const res = await fetch(`${this.baseUrl}/store/products`, {
                headers: {
                    "x-publishable-key": this.publishableKey,
                },
                cache: "no-store",
            });
            if (res.ok) {
                const data = await res.json();
                return data.products || [];
            }
        }
        catch {
            // Offline fallback
        }
        return [];
    }
    async createCart() {
        try {
            const res = await fetch(`${this.baseUrl}/store/carts`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-publishable-key": this.publishableKey,
                },
            });
            if (res.ok) {
                const data = await res.json();
                return data.cart;
            }
        }
        catch {
            // Offline fallback
        }
        return null;
    }
}
exports.MedusaClient = MedusaClient;
exports.medusaClient = new MedusaClient();
