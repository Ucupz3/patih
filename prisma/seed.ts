import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  BadgeCategory,
  BadgeRequirementType,
  MissionType,
  PrismaClient,
  QuestDifficulty,
  QuestType,
} from "../generated/prisma/client";
import { BADGE_CATEGORIES, CHARACTERS } from "../lib/badgeConfig";
import {
  DEMO_DAILY_QUIZ_POOL,
  DEMO_QUESTS,
  INITIAL_DEMO_WEEKLY_TASKS,
} from "../lib/demoData";
import { ISLANDS_CONFIG } from "../lib/islandConfig";
import { getJakartaDateString, getJakartaWeekBounds } from "../lib/timezone";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL belum diatur. Salin .env.example menjadi .env dan isi koneksi PostgreSQL Anda."
  );
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function mapDifficulty(xpRequired: number): QuestDifficulty {
  if (xpRequired >= 450) return QuestDifficulty.SULIT;
  if (xpRequired >= 180) return QuestDifficulty.MENENGAH;
  return QuestDifficulty.MUDAH;
}

function mapMissionType(
  type: "complete_levels" | "perfect_score" | "login_streak" | "collect_xp"
): MissionType {
  switch (type) {
    case "complete_levels":
      return MissionType.COMPLETE_QUESTS;
    case "perfect_score":
      return MissionType.PERFECT_SCORE;
    case "login_streak":
      return MissionType.DAILY_QUIZ_STREAK;
    case "collect_xp":
      return MissionType.EARN_XP;
  }
}

function mapBadgeCategory(
  id: "xp" | "penjelajah" | "cendekiawan" | "veteran" | "problem_solver"
): { category: BadgeCategory; requirementType: BadgeRequirementType } {
  switch (id) {
    case "xp":
      return {
        category: BadgeCategory.XP_HUNTER,
        requirementType: BadgeRequirementType.TOTAL_XP,
      };
    case "penjelajah":
      return {
        category: BadgeCategory.PENJELAJAH,
        requirementType: BadgeRequirementType.ISLANDS_EXPLORED,
      };
    case "cendekiawan":
      return {
        category: BadgeCategory.CENDEKIAWAN,
        requirementType: BadgeRequirementType.QUESTS_COMPLETED,
      };
    case "veteran":
      return {
        category: BadgeCategory.VETERAN,
        requirementType: BadgeRequirementType.PLAYTIME_MINUTES,
      };
    case "problem_solver":
      return {
        category: BadgeCategory.PROBLEM_SOLVER,
        requirementType: BadgeRequirementType.PERFECT_QUESTS,
      };
  }
}

