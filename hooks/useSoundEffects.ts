"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

const MUTE_KEY = "nusa_quest_muted";
const muteListeners = new Set<() => void>();

function subscribeMute(callback: () => void) {
  muteListeners.add(callback);
  return () => {
    muteListeners.delete(callback);
  };
}

function getMuteSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function getMuteServerSnapshot(): boolean {
  return false;
}

export function useSoundEffects() {
  const muted = useSyncExternalStore(
    subscribeMute,
    getMuteSnapshot,
    getMuteServerSnapshot
  );
  const audioCtxRef = useRef<AudioContext | null>(null);

  const toggleMute = useCallback(() => {
    const next = !getMuteSnapshot();
    try {
      window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
    muteListeners.forEach((listener) => listener());
  }, []);

  const getContext = useCallback((): AudioContext | null => {
    if (muted || typeof window === "undefined") return null;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, [muted]);

  const playTone = useCallback(
    (
      frequency: number,
      durationSec: number,
      type: OscillatorType = "sine",
      gainLevel = 0.08,
      delaySec = 0
    ) => {
      const ctx = getContext();
      if (!ctx) return;
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    },
    [getContext]
  );

  // Slendro-inspired warm tones
  const playSelect = useCallback(() => {
    playTone(523.25, 0.09, "triangle", 0.05);
  }, [playTone]);

  const playCorrect = useCallback(() => {
    playTone(523.25, 0.14, "triangle", 0.07, 0);
    playTone(659.25, 0.22, "triangle", 0.08, 0.08);
  }, [playTone]);

  const playWrong = useCallback(() => {
    playTone(261.63, 0.16, "sawtooth", 0.04, 0);
    playTone(220.0, 0.22, "sawtooth", 0.035, 0.09);
  }, [playTone]);

  const playVictory = useCallback(() => {
    playTone(392.0, 0.16, "triangle", 0.07, 0);
    playTone(523.25, 0.16, "triangle", 0.07, 0.1);
    playTone(659.25, 0.18, "triangle", 0.08, 0.2);
    playTone(783.99, 0.36, "sine", 0.09, 0.3);
  }, [playTone]);

  return {
    muted,
    toggleMute,
    playSelect,
    playCorrect,
    playWrong,
    playVictory,
  };
}
