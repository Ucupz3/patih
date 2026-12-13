"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { submitDailyQuizSchema } from "@/lib/validations/schemas";
import { submitDailyQuizForUser } from "@/services/quiz.service";

export async function submitDailyQuizAction(selectedOptionId: string) {
  const session = await getServerSession();
  if (!session) throw new Error("UNAUTHORIZED");

  const parsed = submitDailyQuizSchema.parse({ selectedOptionId });
  const outcome = await submitDailyQuizForUser(
    session.userId,
    parsed.selectedOptionId
  );

  revalidatePath("/");
  revalidatePath("/peringkat");
  revalidatePath("/akun");
  return outcome;
}
