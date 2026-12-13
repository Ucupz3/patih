import {
  claimDemoWeeklyTask,
  getDemoBerandaData,
  submitDemoDailyQuiz,
} from "@/lib/demoStorage";
import { calculateLevel, getXpForNextLevel } from "@/lib/gameRules";
import { apiRequest, getSessionMode } from "./apiClient";
import type {
  BerandaData,
  DailyQuizResult,
  UserProfile,
  WeeklyTask,
} from "@/types/game";

export async function fetchBerandaData(): Promise<BerandaData> {
  if (getSessionMode() === "demo") {
    return getDemoBerandaData();
  }

  const res = await apiRequest<BerandaData>("/beranda");
  return res.data;
}

export async function submitDailyQuizAnswer(
  optionId: string,
  _currentUser?: UserProfile
): Promise<{
  result: DailyQuizResult;
  updatedUser: UserProfile;
  updatedTasks?: WeeklyTask[];
}> {
  void _currentUser;
  if (getSessionMode() === "demo") {
    const res = submitDemoDailyQuiz(optionId);
    return {
      result: res.result,
      updatedUser: res.user,
      updatedTasks: res.tasks,
    };
  }

  const res = await apiRequest<{
    result: DailyQuizResult;
    updatedUser: UserProfile;
    updatedTasks: WeeklyTask[];
  }>("/daily-quiz/submit", {
    method: "POST",
    body: JSON.stringify({ selectedOptionId: optionId }),
  });

  return res.data;
}

export async function claimWeeklyTaskReward(
  taskId: string,
  currentUser: UserProfile
): Promise<{
  updatedUser: UserProfile;
  updatedTasks?: WeeklyTask[];
}> {
  if (getSessionMode() === "demo") {
    const res = claimDemoWeeklyTask(taskId);
    return { updatedUser: res.user, updatedTasks: res.tasks };
  }

  const res = await apiRequest<{
    xpGained: number;
    newTotalXp: number;
    newLevel: number;
    tasks: WeeklyTask[];
  }>(`/missions/${encodeURIComponent(taskId)}/claim`, {
    method: "POST",
  });

  const newXp = res.data.newTotalXp ?? currentUser.xp;
  const newLevel = res.data.newLevel ?? calculateLevel(newXp);
  return {
    updatedUser: {
      ...currentUser,
      xp: newXp,
      level: newLevel,
      xpMax: getXpForNextLevel(newLevel),
    },
    updatedTasks: res.data.tasks,
  };
}
