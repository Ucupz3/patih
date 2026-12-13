import type { Metadata } from "next";
import { RegisterView } from "@/features/auth/RegisterView";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description:
    "Buat akun penjelajah Nusa Quest dan simpan progres XP serta lencana kerajaanmu.",
};

export default function RegisterPage() {
  return <RegisterView />;
}
