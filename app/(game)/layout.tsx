import type { ReactNode } from "react";
import GameShell from "@/components/layout/GameShell";

export default function GameLayout({ children }: { children: ReactNode }) {
  return <GameShell>{children}</GameShell>;
}
