import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { isDatabaseConfigured } from "./prisma";

export function handleApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        success: false,
        message: firstIssue?.message || "Input yang dikirim tidak valid.",
      },
      { status: 400 }
    );
  }

  const rawMsg = error instanceof Error ? error.message : "";

  if (rawMsg === "UNAUTHORIZED") {
    return NextResponse.json(
      { success: false, message: "Sesi Anda telah berakhir. Silakan masuk kembali." },
      { status: 401 }
    );
  }

  if (rawMsg === "FORBIDDEN") {
    return NextResponse.json(
      { success: false, message: "Anda tidak memiliki izin untuk aksi ini." },
      { status: 403 }
    );
  }

  const errCode =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";

  // Detect PostgreSQL connection / unavailable database errors safely without leaking credentials
  const isDbConnectionError =
    !isDatabaseConfigured() ||
    errCode === "ECONNREFUSED" ||
    errCode === "P1001" ||
    errCode === "P1002" ||
    errCode === "P1003" ||
    errCode === "P2021" ||
    rawMsg.includes("ECONNREFUSED") ||
    rawMsg.includes("connect ECONNREFUSED") ||
    rawMsg.includes("Can't reach database server");

  if (isDbConnectionError) {
    console.error("[NUSA-QUEST DB]", rawMsg);
    return NextResponse.json(
      {
        success: false,
        code: "DB_UNAVAILABLE",
        message:
          "Database PostgreSQL belum aktif atau belum dimigrasi. Jalankan Docker PostgreSQL & Prisma Migrate, atau gunakan Mode Jelajah Lokal.",
      },
      { status: 503 }
    );
  }

  if (rawMsg === "USERNAME_TAKEN") {
    return NextResponse.json(
      { success: false, message: "USERNAME_TAKEN" },
      { status: 409 }
    );
  }

  if (rawMsg === "SESSION_ACTIVE") {
    return NextResponse.json(
      { success: false, message: "SESSION_ACTIVE" },
      { status: 409 }
    );
  }

  // Known safe domain errors thrown by service layer (Indonesian messages)
  const isKnownDomainError =
    rawMsg.startsWith("Email") ||
    rawMsg.startsWith("Nama") ||
    rawMsg.startsWith("XP belum") ||
    rawMsg.startsWith("Lokasi quest") ||
    rawMsg.startsWith("Quest") ||
    rawMsg.startsWith("Sesi") ||
    rawMsg.startsWith("Quiz") ||
    rawMsg.startsWith("Pilihan") ||
    rawMsg.startsWith("Misi") ||
    rawMsg.startsWith("Hadiah");

  if (isKnownDomainError) {
    return NextResponse.json(
      { success: false, message: rawMsg },
      { status: 400 }
    );
  }

  console.error("[NUSA-QUEST API ERROR]", error);
  return NextResponse.json(
    { success: false, message: fallbackMessage },
    { status: 500 }
  );
}
