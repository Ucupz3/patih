import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { leaderboardQuerySchema } from "@/lib/validations/schemas";
import { getLeaderboardFromDb } from "@/services/leaderboard.service";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    const { searchParams } = req.nextUrl;
    const parsed = leaderboardQuerySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const data = await getLeaderboardFromDb({
      currentUserId: session?.userId ?? null,
      page: parsed.page,
      limit: parsed.limit,
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memuat papan peringkat Nusantara.");
  }
}
