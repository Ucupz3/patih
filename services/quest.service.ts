import { QuestAttemptStatus, QuestType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  calculateLevel,
  isMarkerUnlocked,
  shuffleItems,
} from "@/lib/gameRules";
import { syncUserBadges } from "./badge.service";
import { syncWeeklyMissionsForUser } from "./mission.service";
import { formatUserProfileResponse } from "./user.service";
import type {
  QuestQuestion,
  QuestSession,
  QuestSubmissionResult,
  UserProfile,
} from "@/types/game";

/**
 * Starts or resumes an IN_PROGRESS quest attempt for the authenticated user.
 * SECURITY: Never selects or returns `isCorrect` or `explanation` before submission.
 */
export async function startOrResumeQuestForUser(
  userId: string,
  questIdOrSlug: string
): Promise<QuestSession> {
  const [profile, quest] = await Promise.all([
    prisma.gameProfile.findUniqueOrThrow({ where: { userId } }),
    prisma.quest.findFirst({
      where: {
        OR: [{ id: questIdOrSlug }, { slug: questIdOrSlug }],
        isActive: true,
        type: { not: QuestType.DAILY_CHALLENGE },
      },
      include: {
        questions: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            questionText: true,
            sortOrder: true,
            options: {
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                optionText: true,
                sortOrder: true,
                // isCorrect intentionally excluded!
              },
            },
          },
        },
      },
    }),
  ]);

  if (!quest) {
    throw new Error("Lokasi quest tidak ditemukan di Peta Nusantara.");
  }

  if (!isMarkerUnlocked(profile.totalXP, quest.xpRequired)) {
    throw new Error(
      `XP belum mencukupi. Dibutuhkan ${quest.xpRequired} XP untuk membuka ${quest.title}.`
    );
  }

  if (quest.questions.length === 0) {
    throw new Error("Quest ini belum memiliki soal yang aktif.");
  }

  // Resume existing IN_PROGRESS attempt or create a fresh one
  let attempt = await prisma.questAttempt.findFirst({
    where: {
      userId,
      questId: quest.id,
      status: QuestAttemptStatus.IN_PROGRESS,
    },
    orderBy: { startedAt: "desc" },
  });

  if (!attempt) {
    attempt = await prisma.questAttempt.create({
      data: {
        userId,
        questId: quest.id,
        totalQuestions: quest.questions.length,
        status: QuestAttemptStatus.IN_PROGRESS,
      },
    });
  }

  const questions: QuestQuestion[] = shuffleItems(quest.questions).map((q) => ({
    id: q.id,
    question: q.questionText,
    options: shuffleItems(q.options).map((opt) => ({
      id: opt.id,
      optionText: opt.optionText,
    })),
  }));

  return {
    sessionId: attempt.id,
    markerId: quest.slug,
    markerName: quest.title,
    wilayah: quest.wilayah,
    xpReward: quest.rewardXP,
    questions,
  };
}

/**
 * Server-authoritative quest submission inside a single Prisma transaction:
 * - Verifies attempt ownership and IN_PROGRESS status (prevents double rewards)
 * - Evaluates answers exclusively against AnswerOption.isCorrect in PostgreSQL
 * - Computes score and XP exclusively on the server
 * - Atomically persists QuestAnswers, QuestAttempt, UserQuestProgress,
 *   UserIslandProgress, GameProfile, UserMissionProgress, and UserBadges
 */
