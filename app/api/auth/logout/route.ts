import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, verifyMutationOrigin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!verifyMutationOrigin(req)) {
    return NextResponse.json(
      { success: false, message: "Permintaan lintas origin ditolak." },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ success: true });
  clearSessionCookie(response, req);
  return response;
}
