import { DEMO_QUESTS } from "@/lib/demoData";
import { loadDemoState, submitDemoQuest } from "@/lib/demoStorage";
import { isMarkerUnlocked, shuffleItems } from "@/lib/gameRules";
import { apiRequest, getSessionMode } from "./apiClient";
import type {
  QuestAnswerInput,
  QuestQuestion,
  QuestSession,
  QuestSubmissionResult,
  UserProfile,
} from "@/types/game";

export async function startOrResumeQuest(markerId: string): Promise<QuestSession> {
  if (getSessionMode() === "demo") {
    const state = loadDemoState();
    const entry = DEMO_QUESTS.find(
      (item) => item.marker.id === markerId || item.marker.slug === markerId
    );
    if (!entry) {
      throw new Error("Lokasi quest tidak ditemukan di Peta Nusantara.");
    }
    if (!isMarkerUnlocked(state.user.xp, entry.marker.xpRequired)) {
      throw new Error(
        `XP belum mencukupi. Dibutuhkan ${entry.marker.xpRequired} XP untuk membuka ${entry.marker.name}.`
      );
    }

    const shuffledQuestions: QuestQuestion[] = shuffleItems(entry.questions).map(
      (q) => ({
        ...q,
        options: shuffleItems(q.options),
      })
    );

    return {
      sessionId: `demo-session-${entry.marker.id}-${Date.now()}`,
      markerId: entry.marker.id,
      markerName: entry.marker.name,
      wilayah: entry.marker.wilayah,
      xpReward: entry.marker.xpReward,
      questions: shuffledQuestions,
    };
  }

  const res = await apiRequest<QuestSession>("/quests/start", {
    method: "POST",
    body: JSON.stringify({ questIdOrSlug: markerId }),
  });

  return res.data;
}

export async function submitQuestSession(
  session: QuestSession,
  answers: QuestAnswerInput[],
  timeSpentSec: number
): Promise<{ result: QuestSubmissionResult; updatedUser?: UserProfile }> {
  if (getSessionMode() === "demo") {
    const { result, user } = submitDemoQuest(
      session.markerId,
      answers,
      timeSpentSec
    );
    return { result, updatedUser: user };
  }

  const res = await apiRequest<{
    result: QuestSubmissionResult;
    updatedUser: UserProfile;
    newlyEarnedBadges?: string[];
  }>(`/quests/${encodeURIComponent(session.sessionId)}/submit`, {
    method: "POST",
    body: JSON.stringify({
      answers: answers.map((a) => ({
        questionId: a.quiz_id,
        selectedOptionId: a.selected_option_id,
      })),
      timeSpentSec: Math.max(1, Math.round(timeSpentSec)),
    }),
  });

  return {
    result: res.data.result,
    updatedUser: res.data.updatedUser,
  };
}

export async function endQuestSession(sessionId: string): Promise<void> {
  if (!sessionId || getSessionMode() === "demo") return;
  try {
    await apiRequest(`/quests/${encodeURIComponent(sessionId)}/abandon`, {
      method: "POST",
    });
  } catch {
    // Non-blocking cleanup
  }
}
