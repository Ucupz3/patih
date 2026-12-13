import type { Metadata } from "next";
import { AkunView } from "@/features/akun/AkunView";

export const metadata: Metadata = {
  title: "Profil & Lencana",
  description:
    "Kelola profil penjelajah, avatar karakter, statistik permainan, dan koleksi lencana pencapaian Nusantara.",
};

export default function AkunPage() {
  return <AkunView />;
}
