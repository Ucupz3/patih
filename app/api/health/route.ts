import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/prisma";

export async function GET() {
  return NextResponse.json({
    app: "nusa-quest-next",
    status: "ok",
    database: {
      orm: "prisma@7",
      provider: "postgresql",
      configured: isDatabaseConfigured(),
    },
  });
}
