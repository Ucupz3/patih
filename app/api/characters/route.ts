import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/apiErrors";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const characters = await prisma.character.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: characters,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memuat daftar karakter.");
  }
}
