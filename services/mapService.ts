import { DEMO_QUESTS } from "@/lib/demoData";
import { loadDemoState } from "@/lib/demoStorage";
import { apiRequest, getSessionMode } from "./apiClient";
import type { MapMarker } from "@/types/game";

function getDemoMarkersWithProgress(): MapMarker[] {
  const demoState = loadDemoState();
  return DEMO_QUESTS.map(({ marker }) => {
    const record = demoState.completedMarkers[marker.id];
    return {
      ...marker,
      completed: Boolean(record),
      bestScore: record?.bestScore,
    };
  });
}

export async function fetchArchipelagoMarkers(): Promise<MapMarker[]> {
  if (getSessionMode() === "demo") {
    return getDemoMarkersWithProgress();
  }

  const res = await apiRequest<{ markers: MapMarker[] }>("/islands");
  return res.data.markers;
}
