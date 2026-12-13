import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { prisma } from "@/lib/prisma";
import { syncWeeklyMissionsForUser } from "@/services/mission.service";
import { getDailyQuizForUser } from "@/services/quiz.service";
import { getUserWithProfileById } from "@/services/user.service";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const [userRes, quizHarian, tasks] = await Promise.all([
      getUserWithProfileById(session.userId),
      getDailyQuizForUser(session.userId),
      syncWeeklyMissionsForUser(prisma, session.userId),
    ]);

    if (!userRes) {
      throw new Error("UNAUTHORIZED");
    }

    return NextResponse.json({
      success: true,
      data: {
        user: userRes.profile,
        quizHarian,
        tasks,
      },
    });
  } catch (error) {
    return handleApiError(error, "Gagal memuat data Beranda.");
  }
}
