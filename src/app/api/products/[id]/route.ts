import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = db.getProductById(params.id);
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    const related = db
      .getAllProducts()
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 6);

    return NextResponse.json({ success: true, product, related });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const existing = db.getProductById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    if (session.role === "seller" && existing.sellerId !== session.sellerId && existing.seller?.id !== session.sellerId) {
      return NextResponse.json({ success: false, error: "Forbidden: You cannot modify another seller's product" }, { status: 403 });
    }

    const body = await request.json();
    if (body.title) body.title = stripHtmlAndScripts(body.title, 200);
    if (body.description) body.description = stripHtmlAndScripts(body.description, 2000);
    const updated = db.updateProduct(params.id, body);
    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const auth = requireAuth(request, ["admin", "seller"]);
    if (auth.errorResponse) return auth.errorResponse;
    const { session } = auth;

    const existing = db.getProductById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    if (session.role === "seller" && existing.sellerId !== session.sellerId && existing.seller?.id !== session.sellerId) {
      return NextResponse.json({ success: false, error: "Forbidden: You cannot delete another seller's product" }, { status: 403 });
    }

    db.deleteProduct(params.id);
    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
