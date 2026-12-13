"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Map as MapIcon,
  Sparkles,
  UserCheck,
  XCircle,
  Zap,
} from "lucide-react";
import { useGameSession } from "@/hooks/useGameSession";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { getLevelProgressPercent } from "@/lib/gameRules";
import {
  claimWeeklyTaskReward,
  fetchBerandaData,
  submitDailyQuizAnswer,
} from "@/services/berandaService";
import {
  Button,
  ErrorState,
  LoadingState,
  PlayerAvatar,
  ProgressBar,
} from "@/components/ui/GamePrimitives";
import type { BerandaData, WeeklyTaskType } from "@/types/game";

function TaskIcon({ type }: { type: WeeklyTaskType }) {
  switch (type) {
    case "complete_levels":
      return <MapIcon className="h-5 w-5 text-[#d4a843]" />;
    case "perfect_score":
      return <Sparkles className="h-5 w-5 text-[#d4a843]" />;
    case "login_streak":
      return <Flame className="h-5 w-5 text-[#d4a843]" />;
    case "collect_xp":
    default:
      return <Zap className="h-5 w-5 text-[#d4a843]" />;
  }
}

export function BerandaView() {
  const { setUser, notify } = useGameSession();
  const { playCorrect, playWrong, playVictory } = useSoundEffects();

  const [data, setData] = useState<BerandaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [claimingTaskId, setClaimingTaskId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchBerandaData();
      setData(res);
      setUser(res.user);
      if (res.quizHarian.result?.selectedOptionId) {
        setSelectedOptionId(res.quizHarian.result.selectedOptionId);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data Beranda."
      );
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await fetchBerandaData();
        if (cancelled) return;
        setData(res);
        setUser(res.user);
        if (res.quizHarian.result?.selectedOptionId) {
          setSelectedOptionId(res.quizHarian.result.selectedOptionId);
        }
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat data Beranda."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [setUser]);

  const handleAnswerDailyQuiz = async (optionId: string) => {
    if (!data || data.quizHarian.sudahDikerjakan || quizSubmitting) return;
    setSelectedOptionId(optionId);
    setQuizSubmitting(true);

    try {
      const { result, updatedUser, updatedTasks } = await submitDailyQuizAnswer(
        optionId,
        data.user
      );

      if (result.isCorrect) {
        playCorrect();
        notify(`Jawaban benar! +${result.xpGained} XP`, "success");
      } else {
        playWrong();
        notify(
          `Jawaban belum tepat. Kamu tetap meraih +${result.xpGained} XP partisipasi.`,
          "info"
        );
      }

      setUser(updatedUser);
      setData((prev) =>
        prev
          ? {
              user: updatedUser,
              quizHarian: {
                ...prev.quizHarian,
                sudahDikerjakan: true,
                jawabanBenarOptionId: result.correctOptionId,
                result,
              },
              tasks: updatedTasks ?? prev.tasks,
            }
          : prev
      );
    } catch (err) {
      setSelectedOptionId(null);
      notify(
        err instanceof Error ? err.message : "Gagal mengirim jawaban kuis.",
        "error"
      );
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleClaimTask = async (taskId: string) => {
    if (!data || claimingTaskId) return;
    setClaimingTaskId(taskId);
    try {
      const { updatedUser, updatedTasks } = await claimWeeklyTaskReward(
        taskId,
        data.user
      );
      const claimedTask = data.tasks.find((t) => t.id === taskId);
      playVictory();
      notify(
        `Hadiah misi diklaim! +${claimedTask?.xpReward ?? 0} XP`,
        "success"
      );
      setUser(updatedUser);
      setData((prev) =>
        prev
          ? {
              ...prev,
              user: updatedUser,
              tasks:
                updatedTasks ??
                prev.tasks.map((t) =>
                  t.id === taskId ? { ...t, sudahClaim: true } : t
                ),
            }
          : prev
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Gagal mengklaim hadiah misi.",
        "error"
      );
    } finally {
      setClaimingTaskId(null);
    }
  };

  if (loading) {
    return <LoadingState message="Memuat Beranda Ekspedisi..." />;
  }

  if (error || !data) {
    return (
      <ErrorState
        message={error || "Data Beranda tidak tersedia."}
        onRetry={loadData}
      />
    );
  }

  const { user, quizHarian, tasks } = data;
  const levelProgress = getLevelProgressPercent(user.xp, user.level);
  const claimedCount = tasks.filter((t) => t.sudahClaim).length;
  const claimableCount = tasks.filter(
    (t) => t.isCompleted && !t.sudahClaim
  ).length;

  return (
    <div className="min-h-screen w-full pb-12">
      {/* ── HERO BANNER ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-[#d4a843]/15">
        <img
          src="/images/bgfix.png"
          alt="Pemandangan Candi Borobudur dan terasering hijau Nusantara"
          className="h-56 w-full object-cover object-center sm:h-64 lg:h-72"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120f0c] via-[#120f0c]/78 to-[#120f0c]/45"
        />

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl flex-col justify-between gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-8 lg:px-10">
          <div>
            <p className="text-xs font-semibold text-[#f1cb6c] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
              Markas Ekspedisi · Level {user.level} ·{" "}
              {user.xp.toLocaleString("id-ID")} XP
            </p>
            <h1
              className="mt-1 font-display text-2xl font-bold text-[#f6efe2] sm:text-3xl lg:text-4xl"
              style={{ textWrap: "balance" }}
            >
              Selamat Datang, {user.nama}
            </h1>
          </div>

          <Link href="/peta" className="shrink-0">
            <Button size="lg">
              <Compass className="h-4 w-4" />
              Jelajahi Peta Nusantara
            </Button>
          </Link>
        </div>
      </section>

      {/* ── MAIN CONTENT GRID ───────────────────────────────────────── */}
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: Player Codex + Daily Quiz */}
          <div className="space-y-6 lg:col-span-6">
            {/* Player Overview Card */}
            <section className="rounded-2xl border border-[#d4a843]/20 bg-[#1a1511] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4a843]/15 pb-5">
                <div className="flex items-center gap-4">
                  <PlayerAvatar src={user.avatar} name={user.nama} size="lg" />
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#f6efe2]">
                      {user.nama}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#b8a88c]">
                      Pendekar Level {user.level} · Menuju Level{" "}
                      {user.level + 1}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href="/character-select">
                    <Button variant="ghost" size="sm">
                      <UserCheck className="h-4 w-4" />
                      Ganti Karakter
                    </Button>
                  </Link>
                  <Link href="/akun">
                    <Button variant="secondary" size="sm">
                      <Award className="h-4 w-4 text-[#d4a843]" />
                      Lencana
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#d6c9b0]">
                    Progres Pengalaman (XP)
                  </span>
                  <span className="font-mono font-semibold text-[#e4bc5e] tabular-nums">
                    {user.xp.toLocaleString("id-ID")} /{" "}
                    {user.xpMax.toLocaleString("id-ID")} XP
                  </span>
                </div>
                <ProgressBar
                  percent={levelProgress}
                  label="Progres XP menuju level selanjutnya"
                />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
                  <p className="font-mono text-xl font-bold text-[#e4bc5e] tabular-nums">
                    {user.xp.toLocaleString("id-ID")}
                  </p>
                  <p className="mt-1 text-xs text-[#9f8f75]">Total XP</p>
                </div>
                <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
                  <p className="font-mono text-xl font-bold text-[#f6efe2] tabular-nums">
                    {claimedCount}/{tasks.length}
                  </p>
                  <p className="mt-1 text-xs text-[#9f8f75]">Misi Diklaim</p>
                </div>
                <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
                  <p className="font-mono text-xl font-bold text-[#f6efe2] tabular-nums">
                    Lv.{user.level}
                  </p>
                  <p className="mt-1 text-xs text-[#9f8f75]">Tingkat</p>
                </div>
              </div>
            </section>

            {/* Daily Quiz Card */}
            <section className="rounded-2xl border border-[#d4a843]/20 bg-[#1a1511] p-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#d4a843]/15 pb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#f6efe2]">
                    Quiz Harian Nusantara
                  </h2>
                  <p className="mt-0.5 text-xs text-[#b8a88c]">
                    Hadiah +{quizHarian.xpReward} XP · Tantangan sejarah harian
                  </p>
                </div>
                {quizHarian.sudahDikerjakan && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5fd3a7]">
                    <CheckCircle2 className="h-4 w-4" />
                    Selesai Hari Ini
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm font-medium leading-relaxed text-[#f6efe2] sm:text-base">
                {quizHarian.pertanyaan}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {quizHarian.options.map((opt, idx) => {
                  const letter = ["A", "B", "C", "D"][idx] ?? String(idx + 1);
                  const isSelected = selectedOptionId === opt.id;
                  const isCorrectOpt =
                    quizHarian.jawabanBenarOptionId === opt.id ||
                    quizHarian.result?.correctOptionId === opt.id;

                  let styleClass =
                    "border-[#d4a843]/20 bg-[#13100d] text-[#e8dfd0] hover:border-[#d4a843]/60 hover:bg-[#221c16]";
                  let badgeClass = "bg-[#262019] text-[#d4a843]";

                  if (quizHarian.sudahDikerjakan) {
                    if (isCorrectOpt) {
                      styleClass =
                        "border-[#2e9e75]/70 bg-[#162720] text-[#dcf7eb]";
                      badgeClass = "bg-[#2e9e75] text-[#0c1712]";
                    } else if (isSelected) {
                      styleClass =
                        "border-[#d05344]/70 bg-[#2b1715] text-[#fde4e1]";
                      badgeClass = "bg-[#d05344] text-white";
                    } else {
                      styleClass =
                        "border-[#d4a843]/10 bg-[#14110e] text-[#8d7f6a] opacity-65";
                      badgeClass = "bg-[#1f1a15] text-[#8d7f6a]";
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={quizHarian.sudahDikerjakan || quizSubmitting}
                      onClick={() => handleAnswerDailyQuiz(opt.id)}
                      className={`flex min-h-12 items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#d4a843] disabled:cursor-default ${styleClass}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${badgeClass}`}
                      >
                        {letter}
                      </span>
                      <span className="leading-snug">{opt.optionText}</span>
                    </button>
                  );
                })}
              </div>

              {quizHarian.sudahDikerjakan && quizHarian.result && (
                <div
                  className={`mt-5 rounded-xl border p-4 text-sm ${
                    quizHarian.result.isCorrect
                      ? "border-[#2e9e75]/40 bg-[#14231c] text-[#d5f4e6]"
                      : "border-[#d05344]/40 bg-[#261614] text-[#f8d4cf]"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {quizHarian.result.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-[#5fd3a7]" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[#f29a8f]" />
                    )}
                    <span>
                      {quizHarian.result.isCorrect
                        ? `Tepat! Kamu meraih +${quizHarian.result.xpGained} XP.`
                        : `Belum tepat · Kamu meraih +${quizHarian.result.xpGained} XP partisipasi.`}
                    </span>
                  </div>
                  {quizHarian.result.explanation && (
                    <p className="mt-2 text-xs leading-relaxed text-[#d6c9b0]">
                      {quizHarian.result.explanation}
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN: Weekly Missions */}
          <section className="flex flex-col rounded-2xl border border-[#d4a843]/20 bg-[#1a1511] p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#d4a843]/15 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#f6efe2]">
                  Misi Mingguan
                </h2>
                <p className="mt-0.5 text-xs text-[#b8a88c]">
                  {claimedCount}/{tasks.length} selesai
                  {claimableCount > 0
                    ? ` · ${claimableCount} hadiah siap diklaim`
                    : " · Selesaikan quest untuk mempercepat progres"}
                </p>
              </div>
              <Link
                href="/peta"
                className="text-xs font-semibold text-[#d4a843] hover:underline whitespace-nowrap"
              >
                Ke Peta →
              </Link>
            </div>

            {tasks.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-medium text-[#b8a88c]">
                  Belum ada misi mingguan aktif saat ini.
                </p>
              </div>
            ) : (
              <div className="mt-5 flex-1 space-y-3.5">
                {tasks.map((task) => {
                  const isClaimed = task.sudahClaim;
                  const canClaim = task.isCompleted && !isClaimed;
                  const isClaiming = claimingTaskId === task.id;

                  return (
                    <div
                      key={task.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        isClaimed
                          ? "border-[#2e9e75]/25 bg-[#151d19]/70"
                          : canClaim
                            ? "border-[#d4a843]/60 bg-[#231c14]"
                            : "border-[#d4a843]/15 bg-[#14110e]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#231d17]">
                            <TaskIcon type={task.type} />
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                isClaimed
                                  ? "text-[#9bb8aa] line-through"
                                  : "text-[#f6efe2]"
                              }`}
                            >
                              {task.judul}
                            </p>
                            <p className="mt-0.5 text-xs text-[#b8a88c]">
                              {task.deskripsi}
                            </p>
                            <p className="mt-1 font-mono text-xs font-semibold text-[#d4a843] tabular-nums">
                              Hadiah +{task.xpReward} XP
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {isClaimed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5fd3a7] whitespace-nowrap">
                              <CheckCircle2 className="h-4 w-4" />
                              Diklaim
                            </span>
                          ) : canClaim ? (
                            <Button
                              size="sm"
                              loading={isClaiming}
                              onClick={() => handleClaimTask(task.id)}
                            >
                              <Zap className="h-3.5 w-3.5" />
                              Klaim XP
                            </Button>
                          ) : (
                            <span className="font-mono text-xs text-[#9f8f75] tabular-nums whitespace-nowrap">
                              {Math.max(0, task.target - task.progress)} lagi
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center gap-3">
                        <ProgressBar
                          percent={task.progressPercent}
                          tone={isClaimed ? "jade" : "gold"}
                          label={`Progres misi ${task.judul}`}
                          className="h-2"
                        />
                        <span className="shrink-0 font-mono text-xs text-[#b8a88c] tabular-nums">
                          {task.progress}/{task.target}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
