"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useGameSession } from "@/hooks/useGameSession";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { formatDuration } from "@/lib/gameRules";
import {
  endQuestSession,
  startOrResumeQuest,
  submitQuestSession,
} from "@/services/questService";
import {
  Button,
  ErrorState,
  LoadingState,
  Modal,
  ProgressBar,
} from "@/components/ui/GamePrimitives";
import type {
  QuestAnswerInput,
  QuestSession,
  QuestSubmissionResult,
} from "@/types/game";

type PlayPhase = "loading" | "playing" | "paused" | "completed" | "error";

export function QuestArenaView({ markerId }: { markerId: string }) {
  const router = useRouter();
  const { setUser, notify, mode, isHydrated } = useGameSession();
  const { muted, toggleMute, playSelect, playVictory } = useSoundEffects();

  const [phase, setPhase] = useState<PlayPhase>("loading");
  const [session, setSession] = useState<QuestSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<QuestAnswerInput[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuestSubmissionResult | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  const sessionIdRef = useRef<string | null>(null);

  const initQuest = useCallback(async () => {
    setPhase("loading");
    setError(null);
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setAnswers([]);
    setResult(null);
    setElapsedSec(0);

    try {
      const started = await startOrResumeQuest(markerId);
      if (started.questions.length === 0) {
        throw new Error("Belum ada soal yang tersedia untuk quest ini.");
      }
      setSession(started);
      sessionIdRef.current = started.sessionId;
      setPhase("playing");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memulai sesi quest."
      );
      setPhase("error");
    }
  }, [markerId]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!mode) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    async function run() {
      try {
        const started = await startOrResumeQuest(markerId);
        if (cancelled) return;
        if (started.questions.length === 0) {
          throw new Error("Belum ada soal yang tersedia untuk quest ini.");
        }
        setSession(started);
        sessionIdRef.current = started.sessionId;
        setPhase("playing");
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Gagal memulai sesi quest."
        );
        setPhase("error");
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [isHydrated, mode, router, markerId]);

  // Mirror state to document.body.dataset.state for accessibility/testability
  useEffect(() => {
    document.body.dataset.state =
      phase === "completed" ? "gameover" : phase;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  // Live timer ticking only during active play
  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const handleExitToMap = useCallback(async () => {
    if (sessionIdRef.current && phase !== "completed") {
      await endQuestSession(sessionIdRef.current);
    }
    router.push("/peta");
  }, [phase, router]);

  const handleNextOrSubmit = useCallback(async () => {
    if (!session || !selectedOptionId || submitting) return;
    const currentQuestion = session.questions[currentIndex];
    const nextAnswers: QuestAnswerInput[] = [
      ...answers,
      { quiz_id: currentQuestion.id, selected_option_id: selectedOptionId },
    ];
    setAnswers(nextAnswers);

    if (currentIndex + 1 < session.questions.length) {
      playSelect();
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionId(null);
      return;
    }

    setSubmitting(true);
    try {
      const { result: submittedResult, updatedUser } = await submitQuestSession(
        session,
        nextAnswers,
        Math.max(1, elapsedSec)
      );
      if (updatedUser) {
        setUser(updatedUser);
      }
      setResult(submittedResult);
      setPhase("completed");
      playVictory();
      notify(`Quest selesai! +${submittedResult.xpGained} XP`, "success");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengirimkan hasil quest."
      );
      setPhase("error");
    } finally {
      setSubmitting(false);
    }
  }, [
    session,
    selectedOptionId,
    submitting,
    currentIndex,
    answers,
    elapsedSec,
    playSelect,
    playVictory,
    setUser,
    notify,
  ]);

  // Keyboard shortcuts: 1-4 select option, Enter next, Escape/P pause, M mute
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "m" || e.key === "M") {
        toggleMute();
        return;
      }
      if (e.key === "Escape" || e.key === "p" || e.key === "P") {
        if (phase === "playing") setPhase("paused");
        else if (phase === "paused") setPhase("playing");
        return;
      }
      if (phase !== "playing" || !session) return;

      const currentQ = session.questions[currentIndex];
      const num = Number(e.key);
      if (num >= 1 && num <= 4 && currentQ?.options[num - 1]) {
        playSelect();
        setSelectedOptionId(currentQ.options[num - 1].id);
      } else if (e.key === "Enter" && selectedOptionId && !submitting) {
        handleNextOrSubmit();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    session,
    currentIndex,
    selectedOptionId,
    submitting,
    toggleMute,
    playSelect,
    handleNextOrSubmit,
  ]);

  if (phase === "loading") {
    return (
      <div className="min-h-screen bg-[#120f0c]">
        <LoadingState message="Membuka Gulungan Quest Nusantara..." />
      </div>
    );
  }

  if (phase === "error" || !session) {
    return (
      <div className="min-h-screen bg-[#120f0c]">
        <ErrorState
          title="Quest Tidak Dapat Dimulai"
          message={error || "Terjadi kendala saat menyiapkan sesi quest."}
          onRetry={handleExitToMap}
          actionLabel="Kembali ke Peta"
        />
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const progressPercent = Math.round(
    ((currentIndex + (phase === "completed" ? 1 : 0)) /
      session.questions.length) *
      100
  );

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#120f0c] text-[#f6efe2]">
      {/* Atmospheric Temple Key Art Backdrop */}
      <img
        src="/images/generated/quest-backdrop-temple.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#120f0c]/90 via-[#120f0c]/75 to-[#120f0c]/95"
      />

      {/* ── TOP GAME HUD ────────────────────────────────────────────── */}
      <header className="relative z-20 border-b border-[#d4a843]/15 bg-[#16120e]/90 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleExitToMap}
              aria-label="Keluar kembali ke Peta"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4a843]/25 bg-[#1f1a15] text-[#f6efe2] transition-colors hover:border-[#d4a843]/60"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[#f6efe2] sm:text-base">
                {session.markerName}
              </p>
              <p className="truncate text-xs text-[#b8a88c]">
                {session.wilayah} · Hadiah +{session.xpReward} XP
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#e4bc5e] tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDuration(elapsedSec)}</span>
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Aktifkan suara" : "Bisukan suara"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4a843]/20 bg-[#1f1a15] text-[#c8b99e] transition-colors hover:text-[#f6efe2]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setPhase((p) => (p === "paused" ? "playing" : "paused"))
              }
              aria-label="Jeda permainan"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4a843]/20 bg-[#1f1a15] text-[#c8b99e] transition-colors hover:text-[#f6efe2]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Question Progress Track */}
        <div className="mx-auto mt-3 flex max-w-4xl items-center gap-3">
          <ProgressBar
            percent={progressPercent}
            label="Progres soal quest"
            className="h-2"
          />
          <span className="shrink-0 font-mono text-xs font-semibold text-[#d6c9b0] tabular-nums">
            {currentIndex + 1}/{session.questions.length}
          </span>
        </div>
      </header>

      {/* ── ACTIVE QUESTION STAGE ───────────────────────────────────── */}
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-4 py-8 sm:px-8">
        {currentQuestion && phase !== "completed" && (
          <section className="w-full rounded-2xl border border-[#d4a843]/25 bg-[#1a1511]/95 p-6 shadow-2xl sm:p-8">
            <p className="font-mono text-xs font-semibold text-[#d4a843]">
              Soal {currentIndex + 1} dari {session.questions.length}
            </p>
            <h1 className="mt-2 text-lg font-semibold leading-relaxed text-[#f6efe2] sm:text-xl">
              {currentQuestion.question}
            </h1>

            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const letter = ["A", "B", "C", "D"][idx] ?? String(idx + 1);
                const isSelected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSelect();
                      setSelectedOptionId(opt.id);
                    }}
                    aria-pressed={isSelected}
                    className={`flex min-h-13 w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#d4a843] sm:text-base ${
                      isSelected
                        ? "border-[#d4a843] bg-[#282014] text-[#f6efe2] shadow-[0_0_0_1px_rgba(212,168,67,0.4)]"
                        : "border-[#d4a843]/15 bg-[#13100d] text-[#d6c9b0] hover:border-[#d4a843]/45 hover:bg-[#1f1914]"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isSelected
                          ? "bg-[#d4a843] text-[#14100c]"
                          : "bg-[#231d17] text-[#d4a843]"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="leading-snug">{opt.optionText}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#d4a843]/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#9f8f75]">
                Pintasan: Tombol 1–4 pilih · Enter lanjut · Esc jeda
              </p>
              <Button
                size="lg"
                disabled={!selectedOptionId}
                loading={submitting}
                onClick={handleNextOrSubmit}
              >
                {currentIndex + 1 === session.questions.length ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Selesaikan Quest
                  </>
                ) : (
                  <>
                    Soal Berikutnya
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </section>
        )}
      </main>

      {/* ── PAUSE MODAL ─────────────────────────────────────────────── */}
      <Modal
        open={phase === "paused"}
        onClose={() => setPhase("playing")}
        title="Quest Dijeda"
        subtitle={session.markerName}
        maxWidthClass="max-w-sm"
      >
        <p className="text-sm text-[#b8a88c]">
          Penghitung waktu berhenti sementara. Siap melanjutkan penjelajahan?
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Button
            size="lg"
            onClick={() => setPhase("playing")}
            className="w-full"
          >
            <Play className="h-4 w-4 fill-current" />
            Lanjutkan Quest
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={initQuest}
            className="w-full"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi dari Awal
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={handleExitToMap}
            className="w-full"
          >
            Kembali ke Peta Nusantara
          </Button>
        </div>
      </Modal>

      {/* ── VICTORY / RESULTS MODAL ─────────────────────────────────── */}
      {phase === "completed" && result && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quest-result-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#d4a843]/40 bg-[#1a1511] p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d4a843]/15 text-[#e4bc5e]">
              <Trophy className="h-8 w-8" />
            </div>

            <p className="text-xs font-semibold text-[#d4a843]">
              {session.markerName} · {session.wilayah}
            </p>
            <h2
              id="quest-result-title"
              className="mt-1 font-display text-2xl font-bold text-[#f6efe2]"
            >
              {result.score >= 70
                ? "Luar Bisa, Pendekar!"
                : "Terus Berlatih, Penjelajah!"}
            </h2>

            {/* Hero Score Readout */}
            <p
              className={`mt-5 font-mono text-6xl font-bold tabular-nums ${
                result.score >= 70 ? "text-[#5fd3a7]" : "text-[#e4bc5e]"
              }`}
            >
              {result.score}%
            </p>

            {result.leveledUp && result.newLevel && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#e4bc5e]">
                <Sparkles className="h-4 w-4" />
                Naik ke Level {result.newLevel}!
              </p>
            )}

            {/* Mastery Stats */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#13100d] px-3 py-3 ring-1 ring-[#d4a843]/15">
                <p className="font-mono text-lg font-bold text-[#e4bc5e] tabular-nums">
                  +{result.xpGained}
                </p>
                <p className="mt-0.5 text-xs text-[#9f8f75]">XP Diraih</p>
              </div>
              <div className="rounded-xl bg-[#13100d] px-3 py-3 ring-1 ring-[#d4a843]/15">
                <p className="font-mono text-lg font-bold text-[#f6efe2] tabular-nums">
                  {result.correctCount}/{result.totalCount}
                </p>
                <p className="mt-0.5 text-xs text-[#9f8f75]">Benar</p>
              </div>
              <div className="rounded-xl bg-[#13100d] px-3 py-3 ring-1 ring-[#d4a843]/15">
                <p className="font-mono text-lg font-bold text-[#f6efe2] tabular-nums">
                  {formatDuration(result.timeSpentSec)}
                </p>
                <p className="mt-0.5 text-xs text-[#9f8f75]">Waktu</p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <Button
                size="lg"
                data-start="true"
                onClick={initQuest}
                className="w-full"
              >
                <RotateCcw className="h-4 w-4" />
                Main Lagi
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => router.push("/peta")}
                className="w-full"
              >
                Kembali ke Peta Nusantara
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
