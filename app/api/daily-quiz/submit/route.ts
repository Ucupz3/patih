import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { submitDailyQuizSchema } from "@/lib/validations/schemas";
import { submitDailyQuizForUser } from "@/services/quiz.service";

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
    const parsed = submitDailyQuizSchema.parse(body);

    const outcome = await submitDailyQuizForUser(
      session.userId,
      parsed.selectedOptionId
    );

    return NextResponse.json({
      success: true,
      data: outcome,
    });
  } catch (error) {
    return handleApiError(error, "Gagal mengirimkan jawaban Quiz Harian.");
  }
}
