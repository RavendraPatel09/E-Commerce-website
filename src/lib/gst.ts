export interface GstSplitInput {
  amountInclusiveOfTax: number; // Selling total in INR (inclusive of GST)
  buyerState: string;
  sellerState: string;
  category?: string;
}

export interface GstSplitResult {
  taxType: "CGST_SGST" | "IGST";
  gstRatePercent: number;
  taxableValue: number;
  cgstPercent: number;
  cgstAmount: number;
  sgstPercent: number;
  sgstAmount: number;
  igstPercent: number;
  igstAmount: number;
  totalTaxAmount: number;
  buyerStateNormalized: string;
  sellerStateNormalized: string;
}

const STATE_ALIASES: Record<string, string> = {
  "new delhi": "delhi",
  "nct of delhi": "delhi",
  "delhi": "delhi",
  "karnataka": "karnataka",
  "ka": "karnataka",
  "maharashtra": "maharashtra",
  "mh": "maharashtra",
  "tamil nadu": "tamil nadu",
  "tn": "tamil nadu",
  "west bengal": "west bengal",
  "wb": "west bengal",
  "telangana": "telangana",
  "ts": "telangana",
  "gujarat": "gujarat",
  "gj": "gujarat",
  "uttar pradesh": "uttar pradesh",
  "up": "uttar pradesh",
  "rajasthan": "rajasthan",
  "rj": "rajasthan",
  "kerala": "kerala",
  "kl": "kerala",
  "punjab": "punjab",
  "pb": "punjab",
  "bihar": "bihar",
  "br": "bihar",
};

export function normalizeIndianState(state: string): string {
  const clean = (state || "").trim().toLowerCase().replace(/\s+/g, " ");
  return STATE_ALIASES[clean] || clean || "unknown";
}

export function getGstRateForCategory(category: string = "default", unitPrice: number = 0): number {
  const cat = category.toLowerCase();
  if (cat === "grocery") return 5;
  if (cat === "fashion") return unitPrice > 1000 ? 12 : 5;
  if (cat === "beauty") return 18;
  if (cat === "home-furniture") return 18;
  if (cat === "appliances" || cat === "electronics" || cat === "mobiles") return 18;
  if (cat === "two-wheelers") return 28;
  return 18;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Calculates Indian GST split (CGST + SGST for intra-state vs IGST for inter-state)
 * from a GST-inclusive marketplace transaction amount.
 */
export function calculateGstSplit(input: GstSplitInput): GstSplitResult {
  const buyerNorm = normalizeIndianState(input.buyerState);
  const sellerNorm = normalizeIndianState(input.sellerState);
  const gstRate = getGstRateForCategory(input.category, input.amountInclusiveOfTax);
  const gross = Math.max(0, input.amountInclusiveOfTax);

  const taxableValue = round2(gross / (1 + gstRate / 100));
  const totalTaxAmount = round2(gross - taxableValue);
  const isIntraState = buyerNorm !== "unknown" && sellerNorm !== "unknown" && buyerNorm === sellerNorm;

  if (isIntraState) {
    const halfRate = gstRate / 2;
    const cgstAmount = round2(totalTaxAmount / 2);
    const sgstAmount = round2(totalTaxAmount - cgstAmount);
    return {
      taxType: "CGST_SGST",
      gstRatePercent: gstRate,
      taxableValue,
      cgstPercent: halfRate,
      cgstAmount,
      sgstPercent: halfRate,
      sgstAmount,
      igstPercent: 0,
      igstAmount: 0,
      totalTaxAmount,
      buyerStateNormalized: buyerNorm,
      sellerStateNormalized: sellerNorm,
    };
  }

  return {
    taxType: "IGST",
    gstRatePercent: gstRate,
    taxableValue,
    cgstPercent: 0,
    cgstAmount: 0,
    sgstPercent: 0,
    sgstAmount: 0,
    igstPercent: gstRate,
    igstAmount: totalTaxAmount,
    totalTaxAmount,
    buyerStateNormalized: buyerNorm,
    sellerStateNormalized: sellerNorm,
  };
}
