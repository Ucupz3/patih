"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getSessionMode } from "@/services/apiClient";
import { enterDemoExpedition, logoutUser } from "@/services/authService";
import { fetchUserProfile } from "@/services/profileService";
import type { AuthSessionMode, UserProfile } from "@/types/game";

export interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "error" | "info";
}

interface GameContextValue {
  user: UserProfile | null;
  mode: AuthSessionMode | null;
  isHydrated: boolean;
  isLoadingUser: boolean;
  setUser: (user: UserProfile | null) => void;
  refreshUser: () => Promise<UserProfile | null>;
  startDemoSession: () => UserProfile;
  signOut: () => void;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<AuthSessionMode | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    []
  );

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const activeMode = getSessionMode();
    if (!activeMode) {
      setUser(null);
      setMode(null);
      setIsLoadingUser(false);
      return null;
    }

    setMode(activeMode);
    setIsLoadingUser(true);
    try {
      const profile = await fetchUserProfile();
      setUser(profile);
      return profile;
    } catch {
      setUser(null);
      setMode(null);
      return null;
    } finally {
      setIsLoadingUser(false);
    }
  }, []);

  const startDemoSession = useCallback(() => {
    const demoUser = enterDemoExpedition();
    setUser(demoUser);
    setMode("demo");
    setIsLoadingUser(false);
    return demoUser;
  }, []);

  const signOut = useCallback(() => {
    logoutUser();
    setUser(null);
    setMode(null);
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("autostart") === "1" && !getSessionMode()) {
        const demoUser = enterDemoExpedition();
        if (!active) return;
        setUser(demoUser);
        setMode("demo");
        setIsLoadingUser(false);
        setIsHydrated(true);
        return;
      }

      await refreshUser();
      if (active) setIsHydrated(true);
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  return (
    <GameContext.Provider
      value={{
        user,
        mode,
        isHydrated,
        isLoadingUser,
        setUser,
        refreshUser,
        startDemoSession,
        signOut,
        notify,
      }}
    >
      {children}

      {/* Non-intrusive toast stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2 lg:bottom-6 lg:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-xl transition-all ${
              toast.tone === "success"
                ? "border-[#2e9e75]/50 bg-[#18241e] text-[#dcf7eb]"
                : toast.tone === "error"
                  ? "border-[#d05344]/50 bg-[#291715] text-[#fde4e1]"
                  : "border-[#d4a843]/40 bg-[#231d17] text-[#f6efe2]"
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </GameContext.Provider>
  );
}

export function useGameSession() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGameSession harus dipakai di dalam GameProvider.");
  }
  return ctx;
}
