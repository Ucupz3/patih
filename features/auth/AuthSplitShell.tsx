"use client";

import type { ReactNode } from "react";

export function AuthSplitShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-[#120f0c] text-[#f6efe2]">
      {/* Left Cinematic Borobudur Key Art (lg+) */}
      <section className="relative hidden w-[58%] flex-col justify-between overflow-hidden lg:flex xl:w-[62%]">
        <img
          src="/images/bgborobudur.png"
          alt="Stupa Candi Borobudur Nusantara"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#120f0c]/85 via-[#120f0c]/45 to-[#120f0c]/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120f0c] via-transparent to-[#120f0c]/50"
        />

        <div className="relative z-10 flex items-center justify-between px-12 pt-10">
          <span className="font-display text-sm font-semibold tracking-[0.2em] text-[#e4bc5e]">
            NUSA QUEST
          </span>
          <span className="text-xs text-[#d6c9b0]">
            6 Kepulauan · 12 Situs Sejarah · 15 Lencana
          </span>
        </div>

        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-start px-12 pb-16">
          <img
            src="/images/logofx.png"
            alt="Logo Nusa Quest"
            className="mb-6 w-80 max-w-full drop-shadow-[0_12px_32px_rgba(0,0,0,0.65)] xl:w-[420px]"
          />
          <h1
            className="font-display text-3xl font-bold leading-tight text-[#f6efe2] xl:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Jelajahi Sejarah dan Budaya Nusantara
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#d6c9b0] sm:text-base">
            Arungi kepulauan dari Sriwijaya hingga Raja Ampat. Taklukkan
            gulungan quest sejarah, kumpulkan XP, dan raih lencana kehormatan
            Nusantara.
          </p>

          <div className="mt-8 grid w-full grid-cols-3 gap-6 border-t border-[#d4a843]/25 pt-6">
            <div>
              <p className="font-mono text-2xl font-bold text-[#e4bc5e] tabular-nums">
                6
              </p>
              <p className="mt-0.5 text-xs text-[#c7b99e]">Wilayah Kepulauan</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-[#e4bc5e] tabular-nums">
                15
              </p>
              <p className="mt-0.5 text-xs text-[#c7b99e]">Lencana Kerajaan</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-[#e4bc5e] tabular-nums">
                Harian
              </p>
              <p className="mt-0.5 text-xs text-[#c7b99e]">
                Quiz & Misi Mingguan
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Right Auth Panel */}
      <section className="relative flex w-full flex-col items-center justify-center overflow-hidden border-l border-[#d4a843]/15 bg-[#17130f] px-6 py-10 sm:px-10 lg:w-[42%] xl:w-[38%]">
        <img
          src="/images/bgbatik1.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-56 opacity-[0.06] select-none"
        />
        <img
          src="/images/bgbatikbw.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 w-24 rotate-180 opacity-[0.08] select-none"
        />

        <div className="relative z-10 w-full max-w-sm">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <img
              src="/images/logofx.png"
              alt="Nusa Quest"
              className="mb-3 w-52 max-w-full"
            />
            <p className="text-xs text-[#b8a88c]">
              Jelajahi Sejarah dan Budaya Nusantara
            </p>
          </div>

          {children}
        </div>
      </section>
    </div>
  );
}
