import { getDemoLeaderboard } from "@/lib/demoStorage";
import { apiRequest, getSessionMode } from "./apiClient";
import type { LeaderboardPlayer } from "@/types/game";

export async function fetchLeaderboard(
  page = 1,
  limit = 50
): Promise<LeaderboardPlayer[]> {
  if (getSessionMode() === "demo") {
    return getDemoLeaderboard();
  }

  const res = await apiRequest<{
    players: LeaderboardPlayer[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(`/leaderboard?page=${page}&limit=${limit}`);

  return res.data.players ?? [];
}
