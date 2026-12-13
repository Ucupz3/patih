"use client";

import { useState } from "react";
import { CheckCircle2, Lock, MapPin, Play, Sparkles, X } from "lucide-react";
import {
  getRemainingXp,
  getUnlockProgressPercent,
  isMarkerUnlocked,
} from "@/lib/gameRules";
import { Button, ProgressBar } from "@/components/ui/GamePrimitives";
import type { MapMarker } from "@/types/game";

interface QuestPreviewModalProps {
  marker: MapMarker;
  userXP: number;
  onClose: () => void;
  onStartQuest: (marker: MapMarker) => void;
}

export function QuestPreviewModal({
  marker,
  userXP,
  onClose,
  onStartQuest,
}: QuestPreviewModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const unlocked = isMarkerUnlocked(userXP, marker.xpRequired);
  const remainingXp = getRemainingXp(userXP, marker.xpRequired);
  const unlockPercent = getUnlockProgressPercent(userXP, marker.xpRequired);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d4a843]/30 bg-[#1a1511] shadow-2xl">
        {/* Landmark Thumbnail */}
        <div className="relative h-44 w-full overflow-hidden bg-[#231d17] sm:h-52">
          {!imgFailed ? (
            <img
              src={marker.thumbnail}
              alt={marker.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${
                !unlocked ? "opacity-50 grayscale" : ""
              }`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2b2218] to-[#120f0c]">
              <MapPin className="h-10 w-10 text-[#d4a843]/60" />
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1a1511] via-[#1a1511]/40 to-black/30"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau quest"
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#120f0c]/80 text-[#f6efe2] transition-colors hover:bg-[#231d17]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#e4bc5e]">
                {marker.wilayah}
                {marker.era ? ` · ${marker.era}` : " · Indonesia"}
              </p>
              <h2
                id="quest-preview-title"
                className="mt-0.5 font-display text-xl font-bold text-[#f6efe2] sm:text-2xl"
              >
                {marker.name}
              </h2>
            </div>

            {marker.completed && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#5fd3a7]">
                <CheckCircle2 className="h-4 w-4" />
                Tuntas
              </span>
            )}
          </div>
        </div>

        {/* Details Body */}
        <div className="space-y-5 p-6">
          <p className="text-sm leading-relaxed text-[#d6c9b0]">
            {marker.deskripsi}
          </p>

          {/* 3-Column Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#13100d] px-3 py-3 text-center ring-1 ring-[#d4a843]/15">
              <p className="font-mono text-lg font-bold text-[#f6efe2] tabular-nums">
                {marker.totalSoal}
              </p>
              <p className="mt-0.5 text-xs text-[#9f8f75]">Soal</p>
            </div>
            <div className="rounded-xl bg-[#13100d] px-3 py-3 text-center ring-1 ring-[#d4a843]/15">
              <p className="font-mono text-lg font-bold text-[#e4bc5e] tabular-nums">
                +{marker.xpReward}
              </p>
              <p className="mt-0.5 text-xs text-[#9f8f75]">Hadiah XP</p>
            </div>
            <div className="rounded-xl bg-[#13100d] px-3 py-3 text-center ring-1 ring-[#d4a843]/15">
              <p className="font-mono text-lg font-bold text-[#f6efe2] tabular-nums">
                {marker.bestScore !== undefined ? `${marker.bestScore}%` : "—"}
              </p>
              <p className="mt-0.5 text-xs text-[#9f8f75]">Skor Terbaik</p>
            </div>
          </div>

          {/* Locked Requirement Panel */}
          {!unlocked && (
            <div className="rounded-xl border border-[#d05344]/35 bg-[#261614] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#f8c6bf]">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Lokasi Masih Terkunci</span>
              </div>
              <p className="mt-1.5 text-xs text-[#dfb8b2]">
                Kumpulkan{" "}
                <strong className="font-mono text-[#f6efe2] tabular-nums">
                  {remainingXp.toLocaleString("id-ID")} XP lagi
                </strong>{" "}
                dari quest atau kuis harian untuk membuka situs ini.
              </p>
              <div className="mt-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-[#c5a49f]">Syarat XP</span>
                  <span className="font-mono font-semibold text-[#f6efe2] tabular-nums">
                    {userXP.toLocaleString("id-ID")} /{" "}
                    {marker.xpRequired.toLocaleString("id-ID")} XP
                  </span>
                </div>
                <ProgressBar
                  percent={unlockPercent}
                  tone="gold"
                  label="Progres membuka lokasi quest"
                />
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center gap-3 border-t border-[#d4a843]/15 pt-4">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Kembali ke Peta
            </Button>
            {unlocked ? (
              <Button
                onClick={() => onStartQuest(marker)}
                className="flex-[1.6]"
              >
                <Play className="h-4 w-4 fill-current" />
                {marker.completed ? "Mainkan Ulang" : "Mulai Quest"}
              </Button>
            ) : (
              <Button disabled className="flex-[1.6]">
                <Sparkles className="h-4 w-4" />
                Butuh {marker.xpRequired.toLocaleString("id-ID")} XP
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
