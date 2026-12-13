"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { AuthSplitShell } from "./AuthSplitShell";
import { Button, Modal } from "@/components/ui/GamePrimitives";
import { useGameSession } from "@/hooks/useGameSession";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/gameRules";
import { registerAccount } from "@/services/authService";

export function RegisterView() {
  const router = useRouter();
  const { refreshUser, notify } = useGameSession();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | null>(
    null
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameErr = validateUsername(username);
    if (nameErr) {
      setError(nameErr);
      return;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    if (!agreeTerms) {
      setError("Anda wajib menyetujui Syarat & Ketentuan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      await registerAccount({ username, email, password });
      await refreshUser();
      notify("Akun berhasil dibuat! Pilih karakter Nusantara-mu.", "success");
      router.push("/character-select");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mendaftarkan akun."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold text-[#f6efe2] sm:text-3xl">
          Daftar Penjelajah
        </h2>
        <p className="mt-1.5 text-sm text-[#b8a88c]">
          Buat akun untuk menyimpan skor, XP, dan lencana di papan peringkat
          Nusantara.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-[#d05344]/40 bg-[#2b1715] px-4 py-3 text-sm text-[#f8c6bf]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="reg-username"
            className="mb-1.5 block text-xs font-semibold text-[#d6c9b0]"
          >
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Minimal 3 karakter"
              maxLength={50}
              className="min-h-11 w-full rounded-xl border border-[#d4a843]/25 bg-[#120f0c] py-2.5 pr-4 pl-10 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-xs font-semibold text-[#d6c9b0]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="min-h-11 w-full rounded-xl border border-[#d4a843]/25 bg-[#120f0c] py-2.5 pr-4 pl-10 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-semibold text-[#d6c9b0]"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              maxLength={100}
              className="min-h-11 w-full rounded-xl border border-[#d4a843]/25 bg-[#120f0c] py-2.5 pr-11 pl-10 text-sm text-[#f6efe2] placeholder-[#7d6f5a] outline-none transition-colors focus:border-[#d4a843]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#9f8f75] hover:text-[#f6efe2]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#9f8f75]">
            Gunakan minimal 8 karakter ({password.length}/8)
          </p>
        </div>

        <div className="flex items-start gap-2.5 pt-1">
          <input
            id="agree-terms"
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-[#d4a843]/40 bg-[#120f0c] accent-[#d4a843]"
          />
          <label
            htmlFor="agree-terms"
            className="text-xs leading-relaxed text-[#b8a88c]"
          >
            Saya menyetujui{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="font-semibold text-[#d4a843] hover:underline"
            >
              Syarat & Ketentuan
            </button>{" "}
            serta{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="font-semibold text-[#d4a843] hover:underline"
            >
              Kebijakan Privasi
            </button>{" "}
            Nusa Quest.
          </label>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          Buat Akun
        </Button>
      </form>

      <p className="mt-7 text-center text-sm text-[#b8a88c]">
        Sudah memiliki akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#d4a843] hover:underline"
        >
          Masuk Sekarang
        </Link>
      </p>

      <Modal
        open={policyModal !== null}
        onClose={() => setPolicyModal(null)}
        title={
          policyModal === "terms" ? "Syarat & Ketentuan" : "Kebijakan Privasi"
        }
      >
        {policyModal === "terms" ? (
          <div className="space-y-3 text-sm leading-relaxed text-[#d6c9b0]">
            <p>
              Nusa Quest adalah permainan edukatif penjelajahan sejarah dan
              budaya Indonesia. Pemain diharapkan menggunakan nama pengguna yang
              sopan serta menjaga integritas permainan pada papan peringkat.
            </p>
            <p>
              Seluruh skor, XP, dan pencapaian lencana dihitung secara adil
              berdasarkan penyelesaian quest dan tantangan harian.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed text-[#d6c9b0]">
            <p>
              Data akun (nama pengguna, alamat email, avatar, dan progres XP)
              hanya digunakan untuk menyimpan perkembangan permainan Anda serta
              menampilkan posisi pada papan peringkat Nusa Quest.
            </p>
            <p>
              Pada Mode Jelajah Lokal, progres disimpan sepenuhnya di peramban
              perangkat Anda tanpa dikirim ke pihak ketiga.
            </p>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => setPolicyModal(null)}>
            Tutup
          </Button>
        </div>
      </Modal>
    </AuthSplitShell>
  );
}
