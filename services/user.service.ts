import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { calculateLevel, getXpForNextLevel } from "@/lib/gameRules";
import { syncUserBadges } from "./badge.service";
import { syncWeeklyMissionsForUser } from "./mission.service";
import type { UserProfile } from "@/types/game";

export interface RegisterUserInput {
  username: string;
  name?: string;
  email: string;
  password: string;
  guestProgress?: {
    characterSlug?: "mas_jaka" | "lilis";
    completedQuestSlugs?: string[];
  };
}

export function formatUserProfileResponse(user: {
  id: string;
  username: string;
  name: string;
  email: string;
  profile: {
    totalXP: number;
    currentLevel: number;
    totalScore: number;
    currentStreak: number;
    longestStreak: number;
    selectedCharacter: {
      slug: string;
      imageUrl: string;
    } | null;
  } | null;
}): UserProfile {
  const xp = user.profile?.totalXP ?? 0;
  const level = user.profile?.currentLevel ?? calculateLevel(xp);
  const charSlug =
    user.profile?.selectedCharacter?.slug === "lilis" ? "lilis" : "mas_jaka";

  return {
    id: user.id,
    nama: user.username || user.name,
    email: user.email,
    avatar:
      user.profile?.selectedCharacter?.imageUrl || "/images/avatar/mas_jaka.png",
    xp,
    level,
    xpMax: getXpForNextLevel(level),
    characterId: charSlug,
    mode: "api",
  };
}

export async function registerUserInDb(input: RegisterUserInput) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedUsername = input.username.trim();
  const displayName = (input.name ?? normalizedUsername).trim();

  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: normalizedEmail }, { username: normalizedUsername }],
    },
    select: { email: true, username: true },
  });

  if (existing) {
    if (existing.email === normalizedEmail) {
      throw new Error("Email ini sudah terdaftar. Silakan masuk dengan akun Anda.");
    }
    throw new Error("Nama pengguna sudah digunakan. Silakan pilih nama lain.");
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.$transaction(async (tx) => {
    const requestedCharSlug = input.guestProgress?.characterSlug ?? "mas_jaka";
    const character =
      (await tx.character.findUnique({ where: { slug: requestedCharSlug } })) ??
      (await tx.character.findFirst({ where: { isActive: true } }));

    const user = await tx.user.create({
      data: {
        name: displayName,
        username: normalizedUsername,
        email: normalizedEmail,
        passwordHash,
        role: "PLAYER",
        lastLoginAt: new Date(),
      },
    });

    // Safe guest migration: only validate against real starter quests (xpRequired <= 150)
    // Never trust arbitrary XP numbers from client localStorage.
    let migratedXp = 0;
    let migratedScore = 0;
    const validMigratedQuests: Array<{ id: string; islandId: string }> = [];

    if (
      input.guestProgress?.completedQuestSlugs &&
      input.guestProgress.completedQuestSlugs.length > 0
    ) {
      const eligibleQuests = await tx.quest.findMany({
        where: {
          slug: { in: input.guestProgress.completedQuestSlugs.slice(0, 5) },
          isActive: true,
          type: { not: "DAILY_CHALLENGE" },
          xpRequired: { lte: 150 },
        },
        select: { id: true, islandId: true, rewardXP: true },
      });

      for (const q of eligibleQuests) {
        validMigratedQuests.push({ id: q.id, islandId: q.islandId });
        migratedXp += Math.min(q.rewardXP, 150);
        migratedScore += 75;
      }
    }

    const level = calculateLevel(migratedXp);

    await tx.gameProfile.create({
      data: {
        userId: user.id,
        selectedCharacterId: character?.id ?? null,
        totalXP: migratedXp,
        currentLevel: level,
        totalScore: migratedScore,
      },
    });

    const islands = await tx.island.findMany({ where: { isActive: true } });
    const migratedByIsland = new Map<string, number>();
    for (const mq of validMigratedQuests) {
      migratedByIsland.set(mq.islandId, (migratedByIsland.get(mq.islandId) ?? 0) + 1);
    }

    if (islands.length > 0) {
      await tx.userIslandProgress.createMany({
        data: islands.map((island) => {
          const completedCount = migratedByIsland.get(island.id) ?? 0;
          return {
            userId: user.id,
            islandId: island.id,
            isUnlocked: true,
            completedQuestCount: completedCount,
            discoveredAt: completedCount > 0 ? new Date() : null,
          };
        }),
        skipDuplicates: true,
      });
    }

    const allQuests = await tx.quest.findMany({
      where: { isActive: true, type: { not: "DAILY_CHALLENGE" } },
      select: { id: true, xpRequired: true },
    });
    const migratedQuestSet = new Set(validMigratedQuests.map((q) => q.id));

    if (allQuests.length > 0) {
      await tx.userQuestProgress.createMany({
        data: allQuests.map((q) => {
          const completed = migratedQuestSet.has(q.id);
          return {
            userId: user.id,
            questId: q.id,
            isUnlocked: completed || migratedXp >= q.xpRequired,
            isCompleted: completed,
            bestScore: completed ? 75 : 0,
            completedAt: completed ? new Date() : null,
          };
        }),
        skipDuplicates: true,
      });
    }

    await syncWeeklyMissionsForUser(tx, user.id);
    await syncUserBadges(tx, user.id);

    return tx.user.findUniqueOrThrow({
      where: { id: user.id },
      include: {
        profile: {
          include: { selectedCharacter: true },
        },
      },
    });
  });

  return {
    user: created,
    profile: formatUserProfileResponse(created),
  };
}

export async function authenticateUserInDb(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      profile: {
        include: { selectedCharacter: true },
      },
    },
  });

  if (!user) {
    throw new Error("Email atau kata sandi tidak sesuai.");
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new Error("Email atau kata sandi tidak sesuai.");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    include: {
      profile: {
        include: { selectedCharacter: true },
      },
    },
  });

  return {
    user: updated,
    profile: formatUserProfileResponse(updated),
  };
}

export async function getUserWithProfileById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: {
        include: { selectedCharacter: true },
      },
    },
  });

  if (!user) return null;

  return {
    user,
    profile: formatUserProfileResponse(user),
  };
}