async function main() {
  console.log("Memulai seed database NUSA-QUEST...");

  // 1. Characters (Mas Jaka & Lilis)
  for (const char of CHARACTERS) {
    await prisma.character.upsert({
      where: { slug: char.id },
      update: {
        name: char.label,
        title: char.title,
        origin: char.origin,
        description: char.description,
        imageUrl: char.avatar,
        isActive: true,
      },
      create: {
        slug: char.id,
        name: char.label,
        title: char.title,
        origin: char.origin,
        description: char.description,
        imageUrl: char.avatar,
        isActive: true,
      },
    });
  }
  console.log(`✔ Seeded ${CHARACTERS.length} karakter utama.`);

  // 2. Islands (6 wilayah kepulauan Nusantara)
  const islandIdBySlug = new Map<string, string>();
  for (let i = 0; i < ISLANDS_CONFIG.length; i++) {
    const island = ISLANDS_CONFIG[i];
    const saved = await prisma.island.upsert({
      where: { slug: island.slug },
      update: {
        name: island.name,
        description: island.regionLabel,
        imageUrl: island.image,
        sortOrder: i + 1,
        isActive: true,
      },
      create: {
        slug: island.slug,
        name: island.name,
        description: island.regionLabel,
        imageUrl: island.image,
        sortOrder: i + 1,
        isActive: true,
      },
    });
    islandIdBySlug.set(island.slug, saved.id);
  }
  console.log(`✔ Seeded ${ISLANDS_CONFIG.length} wilayah kepulauan Nusantara.`);

  // 3. Quests, Questions, and AnswerOptions (12 situs sejarah Nusantara)
  let totalQuestionsSeeded = 0;
  for (const entry of DEMO_QUESTS) {
    const { marker, questions } = entry;
    const islandId = islandIdBySlug.get(marker.islandSlug);
    if (!islandId) continue;

    const quest = await prisma.quest.upsert({
      where: { slug: marker.slug },
      update: {
        islandId,
        title: marker.name,
        description: marker.deskripsi,
        wilayah: marker.wilayah,
        era: marker.era ?? null,
        thumbnailUrl: marker.thumbnail,
        posTop: marker.posTop,
        posLeft: marker.posLeft,
        xpRequired: marker.xpRequired,
        difficulty: mapDifficulty(marker.xpRequired),
        type: QuestType.HISTORY_QUIZ,
        rewardXP: marker.xpReward,
        maxScore: 100,
        isActive: true,
      },
      create: {
        slug: marker.slug,
        islandId,
        title: marker.name,
        description: marker.deskripsi,
        wilayah: marker.wilayah,
        era: marker.era ?? null,
        thumbnailUrl: marker.thumbnail,
        posTop: marker.posTop,
        posLeft: marker.posLeft,
        xpRequired: marker.xpRequired,
        difficulty: mapDifficulty(marker.xpRequired),
        type: QuestType.HISTORY_QUIZ,
        rewardXP: marker.xpReward,
        maxScore: 100,
        isActive: true,
      },
    });

    const pointsPerQuestion = Math.round(100 / Math.max(1, questions.length));
    for (let qIdx = 0; qIdx < questions.length; qIdx++) {
      const q = questions[qIdx];
      await prisma.question.upsert({
        where: { id: q.id },
        update: {
          questId: quest.id,
          questionText: q.question,
          explanation: q.explanation ?? null,
          points: pointsPerQuestion,
          sortOrder: qIdx + 1,
        },
        create: {
          id: q.id,
          questId: quest.id,
          questionText: q.question,
          explanation: q.explanation ?? null,
          points: pointsPerQuestion,
          sortOrder: qIdx + 1,
        },
      });
      totalQuestionsSeeded += 1;

      for (let oIdx = 0; oIdx < q.options.length; oIdx++) {
        const opt = q.options[oIdx];
        await prisma.answerOption.upsert({
          where: { id: opt.id },
          update: {
            questionId: q.id,
            optionText: opt.optionText,
            isCorrect: opt.id === q.correctOptionId,
            sortOrder: oIdx + 1,
          },
          create: {
            id: opt.id,
            questionId: q.id,
            optionText: opt.optionText,
            isCorrect: opt.id === q.correctOptionId,
            sortOrder: oIdx + 1,
          },
        });
      }
    }
  }
  console.log(
    `✔ Seeded ${DEMO_QUESTS.length} quest sejarah & ${totalQuestionsSeeded} soal.`
  );

  // 4. Daily Quiz Challenge Bank (1 quest per daily quiz pool item so each date maps cleanly)
  const jawaIslandId = islandIdBySlug.get("jawa")!;
  const dailyQuestIds: string[] = [];

  for (let i = 0; i < DEMO_DAILY_QUIZ_POOL.length; i++) {
    const dq = DEMO_DAILY_QUIZ_POOL[i];
    const dailyQuestSlug = `daily-challenge-${dq.id}`;
    const savedQuest = await prisma.quest.upsert({
      where: { slug: dailyQuestSlug },
      update: {
        islandId: jawaIslandId,
        title: `Quiz Harian Nusantara #${i + 1}`,
        description: "Tantangan sejarah harian Nusantara.",
        wilayah: "Nusantara",
        thumbnailUrl: "/images/generated/quest-backdrop-temple.jpg",
        xpRequired: 0,
        difficulty: QuestDifficulty.MUDAH,
        type: QuestType.DAILY_CHALLENGE,
        rewardXP: dq.xpReward,
        maxScore: 100,
        isActive: true,
      },
      create: {
        slug: dailyQuestSlug,
        islandId: jawaIslandId,
        title: `Quiz Harian Nusantara #${i + 1}`,
        description: "Tantangan sejarah harian Nusantara.",
        wilayah: "Nusantara",
        thumbnailUrl: "/images/generated/quest-backdrop-temple.jpg",
        xpRequired: 0,
        difficulty: QuestDifficulty.MUDAH,
        type: QuestType.DAILY_CHALLENGE,
        rewardXP: dq.xpReward,
        maxScore: 100,
        isActive: true,
      },
    });
    dailyQuestIds.push(savedQuest.id);

    await prisma.question.upsert({
      where: { id: dq.id },
      update: {
        questId: savedQuest.id,
        questionText: dq.pertanyaan,
        explanation: dq.explanation,
        points: 100,
        sortOrder: 1,
      },
      create: {
        id: dq.id,
        questId: savedQuest.id,
        questionText: dq.pertanyaan,
        explanation: dq.explanation,
        points: 100,
        sortOrder: 1,
      },
    });

    for (let oIdx = 0; oIdx < dq.options.length; oIdx++) {
      const opt = dq.options[oIdx];
      await prisma.answerOption.upsert({
        where: { id: opt.id },
        update: {
          questionId: dq.id,
          optionText: opt.optionText,
          isCorrect: opt.id === dq.correctOptionId,
          sortOrder: oIdx + 1,
        },
        create: {
          id: opt.id,
          questionId: dq.id,
          optionText: opt.optionText,
          isCorrect: opt.id === dq.correctOptionId,
          sortOrder: oIdx + 1,
        },
      });
    }
  }

  // Schedule DailyQuiz for today (Asia/Jakarta) + next 14 days
  const now = new Date();
  for (let offset = 0; offset < 14; offset++) {
    const targetDate = new Date(now.getTime() + offset * 24 * 60 * 60 * 1000);
    const quizDate = getJakartaDateString(targetDate);
    const questId = dailyQuestIds[offset % dailyQuestIds.length];
    const poolItem = DEMO_DAILY_QUIZ_POOL[offset % DEMO_DAILY_QUIZ_POOL.length];

    await prisma.dailyQuiz.upsert({
      where: { quizDate },
      update: {
        questId,
        rewardXP: poolItem.xpReward,
        isActive: true,
      },
      create: {
        quizDate,
        questId,
        rewardXP: poolItem.xpReward,
        isActive: true,
      },
    });
  }
  console.log(`✔ Seeded ${DEMO_DAILY_QUIZ_POOL.length} bank Quiz Harian & jadwal 14 hari.`);

  // 5. All 15 Badges (5 categories × 3 tiers)
  let badgeSort = 1;
  for (const cat of BADGE_CATEGORIES) {
    const { category, requirementType } = mapBadgeCategory(cat.id);
    for (let tierIdx = 0; tierIdx < cat.tiers.length; tierIdx++) {
      const tier = cat.tiers[tierIdx];
      const slug = `${cat.id}_tier_${tierIdx + 1}`;
      await prisma.badge.upsert({
        where: { slug },
        update: {
          name: `${cat.nama} — ${tier.nama}`,
          description: `${cat.deskripsi} (${tier.syarat})`,
          imageUrl: tier.image,
          category,
          requirementType,
          requirementValue: tier.threshold,
          sortOrder: badgeSort,
        },
        create: {
          slug,
          name: `${cat.nama} — ${tier.nama}`,
          description: `${cat.deskripsi} (${tier.syarat})`,
          imageUrl: tier.image,
          category,
          requirementType,
          requirementValue: tier.threshold,
          sortOrder: badgeSort,
        },
      });
      badgeSort += 1;
    }
  }
  console.log(`✔ Seeded ${badgeSort - 1} lencana pencapaian.`);

  // 6. Weekly Missions
  const { startAt, endAt } = getJakartaWeekBounds(now);
  for (const task of INITIAL_DEMO_WEEKLY_TASKS) {
    await prisma.weeklyMission.upsert({
      where: { slug: task.id },
      update: {
        title: task.judul,
        description: task.deskripsi,
        missionType: mapMissionType(task.type),
        targetValue: task.target,
        rewardXP: task.xpReward,
        startAt,
        endAt,
        isActive: true,
      },
      create: {
        slug: task.id,
        title: task.judul,
        description: task.deskripsi,
        missionType: mapMissionType(task.type),
        targetValue: task.target,
        rewardXP: task.xpReward,
        startAt,
        endAt,
        isActive: true,
      },
    });
  }
  console.log(`✔ Seeded ${INITIAL_DEMO_WEEKLY_TASKS.length} misi mingguan.`);
  console.log("Seed database NUSA-QUEST selesai!");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed database:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
