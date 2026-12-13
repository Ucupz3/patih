import { QuestAttemptStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import {
  computePlayerStatsFromDb,
  getUserBadgesFromDb,
  syncUserBadges,
} from "./badge.service";
import { formatUserProfileResponse } from "./user.service";
import type { PlayerStats, UserProfile } from "@/types/game";

export async function updateUserProfileInDb(
  userId: string,
  payload: {
    username?: string;
    name?: string;
    characterSlug?: "mas_jaka" | "lilis";
    avatarUrl?: string;
  }
): Promise<UserProfile> {
  return prisma.$transaction(async (tx) => {
    if (payload.username) {
      const trimmed = payload.username.trim();
      const conflict = await tx.user.findFirst({
        where: {
          username: trimmed,
          id: { not: userId },
        },
        select: { id: true },
      });
      if (conflict) {
        throw new Error("USERNAME_TAKEN");
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          username: trimmed,
          name: payload.name?.trim() || trimmed,
        },
      });
    } else if (payload.name) {
      await tx.user.update({
        where: { id: userId },
        data: { name: payload.name.trim() },
      });
    }

    const derivedSlug =
      payload.characterSlug ??
      (payload.avatarUrl?.includes("lilis")
        ? "lilis"
        : payload.avatarUrl?.includes("mas_jaka")
          ? "mas_jaka"
          : undefined);

    if (derivedSlug) {
      const character = await tx.character.findUnique({
        where: { slug: derivedSlug },
      });
      if (character) {
        await tx.gameProfile.upsert({
          where: { userId },
          update: { selectedCharacterId: character.id },
          create: { userId, selectedCharacterId: character.id },
        });
      }
    }

    const refreshed = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        profile: {
          include: { selectedCharacter: true },
        },
      },
    });

    return formatUserProfileResponse(refreshed);
  });
}

export async function getPlayerStatsAndHistoryFromDb(userId: string): Promise<{
  stats: PlayerStats;
  earnedBadges: Array<{
    slug: string;
    name: string;
    imageUrl: string;
    earnedAt: string;
  }>;
  recentAttempts: Array<{
    id: string;
    questTitle: string;
    questSlug: string;
    wilayah: string;
    score: number;
    xpEarned: number;
    correctAnswers: number;
    totalQuestions: number;
    completedAt: string | null;
  }>;
}> {
  await syncUserBadges(prisma, userId);

  const [stats, badges, attempts] = await Promise.all([
    computePlayerStatsFromDb(prisma, userId),
    getUserBadgesFromDb(userId),
    prisma.questAttempt.findMany({
      where: { userId, status: QuestAttemptStatus.COMPLETED },
      include: {
        quest: {
          select: { title: true, slug: true, wilayah: true },
        },
      },
      orderBy: { completedAt: "desc" },
      take: 10,
    }),
  ]);

  return {
    stats,
    earnedBadges: badges.map((ub) => ({
      slug: ub.badge.slug,
      name: ub.badge.name,
      imageUrl: ub.badge.imageUrl,
      earnedAt: ub.earnedAt.toISOString(),
    })),
    recentAttempts: attempts.map((a) => ({
      id: a.id,
      questTitle: a.quest.title,
      questSlug: a.quest.slug,
      wilayah: a.quest.wilayah,
      score: a.score,
      xpEarned: a.xpEarned,
      correctAnswers: a.correctAnswers,
      totalQuestions: a.totalQuestions,
      completedAt: a.completedAt?.toISOString() ?? null,
    })),
  };
}
