import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    let sellers = db.getAllSellers();
    if (status) {
      sellers = sellers.filter((s) => s.status === status);
    }

    return NextResponse.json({ success: true, sellers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = requireAuth(request);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const body = await request.json();
    const name = stripHtmlAndScripts(body?.name, 120);
    const email = stripHtmlAndScripts(body?.email, 160);
    const phone = stripHtmlAndScripts(body?.phone, 20);

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Business name, email, and phone number are required" },
        { status: 400 }
      );
    }

    const seller = db.createSeller({
      userId: session.userId,
      name,
      email,
      phone,
      gstin: stripHtmlAndScripts(body.gstin, 18) || "29AAAAA0000A1Z5",
      pan: stripHtmlAndScripts(body.pan, 12) || "AAAAA0000A",
      bankDetails: body.bankDetails || {
        accountNumber: "987654321012",
        ifsc: "HDFC0001234",
        bankName: "HDFC Bank",
        accountHolder: name,
      },
      pickupAddress: body.pickupAddress || {
        addressLine: "Shop 12, Commercial Hub",
        city: stripHtmlAndScripts(body.city, 60) || "Bengaluru",
        state: stripHtmlAndScripts(body.state, 60) || "Karnataka",
        pincode: stripHtmlAndScripts(body.pincode, 10) || "560001",
      },
      category: stripHtmlAndScripts(body.category, 40) || "electronics",
      commissionRate: 0.1,
      city: stripHtmlAndScripts(body.city, 60) || "Bengaluru",
      state: stripHtmlAndScripts(body.state, 60) || "Karnataka",
    });

    return NextResponse.json({ success: true, seller }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
