import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateNextDailyStreak,
  getJakartaDateString,
  getJakartaWeekBounds,
} from "./timezone";

describe("Asia/Jakarta timezone and daily streak logic", () => {
  it("converts UTC timestamps accurately into Asia/Jakarta YYYY-MM-DD dates", () => {
    // 2026-05-10 16:59 UTC is 2026-05-10 23:59 WIB
    assert.equal(
      getJakartaDateString(new Date("2026-05-10T16:59:59Z")),
      "2026-05-10"
    );
    // 2026-05-10 17:00 UTC is 2026-05-11 00:00 WIB (next day!)
    assert.equal(
      getJakartaDateString(new Date("2026-05-10T17:00:00Z")),
      "2026-05-11"
    );
  });

  it("computes consecutive, same-day, and broken streaks cleanly in WIB", () => {
    const first = calculateNextDailyStreak(
      null,
      0,
      0,
      new Date("2026-05-10T12:00:00Z")
    );
    assert.deepEqual(first, {
      currentStreak: 1,
      longestStreak: 1,
      alreadyAnsweredToday: false,
    });

    // Consecutive day in WIB
    const second = calculateNextDailyStreak(
      new Date("2026-05-10T16:30:00Z"), // May 10 23:30 WIB
      2,
      3,
      new Date("2026-05-10T17:15:00Z") // May 11 00:15 WIB
    );
    assert.deepEqual(second, {
      currentStreak: 3,
      longestStreak: 3,
      alreadyAnsweredToday: false,
    });

    // Same day in WIB
    const sameDay = calculateNextDailyStreak(
      new Date("2026-05-11T01:00:00Z"),
      4,
      5,
      new Date("2026-05-11T10:00:00Z")
    );
    assert.equal(sameDay.alreadyAnsweredToday, true);
    assert.equal(sameDay.currentStreak, 4);

    // Missed a day -> resets streak to 1, preserves longestStreak
    const broken = calculateNextDailyStreak(
      new Date("2026-05-08T10:00:00Z"),
      6,
      8,
      new Date("2026-05-11T10:00:00Z")
    );
    assert.deepEqual(broken, {
      currentStreak: 1,
      longestStreak: 8,
      alreadyAnsweredToday: false,
    });
  });

  it("returns 7-day Monday-to-Sunday bounds aligned to WIB", () => {
    const { startAt, endAt } = getJakartaWeekBounds(
      new Date("2026-05-13T05:00:00Z") // Wednesday WIB
    );
    assert.equal(getJakartaDateString(startAt), "2026-05-11"); // Monday
    assert.equal(getJakartaDateString(endAt), "2026-05-17"); // Sunday
    assert.ok(endAt.getTime() > startAt.getTime());
  });
});
