import {
  DEMO_DAILY_QUIZ_POOL,
  DEMO_LEADERBOARD_RIVALS,
  DEMO_QUESTS,
  INITIAL_DEMO_WEEKLY_TASKS,
  getDemoDailyQuiz,
} from "./demoData";
import {
  calculateLevel,
  evaluateQuestSubmission,
  getXpForNextLevel,
  rankLeaderboard,
} from "./gameRules";
import type {
  BerandaData,
  DailyQuiz,
  DailyQuizResult,
  IslandSlug,
  LeaderboardPlayer,
  PlayerStats,
  QuestAnswerInput,
  QuestSubmissionResult,
  UserProfile,
  WeeklyTask,
} from "@/types/game";

const DEMO_STATE_KEY = "nusa_quest_demo_state_v1";

interface CompletedMarkerRecord {
  markerId: string;
  islandSlug: IslandSlug;
  bestScore: number;
  attempts: number;
  perfectCount: number;
}

export interface DemoGameState {
  user: UserProfile;
  dailyQuiz: DailyQuiz;
  weeklyTasks: WeeklyTask[];
  completedMarkers: Record<string, CompletedMarkerRecord>;
  totalSecondsPlayed: number;
}

function createDefaultDemoState(): DemoGameState {
  const initialXp = 120;
  const level = calculateLevel(initialXp);
  return {
    user: {
      id: "demo-pendekar-01",
      nama: "Pendekar Nusantara",
      email: "penjelajah@nusaquest.id",
      avatar: "/images/avatar/mas_jaka.png",
      xp: initialXp,
      level,
      xpMax: getXpForNextLevel(level),
      characterId: "mas_jaka",
      mode: "demo",
    },
    dailyQuiz: getDemoDailyQuiz(),
    weeklyTasks: INITIAL_DEMO_WEEKLY_TASKS.map((task) => ({ ...task })),
    completedMarkers: {},
    totalSecondsPlayed: 720, // 12 minutes initial log
  };
}

export function loadDemoState(): DemoGameState {
  if (typeof window === "undefined") {
    return createDefaultDemoState();
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STATE_KEY);
    if (!raw) {
      const fresh = createDefaultDemoState();
      saveDemoState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as DemoGameState;
    if (!parsed?.user?.nama) {
      const fresh = createDefaultDemoState();
      saveDemoState(fresh);
      return fresh;
    }
    return parsed;
  } catch {
    return createDefaultDemoState();
  }
}

