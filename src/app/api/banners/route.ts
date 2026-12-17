import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth, getSessionFromRequest } from "@/lib/auth";
import { stripHtmlAndScripts, sanitizeImageUrl } from "@/lib/sanitize";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedAdmin = searchParams.get("admin") === "true";
    const session = getSessionFromRequest(request);
    const isAdmin = requestedAdmin && session?.role === "admin";
    const banners = isAdmin ? db.getAllBannersAdmin() : db.getAllBanners();
    return NextResponse.json({ success: true, banners });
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
    const imageUrl = sanitizeImageUrl(body?.imageUrl);
    const ctaLink = stripHtmlAndScripts(body?.ctaLink, 200);

    if (!title || !imageUrl || !ctaLink) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: title, imageUrl, ctaLink" },
        { status: 400 }
      );
    }
    const banner = db.addBanner({
      title,
      subtitle: stripHtmlAndScripts(body.subtitle, 240),
      ctaText: stripHtmlAndScripts(body.ctaText, 40) || "Shop Now",
      ctaLink,
      imageUrl,
      badge: stripHtmlAndScripts(body.badge, 40) || "SPECIAL OFFER",
      backgroundColor: body.backgroundColor || "#1c2b59",
      textColor: body.textColor || "#ffffff",
      active: body.active ?? true,
    });
    return NextResponse.json({ success: true, banner }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
