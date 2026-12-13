import type { Prisma } from "@/generated/prisma/client";
import { BadgeRequirementType, QuestAttemptStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { PlayerStats } from "@/types/game";

type DbClient = Prisma.TransactionClient | typeof prisma;

export async function computePlayerStatsFromDb(
  db: DbClient,
  userId: string
): Promise<PlayerStats> {
  const [profile, completedQuests, perfectAttempts, islandsProgress, allIslands] =
    await Promise.all([
      db.gameProfile.findUnique({ where: { userId } }),
      db.userQuestProgress.findMany({
        where: { userId, isCompleted: true },
        include: { quest: { select: { islandId: true } } },
      }),
      db.questAttempt.findMany({
        where: {
          userId,
          status: QuestAttemptStatus.COMPLETED,
          score: { gte: 100 },
        },
        select: { questId: true },
      }),
      db.userIslandProgress.findMany({
        where: { userId, completedQuestCount: { gt: 0 } },
        select: { islandId: true, completedQuestCount: true },
      }),
      db.island.findMany({
        where: { isActive: true },
        select: {
          id: true,
          _count: {
            select: {
              quests: {
                where: { isActive: true, type: { not: "DAILY_CHALLENGE" } },
              },
            },
          },
        },
      }),
    ]);

  const exploredIslandIds = new Set<string>(
    completedQuests.map((q) => q.quest.islandId)
  );
  for (const ip of islandsProgress) {
    if (ip.completedQuestCount > 0) exploredIslandIds.add(ip.islandId);
  }

  const completedCountByIsland = new Map<string, number>();
  for (const q of completedQuests) {
    completedCountByIsland.set(
      q.quest.islandId,
      (completedCountByIsland.get(q.quest.islandId) ?? 0) + 1
    );
  }

  let completedIslands = 0;
  for (const island of allIslands) {
    const totalQuestsInIsland = island._count.quests;
    if (
      totalQuestsInIsland > 0 &&
      (completedCountByIsland.get(island.id) ?? 0) >= totalQuestsInIsland
    ) {
      completedIslands += 1;
    }
  }

  return {
    totalXP: profile?.totalXP ?? 0,
    pulauDijelajahi: exploredIslandIds.size,
    questSelesai: completedQuests.length,
    menitBermain: Math.floor((profile?.totalPlaySeconds ?? 0) / 60),
    questPerfect: perfectAttempts.length,
    pulauKomplit: completedIslands,
  };
}

function getMetricValue(
  requirementType: BadgeRequirementType,
  stats: PlayerStats
): number {
  switch (requirementType) {
    case BadgeRequirementType.TOTAL_XP:
      return stats.totalXP;
    case BadgeRequirementType.ISLANDS_EXPLORED:
      return stats.pulauDijelajahi;
    case BadgeRequirementType.QUESTS_COMPLETED:
      return stats.questSelesai;
    case BadgeRequirementType.PLAYTIME_MINUTES:
      return stats.menitBermain;
    case BadgeRequirementType.PERFECT_QUESTS:
      return stats.questPerfect;
  }
}

/**
 * Evaluates all 15 badges against real database stats and awards newly earned ones.
 * Uses unique constraint + skipDuplicates so a badge can never be awarded twice.
 */
export async function syncUserBadges(
  db: DbClient,
  userId: string
): Promise<string[]> {
  const [stats, allBadges, existingBadges] = await Promise.all([
    computePlayerStatsFromDb(db, userId),
    db.badge.findMany({ orderBy: { sortOrder: "asc" } }),
    db.userBadge.findMany({
      where: { userId },
      select: { badgeId: true },
    }),
  ]);

  const ownedIds = new Set(existingBadges.map((b) => b.badgeId));
  const newlyEarned = allBadges.filter(
    (badge) =>
      !ownedIds.has(badge.id) &&
      getMetricValue(badge.requirementType, stats) >= badge.requirementValue
  );

  if (newlyEarned.length > 0) {
    await db.userBadge.createMany({
      data: newlyEarned.map((badge) => ({
        userId,
        badgeId: badge.id,
      })),
      skipDuplicates: true,
    });
  }

  return newlyEarned.map((b) => b.name);
}

export async function getUserBadgesFromDb(userId: string) {
  return prisma.userBadge.findMany({
    where: { userId },
    include: { badge: true },
    orderBy: { badge: { sortOrder: "asc" } },
  });
}
