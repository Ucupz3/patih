"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { claimWeeklyMissionForUser } from "@/services/mission.service";

export async function claimMissionAction(missionId: string) {
  const session = await getServerSession();
  if (!session) throw new Error("UNAUTHORIZED");

  const outcome = await claimWeeklyMissionForUser(session.userId, missionId);
  revalidatePath("/");
  revalidatePath("/peringkat");
  revalidatePath("/akun");
  return outcome;
}
