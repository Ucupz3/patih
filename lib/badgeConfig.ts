import type { BadgeCategory, CharacterOption } from "@/types/game";

export const BADGE_CATEGORIES: BadgeCategory[] = [
  {
    id: "xp",
    nama: "XP Hunter",
    deskripsi: "Kumpulkan pengalaman dari setiap penjelajahan sejarah Nusantara.",
    statKey: "totalXP",
    unit: "XP",
    tiers: [
      {
        nama: "Perunggu",
        syarat: "500 XP",
        threshold: 500,
        image: "/images/badges/xphunter_1.png",
      },
      {
        nama: "Perak",
        syarat: "1.000 XP",
        threshold: 1000,
        image: "/images/badges/xphunter_2.png",
      },
      {
        nama: "Emas",
        syarat: "2.000 XP",
        threshold: 2000,
        image: "/images/badges/xphunter_3.png",
      },
    ],
  },
  {
    id: "penjelajah",
    nama: "Penjelajah",
    deskripsi: "Berlayar dan tuntaskan situs budaya di berbagai kepulauan.",
    statKey: "pulauDijelajahi",
    unit: "pulau",
    tiers: [
      {
        nama: "Pemula",
        syarat: "Jelajahi 1 pulau",
        threshold: 1,
        image: "/images/badges/penjelajah_1.png",
      },
      {
        nama: "Nusantara",
        syarat: "Jelajahi 3 pulau",
        threshold: 3,
        image: "/images/badges/penjelajah_2.png",
      },
      {
        nama: "Sejati",
        syarat: "Jelajahi 6 pulau",
        threshold: 6,
        image: "/images/badges/penjelajah_3.png",
      },
    ],
  },
  {
    id: "cendekiawan",
    nama: "Cendekiawan",
    deskripsi: "Selesaikan gulungan quest sejarah untuk memperdalam wawasan.",
    statKey: "questSelesai",
    unit: "quest",
    tiers: [
      {
        nama: "Murid",
        syarat: "3 quest selesai",
        threshold: 3,
        image: "/images/badges/cendikiawan_1.png",
      },
      {
        nama: "Sarjana",
        syarat: "10 quest selesai",
        threshold: 10,
        image: "/images/badges/cendikiawan_2.png",
      },
      {
        nama: "Mahaguru",
        syarat: "20 quest selesai",
        threshold: 20,
        image: "/images/badges/cendikiawan_3.png",
      },
    ],
  },
  {
    id: "veteran",
    nama: "Veteran",
    deskripsi: "Dedikasikan waktumu mempelajari kisah kejayaan Nusantara.",
    statKey: "menitBermain",
    unit: "menit",
    tiers: [
      {
        nama: "Baru",
        syarat: "60 menit bermain",
        threshold: 60,
        image: "/images/badges/veteran_1.png",
      },
      {
        nama: "Tangguh",
        syarat: "300 menit bermain",
        threshold: 300,
        image: "/images/badges/veteran_2.png",
      },
      {
        nama: "Sejati",
        syarat: "600 menit bermain",
        threshold: 600,
        image: "/images/badges/veteran_3.png",
      },
    ],
  },
  {
    id: "problem_solver",
    nama: "Problem Solver",
    deskripsi: "Raih skor 100% tanpa satu pun jawaban keliru dalam quest.",
    statKey: "questPerfect",
    unit: "quest sempurna",
    tiers: [
      {
        nama: "Perunggu",
        syarat: "5 quest sempurna",
        threshold: 5,
        image: "/images/badges/problemsolver_1.png",
      },
      {
        nama: "Perak",
        syarat: "10 quest sempurna",
        threshold: 10,
        image: "/images/badges/problemsolver_2.png",
      },
      {
        nama: "Emas",
        syarat: "15 quest sempurna",
        threshold: 15,
        image: "/images/badges/problemsolver_3.png",
      },
    ],
  },
];

export const CHARACTERS: CharacterOption[] = [
  {
    id: "mas_jaka",
    label: "Mas Jaka",
    title: "Pendekar Keris & Penjaga Lontar",
    origin: "Tanah Jawa",
    description:
      "Pengembara muda yang membawa gulungan lontar kuno dan keris warisan untuk mengungkap jejak peradaban kepulauan.",
    avatar: "/images/avatar/mas_jaka.png",
  },
  {
    id: "lilis",
    label: "Lilis",
    title: "Pemandu Rimba & Pelindung Adat",
    origin: "Bumi Borneo",
    description:
      "Penjelajah pemberani dengan balutan motif ukiran Dayak yang tangkas menelusuri jalur rempah dan kearifan lokal.",
    avatar: "/images/avatar/lilis.png",
  },
];

export const AVATAR_OPTIONS = CHARACTERS.map((character) => ({
  id: character.id,
  label: character.label,
  src: character.avatar,
}));
