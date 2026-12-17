"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GET = GET;
const server_1 = require("next/server");
const utils_1 = require("../../../lib/utils");
async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const pincode = searchParams.get("code");
        if (!pincode) {
            return server_1.NextResponse.json({ success: false, error: "Pincode is required" }, { status: 400 });
        }
        const info = (0, utils_1.lookupPincode)(pincode);
        const estimatedDate = (0, utils_1.getEstimatedDeliveryDate)(info.deliveryDays);
        return server_1.NextResponse.json({
            success: true,
            pincode: info.pincode,
            city: info.city,
            state: info.state,
            deliveryDays: info.deliveryDays,
            estimatedDeliveryDate: estimatedDate,
            freeDelivery: true,
            codAvailable: info.codAvailable,
            expressAvailable: info.expressAvailable,
        });
    }
    catch (error) {
        return server_1.NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}
