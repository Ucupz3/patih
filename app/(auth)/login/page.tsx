import type { Metadata } from "next";
import { LoginView } from "@/features/auth/LoginView";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke Nusa Quest untuk melanjutkan penjelajahan sejarah dan budaya Nusantara.",
};

export default function LoginPage() {
  return <LoginView />;
}
