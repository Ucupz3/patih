import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { claimWeeklyMissionForUser } from "@/services/mission.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ missionId: string }> }
) {
  try {
    if (!verifyMutationOrigin(req)) {
      throw new Error("FORBIDDEN");
    }
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const { missionId } = await context.params;
    const outcome = await claimWeeklyMissionForUser(session.userId, missionId);

    return NextResponse.json({
      success: true,
      data: outcome,
    });
  } catch (error) {
    return handleApiError(error, "Gagal mengklaim hadiah misi mingguan.");
  }
}
