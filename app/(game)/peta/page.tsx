import type { Metadata } from "next";
import { ArchipelagoMapView } from "@/features/peta/ArchipelagoMapView";

export const metadata: Metadata = {
  title: "Peta Nusantara",
  description:
    "Jelajahi enam kepulauan Indonesia secara interaktif dan buka berbagai situs quest sejarah Nusantara.",
};

export default function PetaPage() {
  return <ArchipelagoMapView />;
}
