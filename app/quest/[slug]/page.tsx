import type { Metadata } from "next";
import { QuestArenaView } from "@/features/quest/QuestArenaView";

export const metadata: Metadata = {
  title: "Arena Quest",
  description:
    "Selesaikan tantangan sejarah dan budaya Nusantara untuk meraih XP dan membuka pulau baru.",
};

export default async function QuestPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <QuestArenaView markerId={slug} />;
}
