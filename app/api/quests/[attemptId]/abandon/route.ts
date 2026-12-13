import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { abandonQuestAttemptForUser } from "@/services/quest.service";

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
    await abandonQuestAttemptForUser(session.userId, attemptId);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Gagal menutup sesi quest.");
  }
}
