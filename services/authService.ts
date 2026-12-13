import { loadDemoState, updateDemoProfile } from "@/lib/demoStorage";
import {
  apiRequest,
  clearAuthSession,
  getSessionMode,
  saveApiSession,
  saveDemoSession,
} from "./apiClient";
import { updateUserProfile } from "./profileService";
import type { UserProfile } from "@/types/game";

interface AuthResponseData {
  accessToken: string;
  user: UserProfile;
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ success: true; user: UserProfile }> {
  const res = await apiRequest<AuthResponseData>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });

  saveApiSession({ accessToken: res.data.accessToken });
  return { success: true, user: res.data.user };
}

export async function registerAccount(payload: {
  username: string;
  email: string;
  password: string;
}): Promise<{ success: true; user: UserProfile }> {
  // Safely collect guest progress for server-validated migration if user previously explored in local mode
  let guestProgress:
    | {
        characterSlug?: "mas_jaka" | "lilis";
        completedQuestSlugs?: string[];
      }
    | undefined;

  if (typeof window !== "undefined") {
    try {
      const demo = loadDemoState();
      const completedQuestSlugs = Object.keys(demo.completedMarkers);
      if (completedQuestSlugs.length > 0 || demo.user.characterId) {
        guestProgress = {
          characterSlug: demo.user.characterId,
          completedQuestSlugs,
        };
      }
    } catch {
      // Ignore storage read errors
    }
  }

  const res = await apiRequest<AuthResponseData>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      username: payload.username.trim(),
      email: payload.email.trim(),
      password: payload.password,
      guestProgress,
    }),
  });

  saveApiSession({ accessToken: res.data.accessToken });
  return { success: true, user: res.data.user };
}

export function enterDemoExpedition(): UserProfile {
  saveDemoSession();
  return loadDemoState().user;
}

export async function applyCharacterSelection(payload: {
  characterId: "mas_jaka" | "lilis";
  nama: string;
  avatar: string;
}): Promise<UserProfile> {
  const mode = getSessionMode();
  if (mode === "api") {
    return updateUserProfile({
      nama: payload.nama,
      avatar: payload.avatar,
      characterId: payload.characterId,
    });
  }
  saveDemoSession();
  return updateDemoProfile({
    nama: payload.nama,
    avatar: payload.avatar,
    characterId: payload.characterId,
  });
}

export function logoutUser(): void {
  const wasApi = getSessionMode() === "api";
  clearAuthSession();
  if (wasApi && typeof window !== "undefined") {
    void fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    }).catch(() => {});
  }
}
