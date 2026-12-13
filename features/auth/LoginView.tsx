"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Compass, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { AuthSplitShell } from "./AuthSplitShell";
import { Button, Modal } from "@/components/ui/GamePrimitives";
import { useGameSession } from "@/hooks/useGameSession";
import { validateEmail } from "@/lib/gameRules";
import { loginWithEmail } from "@/services/authService";

export function LoginView() {
  const router = useRouter();
  const { mode, isHydrated, refreshUser, startDemoSession, notify } =
    useGameSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    if (isHydrated && mode) {
      router.replace("/");
    }
  }, [isHydrated, mode, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (!password) {
      setError("Kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      await refreshUser();
      notify("Selamat datang kembali di Nusantara!", "success");
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server Nusa API."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoPlay = () => {
    startDemoSession();
    notify("Memasuki Mode Jelajah Lokal Nusantara.", "success");
    router.replace("/");
  };

  const handleCharacterOnboarding = () => {
    startDemoSession();
    router.push("/character-select");
  };

  return (
    <AuthSplitShell>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold text-[#f6efe2] sm:text-3xl">
          Masuk Ekspedisi
        </h2>
        <p className="mt-1.5 text-sm text-[#b8a88c]">
          Lanjutkan perjalanan sejarahmu atau jelajahi langsung dengan mode
          lokal.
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
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-[#d6c9b0]"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              id="login-email"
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
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-[#d6c9b0]"
            >
              Kata Sandi
            </label>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs font-semibold text-[#d4a843] hover:underline"
            >
              Lupa Kata Sandi?
            </button>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9f8f75]" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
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
        </div>

        <Button
          type="submit"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          Masuk dengan Akun
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#d4a843]/20" />
        <span className="text-xs font-medium text-[#9f8f75]">
          Atau Langsung Bermain
        </span>
        <div className="h-px flex-1 bg-[#d4a843]/20" />
      </div>

      <div className="space-y-2.5">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          data-start="true"
          onClick={handleDemoPlay}
          className="w-full"
        >
          <Compass className="h-4 w-4 text-[#d4a843]" />
          Mulai Mode Jelajah Lokal
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={handleCharacterOnboarding}
          className="w-full text-xs"
        >
          Pilih Karakter Baru (Mas Jaka / Lilis)
        </Button>
      </div>

      <p className="mt-7 text-center text-sm text-[#b8a88c]">
        Belum punya akun Nusa Quest?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#d4a843] hover:underline"
        >
          Daftar Sekarang
        </Link>
      </p>

      <Modal
        open={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Pemulihan Kata Sandi"
        subtitle="Bantuan akses akun Nusa Quest"
      >
        <p className="text-sm leading-relaxed text-[#d6c9b0]">
          Untuk mengatur ulang kata sandi akun server Nusa API, hubungi tim
          pengelola melalui email resmi di{" "}
          <a
            href="mailto:yusufrickyhartonoz3@gmail.com?subject=Pemulihan%20Akun%20Nusa%20Quest"
            className="font-semibold text-[#d4a843] hover:underline"
          >
            yusufrickyhartonoz3@gmail.com
          </a>{" "}
          dengan menyertakan email terdaftar Anda.
        </p>
        <div className="mt-6 flex justify-end">
          <Button variant="secondary" onClick={() => setShowForgotModal(false)}>
            Mengerti
          </Button>
        </div>
      </Modal>
    </AuthSplitShell>
  );
}
