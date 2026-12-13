import { QuestType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { IslandSlug, MapMarker } from "@/types/game";

export async function getIslandsAndMarkersForUser(userId: string): Promise<{
  markers: MapMarker[];
  islands: Array<{
    id: string;
    slug: string;
    name: string;
    description: string;
    imageUrl: string;
    isUnlocked: boolean;
    completedQuestCount: number;
    totalQuestCount: number;
    discoveredAt: string | null;
  }>;
}> {
  const [profile, islands, quests, questProgress, islandProgress] =
    await Promise.all([
      prisma.gameProfile.findUnique({ where: { userId } }),
      prisma.island.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.quest.findMany({
        where: {
          isActive: true,
          type: { not: QuestType.DAILY_CHALLENGE },
        },
        include: {
          island: { select: { slug: true } },
          _count: { select: { questions: true } },
        },
        orderBy: [{ xpRequired: "asc" }, { title: "asc" }],
      }),
      prisma.userQuestProgress.findMany({
        where: { userId },
      }),
      prisma.userIslandProgress.findMany({
        where: { userId },
      }),
    ]);

  const userXp = profile?.totalXP ?? 0;
  const questProgressMap = new Map(questProgress.map((qp) => [qp.questId, qp]));
  const islandProgressMap = new Map(
    islandProgress.map((ip) => [ip.islandId, ip])
  );

  // Sync newly unlockable quests in background if needed
  const toUnlock = quests.filter((q) => {
    const existing = questProgressMap.get(q.id);
    return userXp >= q.xpRequired && !existing?.isUnlocked;
  });

  if (toUnlock.length > 0) {
    await prisma.$transaction(
      toUnlock.map((q) =>
        prisma.userQuestProgress.upsert({
          where: { userId_questId: { userId, questId: q.id } },
          update: { isUnlocked: true },
          create: {
            userId,
            questId: q.id,
            isUnlocked: true,
            isCompleted: false,
            bestScore: 0,
          },
        })
      )
    );
  }

  const markers: MapMarker[] = quests.map((q) => {
    const progress = questProgressMap.get(q.id);
    return {
      id: q.id,
      name: q.title,
      slug: q.slug,
      islandSlug: q.island.slug as IslandSlug,
      posTop: q.posTop,
      posLeft: q.posLeft,
      xpReward: q.rewardXP,
      totalSoal: q._count.questions,
      wilayah: q.wilayah,
      xpRequired: q.xpRequired,
      thumbnail: q.thumbnailUrl,
      deskripsi: q.description,
      era: q.era ?? undefined,
      completed: Boolean(progress?.isCompleted),
      bestScore: progress?.bestScore ? progress.bestScore : undefined,
    };
  });

  const questCountByIsland = new Map<string, number>();
  for (const q of quests) {
    questCountByIsland.set(
      q.islandId,
      (questCountByIsland.get(q.islandId) ?? 0) + 1
    );
  }

  const islandSummaries = islands.map((island) => {
    const ip = islandProgressMap.get(island.id);
    return {
      id: island.id,
      slug: island.slug,
      name: island.name,
      description: island.description,
      imageUrl: island.imageUrl,
      isUnlocked: ip?.isUnlocked ?? true,
      completedQuestCount: ip?.completedQuestCount ?? 0,
      totalQuestCount: questCountByIsland.get(island.id) ?? 0,
      discoveredAt: ip?.discoveredAt?.toISOString() ?? null,
    };
  });

  return { markers, islands: islandSummaries };
}
