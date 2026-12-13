import { prisma } from "@/lib/prisma";
import type { LeaderboardPlayer } from "@/types/game";

export async function getLeaderboardFromDb(options: {
  currentUserId?: string | null;
  page?: number;
  limit?: number;
}): Promise<{
  players: LeaderboardPlayer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}> {
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(100, Math.max(1, options.limit ?? 25));
  const skip = (page - 1) * limit;

  const [total, profiles] = await Promise.all([
    prisma.gameProfile.count(),
    prisma.gameProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true,
          },
        },
        selectedCharacter: {
          select: {
            name: true,
            slug: true,
            imageUrl: true,
          },
        },
      },
      orderBy: [
        { totalXP: "desc" },
        { totalScore: "desc" },
        { createdAt: "asc" },
      ],
      skip,
      take: limit,
    }),
  ]);

  const players: LeaderboardPlayer[] = profiles.map((p, index) => ({
    id: p.user.id,
    name: p.user.username || p.user.name,
    avatar: p.selectedCharacter?.imageUrl ?? "/images/avatar/mas_jaka.png",
    xp: p.totalXP,
    score: p.totalScore,
    level: p.currentLevel,
    rank: skip + index + 1,
    isCurrentUser: Boolean(options.currentUserId && p.user.id === options.currentUserId),
  }));

  return {
    players,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
