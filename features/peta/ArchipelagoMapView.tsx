"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Compass,
  Lock,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useGameSession } from "@/hooks/useGameSession";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { ISLANDS_CONFIG } from "@/lib/islandConfig";
import { isMarkerUnlocked } from "@/lib/gameRules";
import { fetchArchipelagoMarkers } from "@/services/mapService";
import { ErrorState, LoadingState } from "@/components/ui/GamePrimitives";
import { QuestPreviewModal } from "./QuestPreviewModal";
import type { IslandSlug, MapMarker } from "@/types/game";

const MAP_WIDTH = 1200;
const MAP_HEIGHT = 675;
const MIN_ZOOM = 0.36;
const MAX_ZOOM = 3.2;

const ISLAND_LABEL_POSITION: Record<IslandSlug, string> = {
  sumatra: "bottom-[4%]",
  jawa: "bottom-[22%]",
  kalimantan: "-bottom-3",
  sulawesimlk: "bottom-[4%]",
  "bali-nusa-tenggara": "bottom-[22%]",
  papua: "bottom-[8%]",
};

export function ArchipelagoMapView() {
  const router = useRouter();
  const { user, refreshUser } = useGameSession();
  const { playSelect } = useSoundEffects();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedIsland, setSelectedIsland] = useState<IslandSlug | "all">(
    "all"
  );
  const [activeMarker, setActiveMarker] = useState<MapMarker | null>(null);

  const dragRef = useRef({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originTx: 0,
    originTy: 0,
    pinchDist: null as number | null,
    pinchStartZoom: 1,
  });

  const userXP = user?.xp ?? 0;

  const fitMapToContainer = useCallback((animate = false) => {
    const el = containerRef.current;
    if (!el) return;
    const cW = el.clientWidth;
    const cH = el.clientHeight;
    if (cW === 0 || cH === 0) return;

    const fitScale = Math.min((cW * 0.94) / MAP_WIDTH, (cH * 0.86) / MAP_HEIGHT);
    const z = Math.max(MIN_ZOOM, Math.min(1.35, fitScale));
    setIsAnimating(animate);
    setZoom(z);
    setTranslate({
      x: (cW - MAP_WIDTH * z) / 2,
      y: (cH - MAP_HEIGHT * z) / 2,
    });
    setSelectedIsland("all");
  }, []);

  const loadMapData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedMarkers] = await Promise.all([
        fetchArchipelagoMarkers(),
        refreshUser(),
      ]);
      setMarkers(fetchedMarkers);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat Peta Nusantara."
      );
    } finally {
      setLoading(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [fetchedMarkers] = await Promise.all([
          fetchArchipelagoMarkers(),
          refreshUser(),
        ]);
        if (!cancelled) setMarkers(fetchedMarkers);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat Peta Nusantara."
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
  }, [refreshUser]);

  useEffect(() => {
    if (loading) return;
    const raf = requestAnimationFrame(() => fitMapToContainer(false));
    const onResize = () => fitMapToContainer(false);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [loading, fitMapToContainer]);

  const focusIsland = useCallback(
    (slug: IslandSlug | "all") => {
      playSelect();
      if (slug === "all") {
        fitMapToContainer(true);
        return;
      }
      const el = containerRef.current;
      const island = ISLANDS_CONFIG.find((item) => item.slug === slug);
      if (!el || !island) return;

      const cW = el.clientWidth;
      const cH = el.clientHeight;
      const targetZoom = cW < 640 ? 1.55 : 2.05;
      setSelectedIsland(slug);
      setIsAnimating(true);
      setZoom(targetZoom);
      setTranslate({
        x: cW / 2 - island.focusX * targetZoom,
        y: cH / 2 - island.focusY * targetZoom,
      });
    },
    [fitMapToContainer, playSelect]
  );

  const handleZoomBy = (delta: number) => {
    const el = containerRef.current;
    if (!el) return;
    const cW = el.clientWidth;
    const cH = el.clientHeight;
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom + delta));
    const ratio = nextZoom / zoom;
    setIsAnimating(true);
    setZoom(nextZoom);
    setTranslate((prev) => ({
      x: cW / 2 - (cW / 2 - prev.x) * ratio,
      y: cH / 2 - (cH / 2 - prev.y) * ratio,
    }));
  };

  // Pointer drag for desktop mouse
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = {
      ...dragRef.current,
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originTx: translate.x,
      originTy: translate.y,
    };
    setIsAnimating(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setTranslate({
      x: dragRef.current.originTx + dx,
      y: dragRef.current.originTy + dy,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (activeMarker) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const pointerY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
    const ratio = nextZoom / zoom;
    setIsAnimating(false);
    setZoom(nextZoom);
    setTranslate((prev) => ({
      x: pointerX - (pointerX - prev.x) * ratio,
      y: pointerY - (pointerY - prev.y) * ratio,
    }));
  };

  const markersByIsland = useMemo(() => {
    const grouped: Record<string, MapMarker[]> = {};
    for (const marker of markers) {
      if (!grouped[marker.islandSlug]) grouped[marker.islandSlug] = [];
      grouped[marker.islandSlug].push(marker);
    }
    return grouped;
  }, [markers]);

  const unlockedCount = useMemo(
    () => markers.filter((m) => isMarkerUnlocked(userXP, m.xpRequired)).length,
    [markers, userXP]
  );
  const completedCount = useMemo(
    () => markers.filter((m) => m.completed).length,
    [markers]
  );

  if (loading) {
    return <LoadingState message="Membentangkan Peta Kepulauan Nusantara..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadMapData} />;
  }

  return (
    <div className="relative flex h-[calc(100vh-8.25rem)] w-full flex-col overflow-hidden bg-[#0c1821] lg:h-screen">
      {/* Ocean Backdrop */}
      <img
        src="/images/bglaut.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 blur-[1px] select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(20,46,66,0.35)_0%,rgba(10,18,24,0.88)_100%)]"
      />

      {/* Top Overlay Header + Island Filter Bar */}
      <div className="relative z-20 flex flex-col gap-3 border-b border-[#d4a843]/15 bg-[#120f0c]/85 px-4 py-3 backdrop-blur-sm sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-lg font-bold text-[#f6efe2] sm:text-xl">
            Peta Nusantara
          </h1>
          <p className="text-xs text-[#b8a88c] tabular-nums">
            {unlockedCount}/{markers.length} situs terbuka · {completedCount}{" "}
            selesai · Geser peta atau pilih pulau
          </p>
        </div>

        {/* Interactive Island Quick-Jump Segmented Controls */}
        <div
          role="tablist"
          aria-label="Filter wilayah pulau"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedIsland === "all"}
            onClick={() => focusIsland("all")}
            className={`min-h-9 shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedIsland === "all"
                ? "bg-[#d4a843] text-[#14100c]"
                : "bg-[#1f1a15] text-[#c8b99e] hover:bg-[#2a221a] hover:text-[#f6efe2]"
            }`}
          >
            Semua Pulau
          </button>
          {ISLANDS_CONFIG.map((island) => (
            <button
              key={island.slug}
              type="button"
              role="tab"
              aria-selected={selectedIsland === island.slug}
              onClick={() => focusIsland(island.slug)}
              className={`min-h-9 shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedIsland === island.slug
                  ? "bg-[#d4a843] text-[#14100c]"
                  : "bg-[#1f1a15] text-[#c8b99e] hover:bg-[#2a221a] hover:text-[#f6efe2]"
              }`}
            >
              {island.name}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Cartographic Canvas */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className="relative flex-1 cursor-grab overflow-hidden select-none active:cursor-grabbing"
        style={{ touchAction: "none" }}
      >
        {/* Subtle Cartographic Latitude/Longitude Grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(212,168,67,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,168,67,0.22) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />

        {/* Transformable Archipelago Layer */}
        <div
          className="absolute top-0 left-0"
          style={{
            width: `${MAP_WIDTH}px`,
            height: `${MAP_HEIGHT}px`,
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${zoom})`,
            transformOrigin: "0 0",
            transition: isAnimating
              ? "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)"
              : "none",
          }}
          onTransitionEnd={() => setIsAnimating(false)}
        >
          {ISLANDS_CONFIG.map((island) => {
            const islandMarkers = markersByIsland[island.slug] ?? [];
            const isDimmed =
              selectedIsland !== "all" && selectedIsland !== island.slug;

            return (
              <div
                key={island.slug}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${
                  isDimmed ? "opacity-45" : "opacity-100"
                }`}
                style={{
                  top: island.top,
                  left: island.left,
                  width: island.widthPercent,
                  minWidth: `${island.minWidthPx}px`,
                  zIndex: island.zIndex,
                }}
              >
                <div className="relative">
                  <img
                    src={island.image}
                    alt={`Pulau ${island.name}`}
                    className="pointer-events-none h-auto w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] select-none"
                  />

                  {/* Subtle Island Label */}
                  <span
                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 font-display text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-[#f6efe2]/80 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${ISLAND_LABEL_POSITION[island.slug]}`}
                  >
                    {island.name}
                  </span>

                  {/* Interactive Landmark Pins */}
                  {islandMarkers.map((marker) => {
                    const unlocked = isMarkerUnlocked(
                      userXP,
                      marker.xpRequired
                    );
                    return (
                      <div
                        key={marker.id}
                        className="group absolute z-30 -translate-x-1/2 -translate-y-1/2"
                        style={{
                          top: marker.posTop,
                          left: marker.posLeft,
                        }}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (dragRef.current.moved) return;
                            playSelect();
                            setActiveMarker(marker);
                          }}
                          aria-label={
                            unlocked
                              ? `Buka quest ${marker.name} di ${marker.wilayah}`
                              : `Situs terkunci ${marker.name}, butuh ${marker.xpRequired} XP`
                          }
                          className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-lg transition-transform duration-150 hover:scale-115 focus-visible:scale-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6efe2] ${
                            marker.completed
                              ? "border-[#dcf7eb] bg-[#2e9e75] text-[#091811]"
                              : unlocked
                                ? "border-[#fff6de] bg-[#d4a843] text-[#14100c]"
                                : "border-[#9f8f75] bg-[#1f1a15] text-[#c8b99e]"
                          }`}
                        >
                          {marker.completed ? (
                            <Check className="h-4 w-4 stroke-[3]" />
                          ) : unlocked ? (
                            <Compass className="h-4 w-4" />
                          ) : (
                            <Lock className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {/* Hover/Focus Tooltip */}
                        <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-lg border border-[#d4a843]/30 bg-[#14100c]/95 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-[#f6efe2] opacity-0 shadow-xl transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                          {marker.name}
                          {!unlocked && (
                            <span className="ml-1.5 font-mono text-[#e4bc5e]">
                              ({marker.xpRequired} XP)
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom-Left Compact Legend */}
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden items-center gap-4 rounded-xl border border-[#d4a843]/20 bg-[#120f0c]/85 px-4 py-2 text-xs text-[#d6c9b0] backdrop-blur-sm sm:flex">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-[#d4a843]" />
            Siap Dimainkan
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-[#5fd3a7]" />
            Selesai
          </span>
          <span className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-[#9f8f75]" />
            Terkunci
          </span>
        </div>

        {/* Bottom-Right Zoom & Reset Controls */}
        <div className="absolute right-4 bottom-4 z-20 flex flex-col gap-1.5 rounded-xl border border-[#d4a843]/25 bg-[#120f0c]/90 p-1.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => handleZoomBy(0.35)}
            aria-label="Perbesar peta"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#f6efe2] transition-colors hover:bg-[#231d17] hover:text-[#d4a843]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomBy(-0.35)}
            aria-label="Perkecil peta"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#f6efe2] transition-colors hover:bg-[#231d17] hover:text-[#d4a843]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => fitMapToContainer(true)}
            aria-label="Atur ulang posisi peta"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#f6efe2] transition-colors hover:bg-[#231d17] hover:text-[#d4a843]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Landmark Preview Modal */}
      {activeMarker && (
        <QuestPreviewModal
          marker={activeMarker}
          userXP={userXP}
          onClose={() => setActiveMarker(null)}
          onStartQuest={(marker) => router.push(`/quest/${marker.id}`)}
        />
      )}
    </div>
  );
}
