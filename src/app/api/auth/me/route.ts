import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json(
        {
          success: false,
          isAuthenticated: false,
          user: null,
          error: "Session missing or expired",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      isAuthenticated: true,
      user: {
        id: session.userId,
        name: session.name,
        email: session.email,
        phone: session.phone,
        role: session.role,
        sellerId: session.sellerId,
        createdAt: new Date(session.iat * 1000).toISOString(),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
