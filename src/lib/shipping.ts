import { getEstimatedDeliveryDate } from "./utils";

export interface ShippableCartLine {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  sellerId: string;
  sellerName: string;
  sellerState?: string;
  fastestDeliveryDays?: number;
}

export interface SellerShipmentSummary {
  sellerId: string;
  sellerName: string;
  sellerState: string;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  deliveryDays: number;
  estimatedDeliveryDate: string;
  itemIds: string[];
}

export interface MultiSellerShippingPlan {
  shipments: SellerShipmentSummary[];
  totalShippingFee: number;
  sellerCount: number;
}

export const SELLER_FREE_SHIPPING_THRESHOLD = 499;
export const PER_SELLER_SHIPPING_FEE = 49;

/**
 * Splits cart/order items into independent per-seller fulfillment shipments,
 * calculating individual shipping charges and ETAs per seller rather than one blended number.
 */
export function calculateMultiSellerShipping(
  lines: ShippableCartLine[],
  buyerState: string = "Karnataka"
): MultiSellerShippingPlan {
  const bySeller = new Map<string, ShippableCartLine[]>();

  for (const line of lines) {
    const sid = line.sellerId || "seller-retailnet";
    const list = bySeller.get(sid) || [];
    list.push(line);
    bySeller.set(sid, list);
  }

  const shipments: SellerShipmentSummary[] = [];

  for (const [sellerId, sellerLines] of Array.from(bySeller.entries())) {
    const first = sellerLines[0];
    const subtotal = sellerLines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const itemCount = sellerLines.reduce((sum, l) => sum + l.quantity, 0);
    const sellerState = first.sellerState || "Karnataka";
    const sameState = sellerState.trim().toLowerCase() === buyerState.trim().toLowerCase();

    const baseDays = Math.max(...sellerLines.map((l) => l.fastestDeliveryDays || 2));
    // Inter-state fulfillment adds 1 transit day compared to intra-state hub dispatch
    const deliveryDays = sameState ? baseDays : baseDays + 1;
    const shippingFee = subtotal >= SELLER_FREE_SHIPPING_THRESHOLD ? 0 : PER_SELLER_SHIPPING_FEE;

    shipments.push({
      sellerId,
      sellerName: first.sellerName || "Partner Seller",
      sellerState,
      itemCount,
      subtotal,
      shippingFee,
      freeShippingThreshold: SELLER_FREE_SHIPPING_THRESHOLD,
      deliveryDays,
      estimatedDeliveryDate: getEstimatedDeliveryDate(deliveryDays),
      itemIds: sellerLines.map((l) => l.productId),
    });
  }

  const totalShippingFee = shipments.reduce((sum, s) => sum + s.shippingFee, 0);
  return {
    shipments,
    totalShippingFee,
    sellerCount: shipments.length,
  };
}
