"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Compass, Check } from "lucide-react";
import { CHARACTERS } from "@/lib/badgeConfig";
import { validateUsername } from "@/lib/gameRules";
import { applyCharacterSelection } from "@/services/authService";
import { useGameSession } from "@/hooks/useGameSession";
import { Button } from "@/components/ui/GamePrimitives";

export function CharacterSelectView() {
  const router = useRouter();
  const { user, setUser, notify } = useGameSession();

  const [selectedId, setSelectedId] = useState<"mas_jaka" | "lilis">(
    user?.characterId ?? "mas_jaka"
  );
  const [namaChar, setNamaChar] = useState(
    user?.nama && user.nama !== "Pendekar Nusantara" ? user.nama : ""
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeCharacter =
    CHARACTERS.find((c) => c.id === selectedId) ?? CHARACTERS[0];

  const handleStart = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateUsername(namaChar);
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const updated = await applyCharacterSelection({
        characterId: activeCharacter.id,
        nama: namaChar.trim(),
        avatar: activeCharacter.avatar,
      });
      setUser(updated);
      notify(`Selamat bertualang, ${updated.nama}!`, "success");
      router.replace("/");
    } catch (errObj) {
      setError(
        errObj instanceof Error
          ? errObj.message
          : "Gagal menyimpan karakter. Coba lagi."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#120f0c] px-4 py-8 text-[#f6efe2] sm:px-8">
      {/* Subtle temple atmospheric backdrop */}
      <img
        src="/images/generated/quest-backdrop-temple.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#120f0c]/80 via-[#120f0c]/75 to-[#120f0c]"
      />

      {/* Top Navigation */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#c8b99e] transition-colors hover:bg-[#231d17] hover:text-[#f6efe2]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <img
          src="/images/logokeris.png"
          alt="Nusa Quest"
          className="h-8 w-auto object-contain"
        />
      </div>

      {/* Main Character Stage */}
      <div className="relative z-10 mx-auto my-8 w-full max-w-5xl">
        <div className="mb-10 text-center">
          <h1
            className="font-display text-3xl font-bold text-[#f6efe2] sm:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Pilih Pendamping Petualanganmu
          </h1>
          <p className="mt-2 text-sm text-[#b8a88c] sm:text-base">
            Tentukan tokoh Nusantara dan nama panggilanmu sebelum membuka peta
            kepulauan.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Character Portraits */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-7">
            {CHARACTERS.map((char) => {
              const isSelected = selectedId === char.id;
              return (
                <motion.button
                  key={char.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedId(char.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col items-center rounded-2xl border p-5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-[#d4a843] ${
                    isSelected
                      ? "border-[#d4a843] bg-[#211b15] shadow-[0_12px_36px_rgba(212,168,67,0.16)]"
                      : "border-[#d4a843]/15 bg-[#181410]/90 hover:border-[#d4a843]/40"
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#d4a843] text-[#14100c]"
                    >
                      <Check className="h-4 w-4" />
                    </span>
                  )}

                  <div className="relative my-2 flex h-56 w-full items-end justify-center sm:h-72">
                    <img
                      src={char.avatar}
                      alt={char.label}
                      className={`h-full w-auto object-contain transition-transform duration-300 ${
                        isSelected
                          ? "scale-105 drop-shadow-[0_16px_28px_rgba(212,168,67,0.28)]"
                          : "opacity-75 grayscale-[20%] group-hover:opacity-100"
                      }`}
                    />
                  </div>

                  <p className="mt-3 font-display text-lg font-bold text-[#f6efe2]">
                    {char.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#b8a88c]">{char.origin}</p>
                </motion.button>
              );
            })}
          </div>

          {/* Lore + Name Setup Form */}
          <form
            onSubmit={handleStart}
            noValidate
            className="flex flex-col justify-between rounded-2xl border border-[#d4a843]/20 bg-[#1a1511]/95 p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <p className="text-xs font-semibold text-[#d4a843]">
                {activeCharacter.origin}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#f6efe2]">
                {activeCharacter.label}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#d6c9b0]">
                {activeCharacter.title}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#b8a88c]">
                {activeCharacter.description}
              </p>

              <div className="mt-7 border-t border-[#d4a843]/15 pt-6">
                <label
                  htmlFor="character-name"
                  className="mb-2 block text-xs font-semibold text-[#d6c9b0]"
                >
                  Nama Petualangmu
                </label>
                <input
                  id="character-name"
                  type="text"
                  value={namaChar}
                  onChange={(e) => {
                    setNamaChar(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Contoh: Pendekar Majapahit"
                  maxLength={24}
                  className="min-h-12 w-full rounded-xl border border-[#d4a843]/30 bg-[#120f0c] px-4 py-3 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
                />
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className={error ? "text-[#f29a8f]" : "text-[#9f8f75]"}>
                    {error || "Minimal 3 karakter, maksimal 24 karakter"}
                  </span>
                  <span className="font-mono text-[#9f8f75] tabular-nums">
                    {namaChar.length}/24
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Button
                type="submit"
                size="lg"
                loading={saving}
                className="w-full"
              >
                <Compass className="h-4 w-4" />
                Mulai Petualangan
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="relative z-10 text-center text-xs text-[#8e7f67]">
        Avatar dan nama petualang dapat diubah kapan saja melalui halaman Profil
        & Lencana.
      </div>
    </div>
  );
}
