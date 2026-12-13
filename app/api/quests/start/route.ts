import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { startQuestSchema } from "@/lib/validations/schemas";
import { startOrResumeQuestForUser } from "@/services/quest.service";

export async function POST(req: NextRequest) {
  try {
    if (!verifyMutationOrigin(req)) {
      throw new Error("FORBIDDEN");
    }
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const body = await req.json();
    const parsed = startQuestSchema.parse(body);

    const questSession = await startOrResumeQuestForUser(
      session.userId,
      parsed.questIdOrSlug
    );

    return NextResponse.json({
      success: true,
      data: questSession,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memulai sesi quest.");
  }
}
