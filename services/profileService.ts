import {
  getDemoPlayerStats,
  loadDemoState,
  updateDemoProfile,
} from "@/lib/demoStorage";
import { apiRequest, getSessionMode } from "./apiClient";
import type {
  PlayerStats,
  QuestAttemptSummary,
  UserProfile,
} from "@/types/game";

export async function fetchUserProfile(): Promise<UserProfile> {
  if (getSessionMode() === "demo") {
    return loadDemoState().user;
  }
  const res = await apiRequest<UserProfile>("/auth/me");
  return res.data;
}

export async function updateUserProfile(payload: {
  nama?: string;
  avatar?: string;
  characterId?: "mas_jaka" | "lilis";
}): Promise<UserProfile> {
  if (getSessionMode() === "demo") {
    return updateDemoProfile(payload);
  }

  const body: Record<string, string> = {};
  if (payload.nama) body.username = payload.nama.trim();
  if (payload.avatar) body.avatarUrl = payload.avatar;
  if (payload.characterId) body.characterSlug = payload.characterId;

  const res = await apiRequest<UserProfile>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  return res.data;
}

export async function fetchPlayerStats(fallbackXp = 0): Promise<PlayerStats> {
  if (getSessionMode() === "demo") {
    return getDemoPlayerStats();
  }

  try {
    const res = await apiRequest<{
      stats: PlayerStats;
      recentAttempts?: QuestAttemptSummary[];
    }>("/profile/stats");
    if (res.data?.stats) {
      return res.data.stats;
    }
  } catch {
    // Graceful fallback when database unavailable
  }

  return {
    totalXP: fallbackXp,
    pulauDijelajahi: 0,
    questSelesai: 0,
    menitBermain: 0,
    questPerfect: 0,
    pulauKomplit: 0,
  };
}

export async function fetchRecentQuestHistory(): Promise<QuestAttemptSummary[]> {
  if (getSessionMode() === "demo") {
    return [];
  }
  try {
    const res = await apiRequest<{
      recentAttempts?: QuestAttemptSummary[];
    }>("/profile/stats");
    return res.data?.recentAttempts ?? [];
  } catch {
    return [];
  }
}
