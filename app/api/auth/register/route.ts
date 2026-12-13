import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionToken,
  verifyMutationOrigin,
} from "@/lib/auth";
import { handleApiError } from "@/lib/apiErrors";
import { registerSchema } from "@/lib/validations/schemas";
import { registerUserInDb } from "@/services/user.service";

export async function POST(req: NextRequest) {
  try {
    if (!verifyMutationOrigin(req)) {
      return NextResponse.json(
        { success: false, message: "Permintaan lintas origin ditolak." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.parse(body);

    const { user, profile } = await registerUserInDb(parsed);
    const token = createSessionToken({
      userId: user.id,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        data: {
          accessToken: token,
          user: profile,
        },
      },
      { status: 201 }
    );

    attachSessionCookie(response, token, req);
    return response;
  } catch (error) {
    return handleApiError(error, "Pendaftaran akun gagal. Silakan coba lagi.");
  }
}
