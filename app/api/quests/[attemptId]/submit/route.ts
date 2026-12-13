import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { submitQuestSchema } from "@/lib/validations/schemas";
import { submitQuestAttemptForUser } from "@/services/quest.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    if (!verifyMutationOrigin(req)) {
      throw new Error("FORBIDDEN");
    }
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const { attemptId } = await context.params;
    const body = await req.json();
    const parsed = submitQuestSchema.parse(body);

    const outcome = await submitQuestAttemptForUser(
      session.userId,
      attemptId,
      parsed.answers,
      parsed.timeSpentSec
    );

    return NextResponse.json({
      success: true,
      data: outcome,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memproses hasil quest.");
  }
}