export function saveDemoState(state: DemoGameState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDemoState(): DemoGameState {
  const fresh = createDefaultDemoState();
  saveDemoState(fresh);
  return fresh;
}

function syncTaskProgress(
  tasks: WeeklyTask[],
  updates: Partial<Record<WeeklyTask["type"], number>>
): WeeklyTask[] {
  return tasks.map((task) => {
    const nextValue = updates[task.type];
    if (nextValue === undefined) return task;
    const clamped = Math.min(task.target, Math.max(task.progress, nextValue));
    const progressPercent = Math.min(100, Math.round((clamped / task.target) * 100));
    return {
      ...task,
      progress: clamped,
      progressPercent,
      isCompleted: clamped >= task.target,
    };
  });
}

function addXpToUser(user: UserProfile, xpGained: number): UserProfile {
  const newXp = Math.max(0, user.xp + xpGained);
  const newLevel = calculateLevel(newXp);
  return {
    ...user,
    xp: newXp,
    level: newLevel,
    xpMax: getXpForNextLevel(newLevel),
  };
}

export function getDemoBerandaData(): BerandaData {
  const state = loadDemoState();
  return {
    user: state.user,
    quizHarian: state.dailyQuiz,
    tasks: state.weeklyTasks,
  };
}

export function submitDemoDailyQuiz(optionId: string): {
  result: DailyQuizResult;
  user: UserProfile;
  tasks: WeeklyTask[];
} {
  const state = loadDemoState();
  if (state.dailyQuiz.sudahDikerjakan && state.dailyQuiz.result) {
    return {
      result: state.dailyQuiz.result,
      user: state.user,
      tasks: state.weeklyTasks,
    };
  }

  const source =
    DEMO_DAILY_QUIZ_POOL.find((q) => q.id === state.dailyQuiz.id) ??
    DEMO_DAILY_QUIZ_POOL[0];
  const isCorrect = optionId === source.correctOptionId;
  const xpGained = isCorrect ? source.xpReward : 20;

  const result: DailyQuizResult = {
    selectedOptionId: optionId,
    correctOptionId: source.correctOptionId,
    isCorrect,
    xpGained,
    explanation: source.explanation,
  };

  const updatedUser = addXpToUser(state.user, xpGained);
  const updatedTasks = syncTaskProgress(state.weeklyTasks, {
    login_streak: 1,
    collect_xp: updatedUser.xp,
  });

  const nextState: DemoGameState = {
    ...state,
    user: updatedUser,
    dailyQuiz: {
      ...state.dailyQuiz,
      sudahDikerjakan: true,
      jawabanBenarOptionId: source.correctOptionId,
      result,
    },
    weeklyTasks: updatedTasks,
  };

  saveDemoState(nextState);
  return { result, user: updatedUser, tasks: updatedTasks };
}

export function claimDemoWeeklyTask(taskId: string): {
  user: UserProfile;
  tasks: WeeklyTask[];
  xpGained: number;
} {
  const state = loadDemoState();
  const targetTask = state.weeklyTasks.find((t) => t.id === taskId);
  if (!targetTask || !targetTask.isCompleted || targetTask.sudahClaim) {
    return { user: state.user, tasks: state.weeklyTasks, xpGained: 0 };
  }

  const updatedUser = addXpToUser(state.user, targetTask.xpReward);
  const updatedTasks = syncTaskProgress(
    state.weeklyTasks.map((t) =>
      t.id === taskId ? { ...t, sudahClaim: true } : t
    ),
    { collect_xp: updatedUser.xp }
  );

  saveDemoState({
    ...state,
    user: updatedUser,
    weeklyTasks: updatedTasks,
  });

  return {
    user: updatedUser,
    tasks: updatedTasks,
    xpGained: targetTask.xpReward,
  };
}

export function submitDemoQuest(
  markerId: string,
  answers: QuestAnswerInput[],
  timeSpentSec: number
): { result: QuestSubmissionResult; user: UserProfile } {
  const state = loadDemoState();
  const questEntry = DEMO_QUESTS.find(
    (entry) => entry.marker.id === markerId || entry.marker.slug === markerId
  );

  if (!questEntry) {
    throw new Error("Quest tidak ditemukan.");
  }

  const baseResult = evaluateQuestSubmission(
    questEntry.questions,
    answers,
    questEntry.marker.xpReward,
    timeSpentSec
  );

  const prevLevel = state.user.level;
  const updatedUser = addXpToUser(state.user, baseResult.xpGained);

  const existingRecord = state.completedMarkers[questEntry.marker.id];
  const updatedCompletedMarkers: Record<string, CompletedMarkerRecord> = {
    ...state.completedMarkers,
    [questEntry.marker.id]: {
      markerId: questEntry.marker.id,
      islandSlug: questEntry.marker.islandSlug,
      bestScore: Math.max(existingRecord?.bestScore ?? 0, baseResult.score),
      attempts: (existingRecord?.attempts ?? 0) + 1,
      perfectCount:
        (existingRecord?.perfectCount ?? 0) + (baseResult.isPerfect ? 1 : 0),
    },
  };

  const completedCount = Object.keys(updatedCompletedMarkers).length;
  const perfectTotal = Object.values(updatedCompletedMarkers).reduce(
    (sum, rec) => sum + (rec.perfectCount > 0 ? 1 : 0),
    0
  );

  const updatedTasks = syncTaskProgress(state.weeklyTasks, {
    complete_levels: completedCount,
    perfect_score: perfectTotal,
    collect_xp: updatedUser.xp,
  });

  saveDemoState({
    ...state,
    user: updatedUser,
    completedMarkers: updatedCompletedMarkers,
    weeklyTasks: updatedTasks,
    totalSecondsPlayed: state.totalSecondsPlayed + Math.max(15, timeSpentSec),
  });

  return {
    result: {
      ...baseResult,
      newTotalXp: updatedUser.xp,
      newLevel: updatedUser.level,
      leveledUp: updatedUser.level > prevLevel,
    },
    user: updatedUser,
  };
}

export function updateDemoProfile(payload: {
  nama?: string;
  avatar?: string;
  characterId?: "mas_jaka" | "lilis";
}): UserProfile {
  const state = loadDemoState();
  const updatedUser: UserProfile = {
    ...state.user,
    nama: payload.nama ? payload.nama.trim() : state.user.nama,
    avatar: payload.avatar ?? state.user.avatar,
    characterId: payload.characterId ?? state.user.characterId,
  };
  saveDemoState({ ...state, user: updatedUser });
  return updatedUser;
}

export function getDemoPlayerStats(): PlayerStats {
  const state = loadDemoState();
  const records = Object.values(state.completedMarkers);
  const exploredIslands = new Set(records.map((r) => r.islandSlug));

  // Count islands where every marker in that island is completed
  const markersByIsland = new Map<IslandSlug, string[]>();
  for (const q of DEMO_QUESTS) {
    const arr = markersByIsland.get(q.marker.islandSlug) ?? [];
    arr.push(q.marker.id);
    markersByIsland.set(q.marker.islandSlug, arr);
  }
  let completedIslands = 0;
  for (const [, markerIds] of markersByIsland) {
    if (markerIds.every((id) => Boolean(state.completedMarkers[id]))) {
      completedIslands += 1;
    }
  }

  const perfectQuests = records.reduce((sum, rec) => sum + rec.perfectCount, 0);

  return {
    totalXP: state.user.xp,
    pulauDijelajahi: exploredIslands.size,
    questSelesai: records.length,
    menitBermain: Math.floor(state.totalSecondsPlayed / 60),
    questPerfect: perfectQuests,
    pulauKomplit: completedIslands,
  };
}

export function getDemoLeaderboard(): LeaderboardPlayer[] {
  const state = loadDemoState();
  const entries = [
    ...DEMO_LEADERBOARD_RIVALS,
    {
      id: state.user.id,
      name: state.user.nama,
      avatar: state.user.avatar,
      xp: state.user.xp,
      level: state.user.level,
      isCurrentUser: true,
    },
  ];
  return rankLeaderboard(entries);
}
