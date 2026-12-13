"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Crown, RefreshCw, Search, Trophy } from "lucide-react";
import { fetchLeaderboard } from "@/services/leaderboardService";
import {
  Button,
  ErrorState,
  LoadingState,
  PlayerAvatar,
} from "@/components/ui/GamePrimitives";
import type { LeaderboardPlayer } from "@/types/game";

const PODIUM_SLOTS = [
  {
    index: 1,
    rankLabel: "#2",
    ringClass: "ring-[#c0c8d4]",
    accentClass: "text-[#d5dde8]",
    heightClass: "sm:pt-6",
  },
  {
    index: 0,
    rankLabel: "#1",
    ringClass: "ring-[#e4bc5e]",
    accentClass: "text-[#e4bc5e]",
    heightClass: "",
  },
  {
    index: 2,
    rankLabel: "#3",
    ringClass: "ring-[#cd8552]",
    accentClass: "text-[#e29f71]",
    heightClass: "sm:pt-10",
  },
];

export function PeringkatView() {
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const loadLeaderboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const list = await fetchLeaderboard();
      setPlayers(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat data papan peringkat."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const list = await fetchLeaderboard();
        if (!cancelled) setPlayers(list);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat data papan peringkat."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentUserEntry = useMemo(
    () => players.find((p) => p.isCurrentUser) ?? null,
    [players]
  );

  const filteredPlayers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => p.name.toLowerCase().includes(q));
  }, [players, query]);

  const topThree = players.slice(0, 3);
  const listPlayers = query.trim() ? filteredPlayers : players.slice(3);

  if (loading) {
    return <LoadingState message="Memuat Papan Peringkat Nusantara..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => loadLeaderboard(false)} />;
  }

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-5 py-8 sm:px-8 lg:px-10">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#d4a843]/15 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#d4a843]">
            Balai Kehormatan Nusantara
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#f6efe2] sm:text-3xl">
            Papan Peringkat
          </h1>
          <p className="mt-1 text-sm text-[#b8a88c]">
            {currentUserEntry
              ? `Posisi kamu saat ini: Peringkat #${currentUserEntry.rank} · ${currentUserEntry.xp.toLocaleString("id-ID")} XP`
              : `${players.length} penjelajah aktif di seluruh kepulauan`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari penjelajah..."
              aria-label="Cari nama penjelajah"
              className="min-h-10 w-full rounded-xl border border-[#d4a843]/20 bg-[#1a1511] py-2 pr-3 pl-9 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            loading={refreshing}
            onClick={() => loadLeaderboard(true)}
            aria-label="Muat ulang papan peringkat"
          >
            <RefreshCw className="h-4 w-4" />
            Muat Ulang
          </Button>
        </div>
      </header>

      {players.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-2xl border border-[#d4a843]/15 bg-[#1a1511] px-6 py-16 text-center">
          <Trophy className="h-10 w-10 text-[#9f8f75]" />
          <p className="mt-4 font-display text-lg font-bold text-[#f6efe2]">
            Belum Ada Data Peringkat
          </p>
          <p className="mt-1 text-sm text-[#b8a88c]">
            Selesaikan quest di Peta Nusantara untuk menjadi yang pertama di
            podium.
          </p>
        </div>
      ) : (
        <>
          {/* TOP 3 PODIUM (shown when not filtering by search) */}
          {!query.trim() && topThree.length > 0 && (
            <section
              aria-label="Tiga besar penjelajah Nusantara"
              className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
            >
              {PODIUM_SLOTS.map((slot) => {
                const player = topThree[slot.index];
                if (!player) return null;
                const isFirst = slot.index === 0;

                return (
                  <div
                    key={player.id}
                    className={`flex flex-col items-center rounded-2xl border p-6 text-center transition-colors ${
                      isFirst
                        ? "order-first border-[#d4a843]/55 bg-[#221b13] shadow-[0_12px_36px_rgba(212,168,67,0.14)] sm:order-none"
                        : "border-[#d4a843]/15 bg-[#1a1511]"
                    } ${slot.heightClass}`}
                  >
                    <div className="mb-3 flex items-center gap-1.5">
                      {isFirst && (
                        <Crown
                          aria-hidden="true"
                          className="h-5 w-5 text-[#e4bc5e]"
                        />
                      )}
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${slot.accentClass}`}
                      >
                        {slot.rankLabel}
                      </span>
                    </div>

                    <PlayerAvatar
                      src={player.avatar}
                      name={player.name}
                      size={isFirst ? "lg" : "md"}
                      ringClass={slot.ringClass}
                    />

                    <p className="mt-4 truncate max-w-full font-display text-base font-bold text-[#f6efe2]">
                      {player.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#b8a88c]">
                      Level {player.level}
                      {player.isCurrentUser ? " · Kamu" : ""}
                    </p>

                    <p className="mt-3 font-mono text-lg font-bold text-[#e4bc5e] tabular-nums">
                      {player.xp.toLocaleString("id-ID")} XP
                    </p>
                  </div>
                );
              })}
            </section>
          )}

          {/* RANKED LIST (Rank 4+ or Search Results) */}
          <section
            aria-label="Daftar peringkat penjelajah"
            className="mt-8 overflow-hidden rounded-2xl border border-[#d4a843]/15 bg-[#1a1511]"
          >
            <div className="flex items-center justify-between border-b border-[#d4a843]/15 px-5 py-3.5 text-xs font-semibold text-[#9f8f75]">
              <span>
                {query.trim()
                  ? `Hasil Pencarian (${listPlayers.length})`
                  : "Peringkat Selanjutnya"}
              </span>
              <span>Total XP</span>
            </div>

            {listPlayers.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#b8a88c]">
                Tidak ada penjelajah yang cocok dengan &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-[#d4a843]/10">
                {listPlayers.map((player) => (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                      player.isCurrentUser
                        ? "bg-[#261f15]"
                        : "hover:bg-[#1f1914]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className="w-9 shrink-0 font-mono text-sm font-bold text-[#b8a88c] tabular-nums">
                        #{player.rank}
                      </span>
                      <PlayerAvatar
                        src={player.avatar}
                        name={player.name}
                        size="sm"
                        ringClass={
                          player.isCurrentUser
                            ? "ring-[#d4a843]"
                            : "ring-[#d4a843]/25"
                        }
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#f6efe2]">
                          {player.name}
                          {player.isCurrentUser && (
                            <span className="ml-2 text-xs font-medium text-[#d4a843]">
                              (Kamu)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#9f8f75]">
                          Level {player.level}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-sm font-bold text-[#e4bc5e] tabular-nums">
                      {player.xp.toLocaleString("id-ID")} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
