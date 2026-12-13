import type { Metadata } from "next";
import { PeringkatView } from "@/features/peringkat/PeringkatView";

export const metadata: Metadata = {
  title: "Peringkat",
  description:
    "Lihat tiga besar podium dan peringkat seluruh penjelajah sejarah Nusantara.",
};

export default function PeringkatPage() {
  return <PeringkatView />;
}
