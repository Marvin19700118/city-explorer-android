export type DailyStats = {
  date: string; // YYYY-MM-DD
  distance: number; // km walked today
  goalKm: number;
  steps: number;
};

export type Streak = {
  lastWalkDate: string; // YYYY-MM-DD
  count: number;
};

const TAIPEI_UTC_OFFSET_MS = 8 * 60 * 60 * 1000;

function getTaipeiDateString(date: Date): string {
  return new Date(date.getTime() + TAIPEI_UTC_OFFSET_MS).toISOString().split('T')[0];
}

export function getTodayString(date = new Date()): string {
  return getTaipeiDateString(date);
}

export function getTodayStartDate(now = new Date()): Date {
  const [year, month, day] = getTodayString(now).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day) - TAIPEI_UTC_OFFSET_MS);
}

export function isToday(dateStr: string, now = new Date()): boolean {
  return dateStr === getTodayString(now);
}

export function getYesterdayString(now = new Date()): string {
  const taipeiNow = new Date(now.getTime() + TAIPEI_UTC_OFFSET_MS);
  taipeiNow.setUTCDate(taipeiNow.getUTCDate() - 1);
  return taipeiNow.toISOString().split('T')[0];
}

export function isYesterday(dateStr: string, now = new Date()): boolean {
  return dateStr === getYesterdayString(now);
}

export function updateStreak(streak: Streak, todayStr: string): Streak {
  if (streak.lastWalkDate === todayStr) {
    return streak;
  }
  if (streak.lastWalkDate === getYesterdayString()) {
    return { lastWalkDate: todayStr, count: streak.count + 1 };
  }
  return { lastWalkDate: todayStr, count: 1 };
}
