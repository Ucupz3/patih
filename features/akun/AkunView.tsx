"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
} from "lucide-react";
import { useGameSession } from "@/hooks/useGameSession";
import { BADGE_CATEGORIES } from "@/lib/badgeConfig";
import {
  evaluateBadgeTier,
  getLevelProgressPercent,
  getUnlockedBadgeCount,
} from "@/lib/gameRules";
import {
  fetchPlayerStats,
  fetchUserProfile,
  updateUserProfile,
} from "@/services/profileService";
import {
  Button,
  ErrorState,
  LoadingState,
  Modal,
  PlayerAvatar,
  ProgressBar,
} from "@/components/ui/GamePrimitives";
import { EditProfileModal } from "./EditProfileModal";
import type { BadgeCategory, PlayerStats, UserProfile } from "@/types/game";

const SUPPORT_EMAIL = "yusufrickyhartonoz3@gmail.com";
const MAILTO_LINK = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "Pertanyaan tentang Nusa Quest"
)}&body=${encodeURIComponent(
  "Halo Tim Nusa Quest,\n\nSaya ingin bertanya atau melaporkan kendala pada aplikasi Nusa Quest.\n\nTerima kasih."
)}`;

export function AkunView() {
  const router = useRouter();
  const { setUser: setGlobalUser, signOut, notify } = useGameSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [inspectedBadge, setInspectedBadge] = useState<BadgeCategory | null>(
    null
  );

  const loadAccount = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await fetchUserProfile();
      const playerStats = await fetchPlayerStats(userProfile.xp);
      setProfile(userProfile);
      setStats(playerStats);
      setGlobalUser(userProfile);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat profil akun."
      );
    } finally {
      setLoading(false);
    }
  }, [setGlobalUser]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const userProfile = await fetchUserProfile();
        const playerStats = await fetchPlayerStats(userProfile.xp);
        if (cancelled) return;
        setProfile(userProfile);
        setStats(playerStats);
        setGlobalUser(userProfile);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat profil akun."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [setGlobalUser]);

  const handleSaveProfile = async (payload: {
    nama: string;
    avatar: string;
  }) => {
    const updated = await updateUserProfile(payload);
    setProfile(updated);
    setGlobalUser(updated);
    notify("Profil penjelajah berhasil diperbarui.", "success");
  };

  const handleLogout = () => {
    signOut();
    router.replace("/login");
  };

  if (loading) {
    return <LoadingState message="Membuka Catatan Profil & Lencana..." />;
  }

  if (error || !profile || !stats) {
    return (
      <ErrorState
        message={error || "Data profil tidak tersedia."}
        onRetry={loadAccount}
      />
    );
  }

  const levelPercent = getLevelProgressPercent(profile.xp, profile.level);
  const unlockedCategories = getUnlockedBadgeCount(BADGE_CATEGORIES, stats);

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-5 py-8 sm:px-8 lg:px-10">
      {/* ── PROFILE HEADER CODEX ──────────────────────────────────── */}
      <section className="rounded-2xl border border-[#d4a843]/20 bg-[#1a1511] p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <PlayerAvatar
              src={profile.avatar}
              name={profile.nama}
              size="xl"
              ringClass="ring-[#d4a843]"
            />
            <div>
              <p className="text-xs font-medium text-[#d4a843]">
                Pendekar Level {profile.level} ·{" "}
                {profile.mode === "demo" ? "Mode Jelajah Lokal" : "Akun Terhubung"}
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#f6efe2] sm:text-3xl">
                {profile.nama}
              </h1>
              {profile.email && (
                <p className="mt-0.5 text-xs text-[#9f8f75]">{profile.email}</p>
              )}

              <div className="mt-4 w-full min-w-[230px] max-w-sm">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#b8a88c]">Pengalaman (XP)</span>
                  <span className="font-mono font-semibold text-[#e4bc5e] tabular-nums">
                    {profile.xp.toLocaleString("id-ID")} /{" "}
                    {profile.xpMax.toLocaleString("id-ID")} XP
                  </span>
                </div>
                <ProgressBar
                  percent={levelPercent}
                  label="Progres level profil"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 sm:flex-col sm:items-stretch">
            <Button onClick={() => setShowEditModal(true)}>
              <Edit3 className="h-4 w-4" />
              Edit Profil
            </Button>
            <Button variant="secondary" onClick={() => setShowHelpModal(true)}>
              <HelpCircle className="h-4 w-4" />
              Bantuan
            </Button>
            <Button
              variant="danger"
              onClick={handleLogout}
              className="lg:hidden"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </Button>
          </div>
        </div>

        {/* Expedition Metrics */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[#d4a843]/15 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
            <p className="font-mono text-xl font-bold text-[#e4bc5e] tabular-nums">
              {stats.pulauDijelajahi}/6
            </p>
            <p className="mt-0.5 text-xs text-[#9f8f75]">Pulau Dijelajahi</p>
          </div>
          <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
            <p className="font-mono text-xl font-bold text-[#f6efe2] tabular-nums">
              {stats.questSelesai}
            </p>
            <p className="mt-0.5 text-xs text-[#9f8f75]">Quest Selesai</p>
          </div>
          <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
            <p className="font-mono text-xl font-bold text-[#5fd3a7] tabular-nums">
              {stats.questPerfect}
            </p>
            <p className="mt-0.5 text-xs text-[#9f8f75]">Quest Sempurna</p>
          </div>
          <div className="rounded-xl bg-[#13100d] px-4 py-3.5 text-center ring-1 ring-[#d4a843]/12">
            <p className="font-mono text-xl font-bold text-[#f6efe2] tabular-nums">
              {stats.menitBermain} mnt
            </p>
            <p className="mt-0.5 text-xs text-[#9f8f75]">Waktu Bermain</p>
          </div>
        </div>
      </section>

      {/* ── ACHIEVEMENTS SHOWCASE ─────────────────────────────────── */}
      <section className="mt-8 rounded-2xl border border-[#d4a843]/20 bg-[#1a1511] p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#d4a843]/15 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#f6efe2] sm:text-2xl">
              Lencana Pencapaian
            </h2>
            <p className="mt-0.5 text-xs text-[#b8a88c]">
              {unlockedCategories}/{BADGE_CATEGORIES.length} kategori terbuka ·
              Klik lencana untuk melihat detail tingkatan
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {BADGE_CATEGORIES.map((category) => {
            const tierIdx = evaluateBadgeTier(category, stats);
            const isUnlocked = tierIdx >= 0;
            const activeTier = isUnlocked ? category.tiers[tierIdx] : null;
            const nextTier = !isUnlocked
              ? category.tiers[0]
              : tierIdx < 2
                ? category.tiers[tierIdx + 1]
                : null;
            const currentVal = stats[category.statKey];

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setInspectedBadge(category)}
                className={`group flex flex-col items-center rounded-2xl border p-4 text-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#d4a843] ${
                  isUnlocked
                    ? "border-[#d4a843]/40 bg-[#221b13] hover:border-[#d4a843]"
                    : "border-[#d4a843]/12 bg-[#14110e] hover:border-[#d4a843]/35"
                }`}
              >
                <div
                  className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-full transition-transform duration-200 group-hover:scale-105 ${
                    isUnlocked
                      ? "drop-shadow-[0_8px_18px_rgba(212,168,67,0.28)]"
                      : "border border-[#d4a843]/20 bg-[#1c1713]"
                  }`}
                >
                  {isUnlocked && activeTier ? (
                    <img
                      src={activeTier.image}
                      alt={`Lencana ${category.nama} ${activeTier.nama}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Lock className="h-8 w-8 text-[#7d6f5a]" />
                  )}
                </div>

                <p className="mt-3 text-sm font-bold text-[#f6efe2]">
                  {category.nama}
                </p>
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    isUnlocked ? "text-[#e4bc5e]" : "text-[#9f8f75]"
                  }`}
                >
                  {isUnlocked && activeTier
                    ? `Tingkat ${activeTier.nama}`
                    : `Target: ${nextTier?.syarat ?? "Terkunci"}`}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#8d7f6a] tabular-nums">
                  {currentVal.toLocaleString("id-ID")} {category.unit}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── BADGE INSPECTOR MODAL ─────────────────────────────────── */}
      {inspectedBadge && (
        <Modal
          open={Boolean(inspectedBadge)}
          onClose={() => setInspectedBadge(null)}
          title={inspectedBadge.nama}
          subtitle={inspectedBadge.deskripsi}
        >
          <div className="space-y-4">
            <p className="font-mono text-xs text-[#d4a843] tabular-nums">
              Catatan saat ini:{" "}
              {stats[inspectedBadge.statKey].toLocaleString("id-ID")}{" "}
              {inspectedBadge.unit}
            </p>

            <div className="space-y-3">
              {inspectedBadge.tiers.map((tier, idx) => {
                const achieved = stats[inspectedBadge.statKey] >= tier.threshold;
                const percent = Math.min(
                  100,
                  Math.round(
                    (stats[inspectedBadge.statKey] / tier.threshold) * 100
                  )
                );

                return (
                  <div
                    key={tier.nama}
                    className={`flex items-center gap-4 rounded-xl border p-3.5 ${
                      achieved
                        ? "border-[#2e9e75]/45 bg-[#15221c]"
                        : "border-[#d4a843]/15 bg-[#13100d]"
                    }`}
                  >
                    <img
                      src={tier.image}
                      alt={`${inspectedBadge.nama} ${tier.nama}`}
                      className={`h-14 w-14 shrink-0 object-contain ${
                        achieved ? "" : "opacity-35 grayscale"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#f6efe2]">
                          Tingkat {idx + 1} · {tier.nama}
                        </p>
                        {achieved ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5fd3a7]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Diraih
                          </span>
                        ) : (
                          <span className="font-mono text-xs text-[#9f8f75] tabular-nums">
                            {percent}%
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#b8a88c]">
                        Syarat: {tier.syarat}
                      </p>
                      <ProgressBar
                        percent={percent}
                        tone={achieved ? "jade" : "gold"}
                        className="mt-2 h-1.5"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Modal>
      )}

      {/* ── EDIT PROFILE MODAL ────────────────────────────────────── */}
      {showEditModal && (
        <EditProfileModal
          open={showEditModal}
          user={profile}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveProfile}
        />
      )}

      {/* ── HELP & GUIDE MODAL ────────────────────────────────────── */}
      <Modal
        open={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="Panduan & Bantuan Nusa Quest"
        subtitle="Cara bermain dan dukungan pengguna"
      >
        <div className="space-y-4 text-sm leading-relaxed text-[#d6c9b0]">
          <div>
            <h3 className="font-semibold text-[#f6efe2]">Cara Bermain</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#b8a88c]">
              Buka halaman Peta Nusantara, pilih situs sejarah yang terbuka
              berwarna emas, lalu jawab setiap soal untuk memperoleh XP. Semakin
              tinggi XP Anda, semakin banyak situs baru di seluruh 6 kepulauan
              Indonesia yang terbuka.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#f6efe2]">
              Quiz Harian & Misi Mingguan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#b8a88c]">
              Kunjungi Beranda setiap hari untuk menjawab Quiz Harian dan
              mengklaim hadiah XP dari Misi Mingguan yang sudah tercapai.
            </p>
          </div>
          <div className="rounded-xl border border-[#d4a843]/20 bg-[#13100d] p-4">
            <p className="text-xs font-semibold text-[#f6efe2]">
              Butuh bantuan teknis?
            </p>
            <p className="mt-1 text-xs text-[#b8a88c]">
              Hubungi tim pengembang Nusa Quest langsung melalui email resmi.
            </p>
            <a
              href={MAILTO_LINK}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#d4a843] hover:underline"
            >
              <Mail className="h-4 w-4" />
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => setShowHelpModal(false)}>
            Tutup
          </Button>
        </div>
      </Modal>
    </div>
  );
}
