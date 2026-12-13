import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { getIslandsAndMarkersForUser } from "@/services/island.service";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const data = await getIslandsAndMarkersForUser(session.userId);
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memuat data Peta Nusantara.");
  }
}
