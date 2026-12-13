import type { Metadata } from "next";
import { BerandaView } from "@/features/beranda/BerandaView";

export const metadata: Metadata = {
  title: "Beranda",
  description:
    "Markas ekspedisi Nusa Quest: pantau progres XP, kerjakan Quiz Harian, dan klaim hadiah Misi Mingguan.",
};

export default function BerandaPage() {
  return <BerandaView />;
}
