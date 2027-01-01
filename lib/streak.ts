import { addDays } from "@/lib/dates";

export function calculateStreak(activityDates: string[], today: string): number {
  const days = new Set(activityDates);
  if (days.size === 0) return 0;

  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function streakMessage(streak: number): string {
  if (streak <= 0) return "A fresh start whenever you are ready.";
  if (streak === 1) return "1 day together. Nice start.";
  return `${streak} days in a row. Keep the cozy streak going.`;
}