export async function submitQuestAttemptForUser(
  userId: string,
  attemptId: string,
  answers: Array<{ questionId: string; selectedOptionId: string }>,
  timeSpentSec: number
): Promise<{
  result: QuestSubmissionResult;
  updatedUser: UserProfile;
  newlyEarnedBadges: string[];
}> {
  const safeDuration = Math.max(1, Math.min(7200, Math.round(timeSpentSec)));

  return prisma.$transaction(async (tx) => {
    const attempt = await tx.questAttempt.findUnique({
      where: { id: attemptId },
      include: {
        quest: {
          include: {
            questions: {
              include: {
                options: true,
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      throw new Error("Sesi quest tidak ditemukan.");
    }

    if (attempt.userId !== userId) {
      throw new Error("FORBIDDEN");
    }

    if (attempt.status !== QuestAttemptStatus.IN_PROGRESS) {
      throw new Error("Sesi quest ini sudah selesai atau ditutup.");
    }

    const answerByQuestionId = new Map<string, string>();
    for (const a of answers) {
      answerByQuestionId.set(a.questionId, a.selectedOptionId);
    }

    const questions = attempt.quest.questions;
    const totalCount = questions.length;
    let correctCount = 0;
    let earnedPoints = 0;

    const questAnswersToCreate: Array<{
      attemptId: string;
      questionId: string;
      selectedOptionId: string;
      isCorrect: boolean;
      pointsEarned: number;
    }> = [];

    for (const q of questions) {
      const selectedOptionId = answerByQuestionId.get(q.id);
      if (!selectedOptionId) continue;

      const matchedOption = q.options.find((opt) => opt.id === selectedOptionId);
      if (!matchedOption) {
        throw new Error("Pilihan jawaban tidak valid untuk soal ini.");
      }

      const isCorrect = matchedOption.isCorrect;
      if (isCorrect) {
        correctCount += 1;
        earnedPoints += q.points;
      }

      questAnswersToCreate.push({
        attemptId: attempt.id,
        questionId: q.id,
        selectedOptionId: matchedOption.id,
        isCorrect,
        pointsEarned: isCorrect ? q.points : 0,
      });
    }

    if (questAnswersToCreate.length === 0) {
      throw new Error("Sesi quest membutuhkan minimal satu jawaban valid.");
    }

    const score =
      totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const isPerfect = totalCount > 0 && correctCount === totalCount;

    // Check prior completion to prevent infinite full-XP farming while keeping replays rewarding
    const existingProgress = await tx.userQuestProgress.findUnique({
      where: {
        userId_questId: {
          userId,
          questId: attempt.questId,
        },
      },
    });

    const isFirstCompletion = !existingProgress?.isCompleted;
    const improvedBestScore = score > (existingProgress?.bestScore ?? 0);

    const baseXp = Math.round((score / 100) * attempt.quest.rewardXP);
    const perfectBonus = isPerfect ? 25 : 0;
    let xpEarned = Math.max(20, baseXp + perfectBonus);

    // If replaying an already-completed quest without beating previous best score, grant practice XP cap
    if (!isFirstCompletion && !improvedBestScore) {
      xpEarned = Math.min(25, Math.max(10, Math.round(xpEarned * 0.2)));
    }

    // Atomic status transition guard against concurrent duplicate submissions
    const locked = await tx.questAttempt.updateMany({
      where: {
        id: attempt.id,
        userId,
        status: QuestAttemptStatus.IN_PROGRESS,
      },
      data: {
        status: QuestAttemptStatus.COMPLETED,
        score,
        xpEarned,
        totalQuestions: totalCount,
        correctAnswers: correctCount,
        timeSpentSec: safeDuration,
        completedAt: new Date(),
      },
    });

    if (locked.count === 0) {
      throw new Error("Sesi quest ini sudah dikirim sebelumnya.");
    }

    await tx.questAnswer.createMany({
      data: questAnswersToCreate,
      skipDuplicates: true,
    });

    await tx.userQuestProgress.upsert({
      where: {
        userId_questId: {
          userId,
          questId: attempt.questId,
        },
      },
      update: {
        isUnlocked: true,
        isCompleted: true,
        bestScore: Math.max(existingProgress?.bestScore ?? 0, score),
        completedAt: existingProgress?.completedAt ?? new Date(),
      },
      create: {
        userId,
        questId: attempt.questId,
        isUnlocked: true,
        isCompleted: true,
        bestScore: score,
        completedAt: new Date(),
      },
    });

    // Recalculate completed quests on this island
    const islandCompletedCount = await tx.userQuestProgress.count({
      where: {
        userId,
        isCompleted: true,
        quest: { islandId: attempt.quest.islandId },
      },
    });

    const existingIslandProgress = await tx.userIslandProgress.findUnique({
      where: {
        userId_islandId: {
          userId,
          islandId: attempt.quest.islandId,
        },
      },
    });

    await tx.userIslandProgress.upsert({
      where: {
        userId_islandId: {
          userId,
          islandId: attempt.quest.islandId,
        },
      },
      update: {
        isUnlocked: true,
        completedQuestCount: islandCompletedCount,
        discoveredAt: existingIslandProgress?.discoveredAt ?? new Date(),
      },
      create: {
        userId,
        islandId: attempt.quest.islandId,
        isUnlocked: true,
        completedQuestCount: islandCompletedCount,
        discoveredAt: new Date(),
      },
    });

    const currentProfile = await tx.gameProfile.findUniqueOrThrow({
      where: { userId },
    });

    const prevLevel = currentProfile.currentLevel;
    const newTotalXp = currentProfile.totalXP + xpEarned;
    const newLevel = calculateLevel(newTotalXp);
    const scoreDelta = isFirstCompletion
      ? earnedPoints
      : Math.max(0, score - (existingProgress?.bestScore ?? 0));

    await tx.gameProfile.update({
      where: { userId },
      data: {
        totalXP: newTotalXp,
        currentLevel: newLevel,
        totalScore: currentProfile.totalScore + scoreDelta,
        totalPlaySeconds: currentProfile.totalPlaySeconds + Math.max(15, safeDuration),
      },
    });

    // Unlock any quests newly reachable with the updated XP
    const newlyUnlockable = await tx.quest.findMany({
      where: {
        isActive: true,
        type: { not: QuestType.DAILY_CHALLENGE },
        xpRequired: { lte: newTotalXp },
      },
      select: { id: true },
    });

    for (const q of newlyUnlockable) {
      await tx.userQuestProgress.upsert({
        where: { userId_questId: { userId, questId: q.id } },
        update: { isUnlocked: true },
        create: {
          userId,
          questId: q.id,
          isUnlocked: true,
          isCompleted: false,
          bestScore: 0,
        },
      });
    }

    await syncWeeklyMissionsForUser(tx, userId);
    const newlyEarnedBadges = await syncUserBadges(tx, userId);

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
        score,
        correctCount,
        totalCount,
        xpGained: xpEarned,
        isPerfect,
        timeSpentSec: safeDuration,
        newTotalXp,
        newLevel,
        leveledUp: newLevel > prevLevel,
      },
      updatedUser: formatUserProfileResponse(refreshedUser),
      newlyEarnedBadges,
    };
  });
}

export async function abandonQuestAttemptForUser(
  userId: string,
  attemptId: string
): Promise<void> {
  await prisma.questAttempt.updateMany({
    where: {
      id: attemptId,
      userId,
      status: QuestAttemptStatus.IN_PROGRESS,
    },
    data: {
      status: QuestAttemptStatus.ABANDONED,
      completedAt: new Date(),
    },
  });
}
