import type { Metadata, Viewport } from "next";
import { Cinzel, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { GameProvider } from "@/hooks/useGameSession";
import "./globals.css";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nusa Quest — Jelajahi Sejarah dan Budaya Nusantara",
    template: "%s | Nusa Quest",
  },
  description:
    "Game petualangan interaktif penjelajahan sejarah dan budaya Nusantara berbasis Next.js dengan peta kepulauan, quest kuis, misi mingguan, lencana pencapaian, dan papan peringkat.",
  openGraph: {
    title: "Nusa Quest — Jelajahi Sejarah dan Budaya Nusantara",
    description:
      "Jelajahi enam pulau besar Indonesia, taklukkan quest sejarah, kumpulkan XP, raih lencana kerajaan, dan puncaki papan peringkat Nusantara.",
    type: "website",
  },
  icons: {
    icon: "/images/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#120f0c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${cinzel.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#120f0c] text-[#f6efe2] antialiased selection:bg-[#d4a843]/30 selection:text-[#f6efe2]">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
