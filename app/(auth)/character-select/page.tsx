import type { Metadata } from "next";
import { CharacterSelectView } from "@/features/auth/CharacterSelectView";

export const metadata: Metadata = {
  title: "Pilih Karakter",
  description:
    "Pilih pendamping petualangan Mas Jaka atau Lilis untuk menjelajahi Nusantara.",
};

export default function CharacterSelectPage() {
  return <CharacterSelectView />;
}
