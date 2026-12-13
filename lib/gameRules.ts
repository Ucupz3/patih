import type {
  BadgeCategory,
  LeaderboardPlayer,
  PlayerStats,
  QuestAnswerInput,
  QuestQuestion,
  QuestSubmissionResult,
} from "@/types/game";

export const XP_PER_LEVEL = 500;

export function calculateLevel(totalXp: number): number {
  const safeXp = Math.max(0, Math.floor(totalXp));
  return Math.floor(safeXp / XP_PER_LEVEL) + 1;
}

export function getXpForNextLevel(level: number): number {
  return Math.max(1, Math.floor(level)) * XP_PER_LEVEL;
}

export function getXpForCurrentLevel(level: number): number {
  return Math.max(0, Math.floor(level) - 1) * XP_PER_LEVEL;
}

export function getLevelProgressPercent(totalXp: number, level?: number): number {
  const safeXp = Math.max(0, totalXp);
  const resolvedLevel = level ?? calculateLevel(safeXp);
  const floorXp = getXpForCurrentLevel(resolvedLevel);
  const nextXp = getXpForNextLevel(resolvedLevel);
  const span = Math.max(1, nextXp - floorXp);
  return Math.min(100, Math.max(0, Math.round(((safeXp - floorXp) / span) * 100)));
}

export function isMarkerUnlocked(userXp: number, xpRequired: number): boolean {
  return Number(userXp) >= Number(xpRequired);
}

export function getRemainingXp(userXp: number, xpRequired: number): number {
  return Math.max(0, Number(xpRequired) - Number(userXp));
}

export function getUnlockProgressPercent(userXp: number, xpRequired: number): number {
  if (xpRequired <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round((Math.max(0, userXp) / xpRequired) * 100)));
}

export function evaluateBadgeTier(category: BadgeCategory, stats: PlayerStats): number {
  const value = Number(stats[category.statKey] ?? 0);
  if (value >= category.tiers[2].threshold) return 2;
  if (value >= category.tiers[1].threshold) return 1;
  if (value >= category.tiers[0].threshold) return 0;
  return -1;
}

export function getUnlockedBadgeCount(
  categories: BadgeCategory[],
  stats: PlayerStats
): number {
  return categories.reduce(
    (acc, category) => acc + (evaluateBadgeTier(category, stats) >= 0 ? 1 : 0),
    0
  );
}

export function evaluateQuestSubmission(
  questions: QuestQuestion[],
  answers: QuestAnswerInput[],
  baseXpReward: number,
  timeSpentSec: number
): QuestSubmissionResult {
  const totalCount = questions.length;
  if (totalCount === 0) {
    return {
      score: 0,
      correctCount: 0,
      totalCount: 0,
      xpGained: 0,
      isPerfect: false,
      timeSpentSec: Math.max(1, Math.round(timeSpentSec)),
    };
  }

  const answerMap = new Map<string, string>();
  for (const ans of answers) {
    answerMap.set(ans.quiz_id, ans.selected_option_id);
  }

  let correctCount = 0;
  for (const q of questions) {
    if (q.correctOptionId && answerMap.get(q.id) === q.correctOptionId) {
      correctCount += 1;
    }
  }

  const score = Math.round((correctCount / totalCount) * 100);
  const isPerfect = correctCount === totalCount;
  const accuracyRatio = correctCount / totalCount;
  const perfectBonus = isPerfect ? Math.round(baseXpReward * 0.2) : 0;
  const participationFloor = Math.max(15, Math.round(baseXpReward * 0.2));
  const xpGained =
    correctCount === 0
      ? participationFloor
      : Math.round(baseXpReward * accuracyRatio) + perfectBonus;

  return {
    score,
    correctCount,
    totalCount,
    xpGained,
    isPerfect,
    timeSpentSec: Math.max(1, Math.round(timeSpentSec)),
  };
}

export function rankLeaderboard(
  players: Omit<LeaderboardPlayer, "rank">[]
): LeaderboardPlayer[] {
  return [...players]
    .sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return a.name.localeCompare(b.name, "id");
    })
    .map((player, index) => ({
      ...player,
      rank: index + 1,
    }));
}

export function shuffleItems<T>(items: T[], rng: () => number = Math.random): T[] {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

export function validateUsername(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Nama tidak boleh kosong.";
  if (trimmed.length < 3) return "Nama minimal 3 karakter.";
  if (trimmed.length > 50) return "Nama maksimal 50 karakter.";
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Email wajib diisi.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) return "Format email tidak valid.";
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return "Kata sandi wajib diisi.";
  if (value.length < 8) return "Kata sandi minimal 8 karakter.";
  return null;
}

export function formatDuration(seconds: number): string {
  const safeSec = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  if (mins === 0) return `${secs} dtk`;
  return `${mins} mnt ${secs.toString().padStart(2, "0")} dtk`;
}
