const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Formats a Date into YYYY-MM-DD in Asia/Jakarta (UTC+7).
 */
export function getJakartaDateString(date: Date = new Date()): string {
  const jakartaMs = date.getTime() + JAKARTA_OFFSET_MS;
  const shifted = new Date(jakartaMs);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns the start and end UTC Date bounds for the current week (Monday 00:00 WIB to Sunday 23:59:59.999 WIB).
 */
export function getJakartaWeekBounds(date: Date = new Date()): {
  startAt: Date;
  endAt: Date;
} {
  const jakartaMs = date.getTime() + JAKARTA_OFFSET_MS;
  const shifted = new Date(jakartaMs);
  const dayOfWeek = shifted.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const mondayUtcMs =
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate() + diffToMonday,
      0,
      0,
      0,
      0
    ) - JAKARTA_OFFSET_MS;

  const sundayEndUtcMs = mondayUtcMs + 7 * DAY_MS - 1;
  return {
    startAt: new Date(mondayUtcMs),
    endAt: new Date(sundayEndUtcMs),
  };
}

/**
 * Calculates the next daily quiz streak based on Asia/Jakarta calendar days.
 */
export function calculateNextDailyStreak(
  lastDailyQuizAt: Date | null,
  currentStreak: number,
  longestStreak: number,
  now: Date = new Date()
): {
  currentStreak: number;
  longestStreak: number;
  alreadyAnsweredToday: boolean;
} {
  const todayStr = getJakartaDateString(now);

  if (!lastDailyQuizAt) {
    const nextCurrent = 1;
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(longestStreak, nextCurrent),
      alreadyAnsweredToday: false,
    };
  }

  const lastStr = getJakartaDateString(lastDailyQuizAt);
  if (lastStr === todayStr) {
    return {
      currentStreak: Math.max(1, currentStreak),
      longestStreak: Math.max(longestStreak, currentStreak, 1),
      alreadyAnsweredToday: true,
    };
  }

  const yesterdayStr = getJakartaDateString(new Date(now.getTime() - DAY_MS));
  const nextCurrent = lastStr === yesterdayStr ? currentStreak + 1 : 1;

  return {
    currentStreak: nextCurrent,
    longestStreak: Math.max(longestStreak, nextCurrent),
    alreadyAnsweredToday: false,
  };
}
