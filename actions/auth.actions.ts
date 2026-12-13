"use server";

import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
} from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validations/schemas";
import {
  authenticateUserInDb,
  registerUserInDb,
} from "@/services/user.service";

export async function loginAction(input: { email: string; password: string }) {
  const parsed = loginSchema.parse(input);
  const { user, profile } = await authenticateUserInDb(
    parsed.email,
    parsed.password
  );

  const token = createSessionToken({ userId: user.id, role: user.role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true as const, user: profile };
}

export async function registerAction(input: {
  username: string;
  email: string;
  password: string;
  guestProgress?: {
    characterSlug?: "mas_jaka" | "lilis";
    completedQuestSlugs?: string[];
  };
}) {
  const parsed = registerSchema.parse(input);
  const { user, profile } = await registerUserInDb(parsed);

  const token = createSessionToken({ userId: user.id, role: user.role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true as const, user: profile };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: 0,
  });
  return { success: true as const };
}
