import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, getSessionFromRequest } from "@/lib/auth";
import { stripHtmlAndScripts } from "@/lib/sanitize";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedAdmin = searchParams.get("admin") === "true";
    const session = getSessionFromRequest(request);
    const isAdmin = requestedAdmin && session?.role === "admin";
    const sections = isAdmin ? db.getAllSectionsAdmin() : db.getAllSections();

    const allProducts = db.getAllProducts();
    const enrichedSections = sections.map((sec) => {
      const sectionProducts = sec.productIds
        .map((pid) => allProducts.find((p) => p.id === pid))
        .filter(Boolean);
      return {
        ...sec,
        products: sectionProducts,
      };
    });

    return NextResponse.json({ success: true, sections: enrichedSections });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = requireAuth(request, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json();
    const title = stripHtmlAndScripts(body?.title, 160);
    if (!title || !body.productIds) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: title, productIds" },
        { status: 400 }
      );
    }
    const section = db.addSection({
      title,
      subtitle: stripHtmlAndScripts(body.subtitle, 240),
      dealTag: stripHtmlAndScripts(body.dealTag, 60) || "Best Deals",
      type: body.type || "carousel",
      productIds: body.productIds,
      viewAllLink: stripHtmlAndScripts(body.viewAllLink, 200) || "/search",
      order: body.order || 99,
      active: body.active ?? true,
    });
    return NextResponse.json({ success: true, section }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
