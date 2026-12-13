import type { Prisma } from "@/generated/prisma/client";
import { MissionType, QuestAttemptStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateLevel } from "@/lib/gameRules";
import { syncUserBadges } from "./badge.service";
import type { WeeklyTask, WeeklyTaskType } from "@/types/game";

type DbClient = Prisma.TransactionClient | typeof prisma;

function mapDbMissionTypeToClient(type: MissionType): WeeklyTaskType {
  switch (type) {
    case MissionType.COMPLETE_QUESTS:
      return "complete_levels";
    case MissionType.PERFECT_SCORE:
      return "perfect_score";
    case MissionType.DAILY_QUIZ_STREAK:
      return "login_streak";
    case MissionType.EARN_XP:
      return "collect_xp";
  }
}

/**
 * Recomputes active weekly mission progress from actual gameplay tables in PostgreSQL.
 */
export async function syncWeeklyMissionsForUser(
  db: DbClient,
  userId: string
): Promise<WeeklyTask[]> {
  const [missions, profile, completedQuestsCount, perfectAttemptsCount, dailyAttemptsCount] =
    await Promise.all([
      db.weeklyMission.findMany({
        where: { isActive: true },
        orderBy: { rewardXP: "desc" },
      }),
      db.gameProfile.findUnique({ where: { userId } }),
      db.userQuestProgress.count({
        where: { userId, isCompleted: true },
      }),
      db.questAttempt.count({
        where: {
          userId,
          status: QuestAttemptStatus.COMPLETED,
          score: { gte: 100 },
        },
      }),
      db.dailyQuizAttempt.count({
        where: { userId },
      }),
    ]);

  const metricByType: Record<MissionType, number> = {
    [MissionType.COMPLETE_QUESTS]: completedQuestsCount,
    [MissionType.PERFECT_SCORE]: perfectAttemptsCount,
    [MissionType.DAILY_QUIZ_STREAK]: Math.max(
      profile?.currentStreak ?? 0,
      dailyAttemptsCount > 0 ? 1 : 0
    ),
    [MissionType.EARN_XP]: profile?.totalXP ?? 0,
  };

  const results: WeeklyTask[] = [];

  for (const mission of missions) {
    const rawValue = metricByType[mission.missionType] ?? 0;
    const clamped = Math.min(mission.targetValue, rawValue);
    const isCompleted = clamped >= mission.targetValue;

    const progress = await db.userMissionProgress.upsert({
      where: {
        userId_missionId: {
          userId,
          missionId: mission.id,
        },
      },
      update: {
        currentValue: clamped,
        isCompleted,
      },
      create: {
        userId,
        missionId: mission.id,
        currentValue: clamped,
        isCompleted,
      },
    });

    results.push({
      id: mission.id,
      type: mapDbMissionTypeToClient(mission.missionType),
      judul: mission.title,
      deskripsi: mission.description,
      xpReward: mission.rewardXP,
      progress: progress.currentValue,
      target: mission.targetValue,
      sudahClaim: Boolean(progress.claimedAt),
      isCompleted: progress.isCompleted,
      progressPercent: Math.min(
        100,
        Math.round((progress.currentValue / Math.max(1, mission.targetValue)) * 100)
      ),
    });
  }

  return results;
}

/**
 * Claims a completed weekly mission reward inside a single atomic DB transaction.
 * Strictly prevents double claims and uncompleted claims.
 */
export async function claimWeeklyMissionForUser(
  userId: string,
  missionId: string
): Promise<{
  xpGained: number;
  newTotalXp: number;
  newLevel: number;
  tasks: WeeklyTask[];
}> {
  return prisma.$transaction(async (tx) => {
    const mission = await tx.weeklyMission.findFirst({
      where: {
        OR: [{ id: missionId }, { slug: missionId }],
        isActive: true,
      },
    });

    if (!mission) {
      throw new Error("Misi mingguan tidak ditemukan.");
    }

    // Ensure progress is up-to-date before validating eligibility
    await syncWeeklyMissionsForUser(tx, userId);

    const progress = await tx.userMissionProgress.findUnique({
      where: {
        userId_missionId: {
          userId,
          missionId: mission.id,
        },
      },
    });

    if (!progress || !progress.isCompleted) {
      throw new Error("Misi mingguan ini belum selesai dikerjakan.");
    }

    if (progress.claimedAt) {
      throw new Error("Hadiah misi mingguan ini sudah pernah diklaim.");
    }

    // Atomic conditional update to guard against concurrent double-claim races
    const claimUpdate = await tx.userMissionProgress.updateMany({
      where: {
        id: progress.id,
        claimedAt: null,
        isCompleted: true,
      },
      data: {
        claimedAt: new Date(),
      },
    });

    if (claimUpdate.count === 0) {
      throw new Error("Hadiah misi mingguan ini sudah pernah diklaim.");
    }

    const existingProfile = await tx.gameProfile.findUniqueOrThrow({
      where: { userId },
    });

    const newTotalXp = existingProfile.totalXP + mission.rewardXP;
    const newLevel = calculateLevel(newTotalXp);

    await tx.gameProfile.update({
      where: { userId },
      data: {
        totalXP: newTotalXp,
        currentLevel: newLevel,
      },
    });

    await syncUserBadges(tx, userId);
    const updatedTasks = await syncWeeklyMissionsForUser(tx, userId);

    return {
      xpGained: mission.rewardXP,
      newTotalXp,
      newLevel,
      tasks: updatedTasks,
    };
  });
}
