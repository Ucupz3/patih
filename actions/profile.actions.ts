"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validations/schemas";
import { updateUserProfileInDb } from "@/services/profile.service";

export async function updateProfileAction(input: {
  username?: string;
  name?: string;
  characterSlug?: "mas_jaka" | "lilis";
  avatarUrl?: "/images/avatar/mas_jaka.png" | "/images/avatar/lilis.png";
}) {
  const session = await getServerSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  const parsed = updateProfileSchema.parse(input);
  const updated = await updateUserProfileInDb(session.userId, parsed);

  revalidatePath("/");
  revalidatePath("/akun");
  revalidatePath("/peringkat");
  return { success: true as const, user: updated };
}
