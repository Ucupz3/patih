import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateLevel,
  evaluateBadgeTier,
  evaluateQuestSubmission,
  formatDuration,
  getLevelProgressPercent,
  getRemainingXp,
  getUnlockedBadgeCount,
  getUnlockProgressPercent,
  getXpForNextLevel,
  isMarkerUnlocked,
  rankLeaderboard,
  shuffleItems,
  validateEmail,
  validatePassword,
  validateUsername,
} from "./gameRules";
import { BADGE_CATEGORIES } from "./badgeConfig";
import { DEMO_QUESTS } from "./demoData";
import type { PlayerStats } from "@/types/game";

test("level and XP progression math stays consistent", () => {
  assert.equal(calculateLevel(0), 1);
  assert.equal(calculateLevel(499), 1);
  assert.equal(calculateLevel(500), 2);
  assert.equal(calculateLevel(1250), 3);
  assert.equal(getXpForNextLevel(1), 500);
  assert.equal(getXpForNextLevel(3), 1500);
  assert.equal(getLevelProgressPercent(0, 1), 0);
  assert.equal(getLevelProgressPercent(250, 1), 50);
  assert.equal(getLevelProgressPercent(750, 2), 50);
});

test("marker unlock thresholds and progress bars compute accurately", () => {
  assert.equal(isMarkerUnlocked(0, 0), true);
  assert.equal(isMarkerUnlocked(299, 300), false);
  assert.equal(isMarkerUnlocked(300, 300), true);
  assert.equal(getRemainingXp(180, 300), 120);
  assert.equal(getRemainingXp(400, 300), 0);
  assert.equal(getUnlockProgressPercent(150, 300), 50);
  assert.equal(getUnlockProgressPercent(500, 300), 100);
});

test("badge tiers evaluate correctly across all 5 categories", () => {
  const beginnerStats: PlayerStats = {
    totalXP: 120,
    pulauDijelajahi: 0,
    questSelesai: 0,
    menitBermain: 10,
    questPerfect: 0,
    pulauKomplit: 0,
  };
  assert.equal(getUnlockedBadgeCount(BADGE_CATEGORIES, beginnerStats), 0);

  const midStats: PlayerStats = {
    totalXP: 1050,
    pulauDijelajahi: 3,
    questSelesai: 4,
    menitBermain: 65,
    questPerfect: 5,
    pulauKomplit: 1,
  };
  assert.equal(evaluateBadgeTier(BADGE_CATEGORIES[0], midStats), 1); // Silver XP Hunter
  assert.equal(evaluateBadgeTier(BADGE_CATEGORIES[1], midStats), 1); // Nusantara Penjelajah
  assert.equal(evaluateBadgeTier(BADGE_CATEGORIES[2], midStats), 0); // Murid Cendekiawan
  assert.equal(evaluateBadgeTier(BADGE_CATEGORIES[3], midStats), 0); // Baru Veteran
  assert.equal(evaluateBadgeTier(BADGE_CATEGORIES[4], midStats), 0); // Bronze Problem Solver
  assert.equal(getUnlockedBadgeCount(BADGE_CATEGORIES, midStats), 5);
});

test("quest submission evaluates accuracy, perfect bonus, and participation floor", () => {
  const borobudur = DEMO_QUESTS[0];
  const perfectAnswers = borobudur.questions.map((q) => ({
    quiz_id: q.id,
    selected_option_id: q.correctOptionId!,
  }));
  const perfectRes = evaluateQuestSubmission(
    borobudur.questions,
    perfectAnswers,
    borobudur.marker.xpReward,
    42
  );
  assert.equal(perfectRes.score, 100);
  assert.equal(perfectRes.isPerfect, true);
  assert.equal(perfectRes.correctCount, 4);
  assert.equal(perfectRes.xpGained, Math.round(160 * 1.2));

  const wrongAnswers = borobudur.questions.map((q) => ({
    quiz_id: q.id,
    selected_option_id: "wrong-id",
  }));
  const zeroRes = evaluateQuestSubmission(
    borobudur.questions,
    wrongAnswers,
    borobudur.marker.xpReward,
    30
  );
  assert.equal(zeroRes.score, 0);
  assert.equal(zeroRes.isPerfect, false);
  assert.equal(zeroRes.xpGained, Math.round(160 * 0.2));
});

test("leaderboard ranks descending by XP and shuffles deterministically", () => {
  const ranked = rankLeaderboard([
    { id: "1", name: "Budi", avatar: null, xp: 300, level: 1, isCurrentUser: false },
    { id: "2", name: "Sari", avatar: null, xp: 900, level: 2, isCurrentUser: true },
    { id: "3", name: "Andi", avatar: null, xp: 600, level: 2, isCurrentUser: false },
  ]);
  assert.equal(ranked[0].name, "Sari");
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[2].name, "Budi");
  assert.equal(ranked[2].rank, 3);

  const original = [1, 2, 3, 4];
  const shuffled = shuffleItems(original, () => 0.25);
  assert.equal(shuffled.length, 4);
  assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4]);
});

test("form validation helpers enforce rules without bypassing empty inputs", () => {
  assert.notEqual(validateUsername(""), null);
  assert.notEqual(validateUsername("ab"), null);
  assert.equal(validateUsername("Mas Jaka"), null);

  assert.notEqual(validateEmail(""), null);
  assert.notEqual(validateEmail("not-an-email"), null);
  assert.equal(validateEmail("penjelajah@nusaquest.id"), null);

  assert.notEqual(validatePassword("1234567"), null);
  assert.equal(validatePassword("12345678"), null);

  assert.equal(formatDuration(45), "45 dtk");
  assert.equal(formatDuration(125), "2 mnt 05 dtk");
});
