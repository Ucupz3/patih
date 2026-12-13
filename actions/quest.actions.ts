"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { startQuestSchema, submitQuestSchema } from "@/lib/validations/schemas";
import {
  abandonQuestAttemptForUser,
  startOrResumeQuestForUser,
  submitQuestAttemptForUser,
} from "@/services/quest.service";

export async function startQuestAction(questIdOrSlug: string) {
  const session = await getServerSession();
  if (!session) throw new Error("UNAUTHORIZED");

  const parsed = startQuestSchema.parse({ questIdOrSlug });
  return startOrResumeQuestForUser(session.userId, parsed.questIdOrSlug);
}

export async function submitQuestAction(
  attemptId: string,
  input: {
    answers: Array<{ questionId: string; selectedOptionId: string }>;
    timeSpentSec: number;
  }
) {
  const session = await getServerSession();
  if (!session) throw new Error("UNAUTHORIZED");

  const parsed = submitQuestSchema.parse(input);
  const outcome = await submitQuestAttemptForUser(
    session.userId,
    attemptId,
    parsed.answers,
    parsed.timeSpentSec
  );

  revalidatePath("/");
  revalidatePath("/peta");
  revalidatePath("/peringkat");
  revalidatePath("/akun");
  return outcome;
}

export async function abandonQuestAction(attemptId: string) {
  const session = await getServerSession();
  if (!session) throw new Error("UNAUTHORIZED");

  await abandonQuestAttemptForUser(session.userId, attemptId);
  return { success: true as const };
}
