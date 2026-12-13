import { QuestType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateLevel } from "@/lib/gameRules";
import {
  calculateNextDailyStreak,
  getJakartaDateString,
} from "@/lib/timezone";
import { syncUserBadges } from "./badge.service";
import { syncWeeklyMissionsForUser } from "./mission.service";
import { formatUserProfileResponse } from "./user.service";
import type { DailyQuiz, DailyQuizResult, UserProfile, WeeklyTask } from "@/types/game";

/**
 * Ensures there is an active DailyQuiz record for today's Asia/Jakarta date.
 */
async function ensureTodayDailyQuiz(now: Date = new Date()) {
  const quizDate = getJakartaDateString(now);

  const existing = await prisma.dailyQuiz.findUnique({
    where: { quizDate },
    include: {
      quest: {
        include: {
          questions: {
            orderBy: { sortOrder: "asc" },
            take: 1,
            include: {
              options: { orderBy: { sortOrder: "asc" } },
            },
          },
        },
      },
    },
  });

  if (existing && existing.quest.questions.length > 0) {
    return existing;
  }

  // Fallback: deterministically pick a DAILY_CHALLENGE quest from DB and bind it to today's date
  const dailyQuests = await prisma.quest.findMany({
    where: { type: QuestType.DAILY_CHALLENGE, isActive: true },
    orderBy: { slug: "asc" },
    select: { id: true, rewardXP: true },
  });

  if (dailyQuests.length === 0) {
    throw new Error("Quiz Harian belum tersedia. Jalankan seed database terlebih dahulu.");
  }

  const dayNumber = Math.floor(now.getTime() / (24 * 60 * 60 * 1000));
  const chosen = dailyQuests[dayNumber % dailyQuests.length];

  return prisma.dailyQuiz.upsert({
    where: { quizDate },
    update: { questId: chosen.id, rewardXP: chosen.rewardXP, isActive: true },
    create: {
      quizDate,
      questId: chosen.id,
      rewardXP: chosen.rewardXP,
      isActive: true,
    },
    include: {
      quest: {
        include: {
          questions: {
            orderBy: { sortOrder: "asc" },
            take: 1,
            include: {
              options: { orderBy: { sortOrder: "asc" } },
            },
          },
        },
      },
    },
  });
}

/**
 * Returns today's Asia/Jakarta DailyQuiz for the authenticated user.
 * SECURITY: Never reveals `correctOptionId` or `explanation` until user has submitted.
 */
export async function getDailyQuizForUser(userId: string): Promise<DailyQuiz> {
  const dailyQuiz = await ensureTodayDailyQuiz();
  const question = dailyQuiz.quest.questions[0];

  if (!question) {
    throw new Error("Quiz Harian belum memiliki pertanyaan.");
  }

  const existingAttempt = await prisma.dailyQuizAttempt.findUnique({
    where: {
      userId_dailyQuizId: {
        userId,
        dailyQuizId: dailyQuiz.id,
      },
    },
  });

  const correctOption = question.options.find((opt) => opt.isCorrect);

  return {
    id: dailyQuiz.id,
    pertanyaan: question.questionText,
    type: "multiple_choice",
    options: question.options.map((opt) => ({
      id: opt.id,
      optionText: opt.optionText,
    })),
    xpReward: dailyQuiz.rewardXP,
    sudahDikerjakan: Boolean(existingAttempt),
    jawabanBenarOptionId: existingAttempt ? (correctOption?.id ?? null) : null,
    result: existingAttempt
      ? {
          selectedOptionId: existingAttempt.selectedOptionId,
          correctOptionId: correctOption?.id ?? "",
          isCorrect: existingAttempt.isCorrect,
          xpGained: existingAttempt.xpEarned,
          explanation: question.explanation ?? undefined,
        }
      : null,
  };
}

/**
 * Grades today's Asia/Jakarta Daily Quiz strictly on the server inside a DB transaction.
 * Prevents double submission, updates streak, XP, level, weekly missions, and badges.
 */
export async function submitDailyQuizForUser(
  userId: string,
  selectedOptionId: string
): Promise<{
  result: DailyQuizResult;
  updatedUser: UserProfile;
  updatedTasks: WeeklyTask[];
}> {
  const now = new Date();
  const dailyQuiz = await ensureTodayDailyQuiz(now);
  const question = dailyQuiz.quest.questions[0];

  if (!question) {
    throw new Error("Quiz Harian belum memiliki pertanyaan.");
  }

  const chosenOption = question.options.find(
    (opt) => opt.id === selectedOptionId
  );
  if (!chosenOption) {
    throw new Error("Pilihan jawaban tidak valid untuk Quiz Harian hari ini.");
  }

  const correctOption = question.options.find((opt) => opt.isCorrect);
  if (!correctOption) {
    throw new Error("Konfigurasi jawaban Quiz Harian tidak valid.");
  }

  return prisma.$transaction(async (tx) => {
    const existingAttempt = await tx.dailyQuizAttempt.findUnique({
      where: {
        userId_dailyQuizId: {
          userId,
          dailyQuizId: dailyQuiz.id,
        },
      },
    });

    if (existingAttempt) {
      throw new Error("Quiz Harian hari ini sudah Anda kerjakan.");
    }

    const isCorrect = chosenOption.isCorrect;
    const xpEarned = isCorrect ? dailyQuiz.rewardXP : 20;

    await tx.dailyQuizAttempt.create({
      data: {
        userId,
        dailyQuizId: dailyQuiz.id,
        selectedOptionId: chosenOption.id,
        isCorrect,
        xpEarned,
        answeredAt: now,
      },
    });

    const profile = await tx.gameProfile.findUniqueOrThrow({
      where: { userId },
    });

    const streak = calculateNextDailyStreak(
      profile.lastDailyQuizAt,
      profile.currentStreak,
      profile.longestStreak,
      now
    );

    const newTotalXp = profile.totalXP + xpEarned;
    const newLevel = calculateLevel(newTotalXp);

    await tx.gameProfile.update({
      where: { userId },
      data: {
        totalXP: newTotalXp,
        currentLevel: newLevel,
        totalScore: profile.totalScore + (isCorrect ? 100 : 25),
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastDailyQuizAt: now,
      },
    });

    const updatedTasks = await syncWeeklyMissionsForUser(tx, userId);
    await syncUserBadges(tx, userId);

    const refreshedUser = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        profile: {
          include: { selectedCharacter: true },
        },
      },
    });

    return {
      result: {
        selectedOptionId: chosenOption.id,
        correctOptionId: correctOption.id,
        isCorrect,
        xpGained: xpEarned,
        explanation: question.explanation ?? undefined,
      },
      updatedUser: formatUserProfileResponse(refreshedUser),
      updatedTasks,
    };
  });
}
