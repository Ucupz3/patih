"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import {
  Compass,
  Home,
  LogOut,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useGameSession } from "@/hooks/useGameSession";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { getLevelProgressPercent } from "@/lib/gameRules";
import {
  LoadingState,
  PlayerAvatar,
  ProgressBar,
} from "@/components/ui/GamePrimitives";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/peta", label: "Peta Nusantara", shortLabel: "Peta", icon: Compass },
  { href: "/peringkat", label: "Peringkat", icon: Trophy },
  { href: "/akun", label: "Profil & Lencana", shortLabel: "Akun", icon: User },
];

export default function GameShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, mode, isHydrated, isLoadingUser, signOut } = useGameSession();
  const { muted, toggleMute } = useSoundEffects();

  useEffect(() => {
    if (isHydrated && !isLoadingUser && !mode) {
      router.replace("/login");
    }
  }, [isHydrated, isLoadingUser, mode, router]);

  const handleLogout = () => {
    signOut();
    router.replace("/login");
  };

  if (!isHydrated || (!user && isLoadingUser)) {
    return (
      <div className="min-h-screen bg-[#120f0c]">
        <LoadingState message="Menyiapkan Ekspedisi Nusantara..." />
      </div>
    );
  }

  if (!mode) {
    return null;
  }

  const levelProgress = user
    ? getLevelProgressPercent(user.xp, user.level)
    : 0;

  return (
    <div className="flex min-h-screen bg-[#120f0c] text-[#f6efe2]">
      {/* ── DESKTOP EXPEDITION SIDEBAR (lg+) ────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#d4a843]/15 bg-[#17130f] lg:flex">
        {/* Subtle Nusantara batik corner accent */}
        <img
          src="/images/bgbatik1.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-44 opacity-[0.06] select-none"
        />

        {/* Brand logo */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-6 pb-5">
          <Link
            href="/"
            className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#d4a843]"
          >
            <img
              src="/images/logokeris.png"
              alt="Nusa Quest"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Aktifkan suara game" : "Bisukan suara game"}
            title={muted ? "Suara Mati" : "Suara Aktif"}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#b8a88c] transition-colors hover:bg-[#231d17] hover:text-[#d4a843]"
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Integrated Player Mini-HUD */}
        {user && (
          <div className="relative z-10 mx-4 mb-5 rounded-2xl border border-[#d4a843]/20 bg-[#1f1914] p-3.5">
            <div className="flex items-center gap-3">
              <PlayerAvatar src={user.avatar} name={user.nama} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#f6efe2]">
                  {user.nama}
                </p>
                <p className="font-mono text-xs text-[#d4a843] tabular-nums">
                  Lv.{user.level} · {user.xp.toLocaleString("id-ID")} XP
                </p>
              </div>
            </div>
            <div className="mt-3">
              <ProgressBar
                percent={levelProgress}
                label="Progres level pemain"
                className="h-2"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#b8a88c]">
                <span>Level {user.level}</span>
                <span className="font-mono tabular-nums">
                  {user.xp.toLocaleString("id-ID")} /{" "}
                  {user.xpMax.toLocaleString("id-ID")} XP
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Primary Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="relative z-10 flex-1 space-y-1.5 px-4"
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-11 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? "bg-[#d4a843] text-[#14100c] shadow-[0_4px_14px_rgba(212,168,67,0.2)]"
                    : "text-[#c8b99e] hover:bg-[#231d17] hover:text-[#f6efe2]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="relative z-10 border-t border-[#d4a843]/15 p-4">
          {mode === "demo" && (
            <p className="mb-3 px-2 text-xs text-[#b8a88c]">
              Mode Jelajah Lokal · Progres tersimpan di perangkat
            </p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#e69287] transition-colors hover:bg-[#2b1715]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* ── MOBILE COMPACT TOP BAR (< lg, height 52px) ──────────────── */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-13 items-center justify-between border-b border-[#d4a843]/15 bg-[#17130f]/95 px-4 backdrop-blur-sm lg:hidden">
        <Link href="/" className="flex items-center shrink-0">
          <img
            src="/images/logokeris.png"
            alt="Nusa Quest"
            className="h-7 w-auto object-contain"
          />
        </Link>
        {user && (
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold text-[#d4a843] tabular-nums whitespace-nowrap">
              Lv.{user.level} · {user.xp.toLocaleString("id-ID")} XP
            </span>
            <Link
              href="/akun"
              aria-label={`Profil ${user.nama}`}
              className="shrink-0"
            >
              <PlayerAvatar
                src={user.avatar}
                name={user.nama}
                size="sm"
                ringClass="ring-[#d4a843]/50"
              />
            </Link>
          </div>
        )}
      </header>

      {/* ── MAIN CONTENT AREA ───────────────────────────────────────── */}
      <main className="min-h-screen w-full flex-1 pt-13 pb-20 lg:pl-64 lg:pt-0 lg:pb-0">
        {children}
      </main>

      {/* ── MOBILE BOTTOM NAVIGATION DOCK (< lg, height 64px) ───────── */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[#d4a843]/20 bg-[#17130f]/95 px-2 backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.map(({ href, label, shortLabel, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className={`flex min-h-11 min-w-16 flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                isActive
                  ? "text-[#d4a843]"
                  : "text-[#9f8f75] hover:text-[#f6efe2]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="whitespace-nowrap">{shortLabel ?? label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
