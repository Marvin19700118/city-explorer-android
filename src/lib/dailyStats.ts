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

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function isToday(dateStr: string): boolean {
  return dateStr === getTodayString();
}

export function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === yesterday.toISOString().split('T')[0];
}

export function updateStreak(streak: Streak, todayStr: string): Streak {
  if (isToday(streak.lastWalkDate)) {
    return streak;
  }
  if (isYesterday(streak.lastWalkDate)) {
    return { lastWalkDate: todayStr, count: streak.count + 1 };
  }
  return { lastWalkDate: todayStr, count: 1 };
}
