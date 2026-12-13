import { NextRequest, NextResponse } from "next/server";
import { getSessionFromRequest, verifyMutationOrigin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { updateProfileSchema } from "@/lib/validations/schemas";
import { getUserWithProfileById } from "@/services/user.service";
import { updateUserProfileInDb } from "@/services/profile.service";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const found = await getUserWithProfileById(session.userId);
    if (!found) {
      throw new Error("UNAUTHORIZED");
    }

    return NextResponse.json({
      success: true,
      data: found.profile,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memuat profil pengguna.");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    if (!verifyMutationOrigin(req)) {
      throw new Error("FORBIDDEN");
    }
    const session = getSessionFromRequest(req);
    if (!session) {
      throw new Error("UNAUTHORIZED");
    }

    const body = await req.json();
    const parsed = updateProfileSchema.parse(body);
    const updated = await updateUserProfileInDb(session.userId, parsed);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    return handleApiError(error, "Gagal memperbarui profil pengguna.");
  }
}
