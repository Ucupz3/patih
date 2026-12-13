"use client";

import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, Compass, X } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a843] disabled:cursor-not-allowed disabled:opacity-50";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#d4a843] text-[#14100c] hover:bg-[#e4bc5e] active:scale-[0.98] shadow-[0_4px_16px_rgba(212,168,67,0.22)]",
    secondary:
      "border border-[#d4a843]/30 bg-[#231d17] text-[#f6efe2] hover:border-[#d4a843]/60 hover:bg-[#2c241c] active:scale-[0.98]",
    ghost:
      "text-[#b8a88c] hover:bg-[#231d17] hover:text-[#f6efe2] active:scale-[0.98]",
    danger:
      "border border-[#d05344]/40 bg-[#2b1715] text-[#f8c6bf] hover:border-[#d05344]/80 hover:bg-[#381d1a] active:scale-[0.98]",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "min-h-10 px-3.5 py-2 text-xs",
    md: "min-h-11 px-5 py-2.5 text-sm",
    lg: "min-h-12 px-6 py-3 text-sm sm:text-base",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}

export function ProgressBar({
  percent,
  tone = "gold",
  className = "",
  label,
}: {
  percent: number;
  tone?: "gold" | "jade" | "crimson";
  className?: string;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const fillClass =
    tone === "jade"
      ? "bg-[#2e9e75]"
      : tone === "crimson"
        ? "bg-[#d05344]"
        : "bg-[#d4a843]";

  return (
    <div
      role="progressbar"
      aria-label={label || "Progres"}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2.5 w-full overflow-hidden rounded-full bg-[#120f0c] ring-1 ring-inset ring-[#d4a843]/20 ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${fillClass}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function PlayerAvatar({
  src,
  name,
  size = "md",
  ringClass = "ring-[#d4a843]/60",
}: {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  ringClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  const dims = {
    sm: "h-10 w-10 text-sm",
    md: "h-12 w-12 text-base",
    lg: "h-20 w-20 text-2xl",
    xl: "h-28 w-28 sm:h-32 sm:w-32 text-3xl",
  }[size];

  const initial = name.trim().charAt(0).toUpperCase() || "N";

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl bg-[#2a221a] ring-2 ${ringClass} ${dims}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={`Avatar ${name}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-display font-bold text-[#d4a843]">
          {initial}
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-[#d4a843]/25 bg-[#1b1612] shadow-2xl ${maxWidthClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#d4a843]/15 px-6 py-4">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="font-display text-lg font-bold text-[#f6efe2]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#b8a88c]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#b8a88c] transition-colors hover:bg-[#2a221a] hover:text-[#f6efe2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function LoadingState({
  message = "Memuat Gulungan Nusantara...",
}: {
  message?: string;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d4a843]/30 bg-[#1c1713]">
        <Compass className="h-7 w-7 animate-spin text-[#d4a843]" />
      </div>
      <p className="text-sm font-medium text-[#b8a88c]">{message}</p>
    </div>
  );
}

export function ErrorState({
  title = "Gagal Memuat Data",
  message,
  onRetry,
  actionLabel = "Coba Lagi",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  actionLabel?: string;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#d05344]/30 bg-[#1b1612] p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#d05344]/15 text-[#e88376]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="font-display text-lg font-bold text-[#f6efe2]">
          {title}
        </h2>
        <p className="mt-2 text-sm text-[#b8a88c]">{message}</p>
        {onRetry && (
          <div className="mt-6 flex justify-center">
            <Button onClick={onRetry}>{actionLabel}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
