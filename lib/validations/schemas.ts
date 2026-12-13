import { z } from "zod";

export const guestProgressMigrationSchema = z
  .object({
    characterSlug: z.enum(["mas_jaka", "lilis"]).optional(),
    completedQuestSlugs: z.array(z.string().min(1).max(80)).max(20).optional(),
  })
  .optional();

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Nama pengguna minimal 3 karakter.")
    .max(50, "Nama pengguna maksimal 50 karakter.")
    .regex(
      /^[a-zA-Z0-9_.\- ]+$/,
      "Nama pengguna hanya boleh berisi huruf, angka, spasi, titik, atau underscore."
    ),
  name: z.string().trim().min(2).max(60).optional(),
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(128, "Kata sandi maksimal 128 karakter."),
  guestProgress: guestProgressMigrationSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid."),
  password: z.string().min(1, "Kata sandi wajib diisi.").max(128),
});

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Nama pengguna minimal 3 karakter.")
    .max(50, "Nama pengguna maksimal 50 karakter.")
    .optional(),
  name: z.string().trim().min(2).max(60).optional(),
  characterSlug: z.enum(["mas_jaka", "lilis"]).optional(),
  avatarUrl: z
    .enum(["/images/avatar/mas_jaka.png", "/images/avatar/lilis.png"])
    .optional(),
});

export const startQuestSchema = z.object({
  questIdOrSlug: z.string().trim().min(1, "ID atau slug quest wajib diisi.").max(100),
});

export const submitQuestSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().trim().min(1),
        selectedOptionId: z.string().trim().min(1),
      })
    )
    .min(1, "Jawaban tidak boleh kosong.")
    .max(50),
  timeSpentSec: z.number().int().min(1).max(7200).default(10),
});

export const submitDailyQuizSchema = z.object({
  selectedOptionId: z.string().trim().min(1, "Pilihan jawaban wajib dipilih."),
});

export const leaderboardQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
