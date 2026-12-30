import type { GameSession, Profile } from './types.ts';

export type Category = 'mathematics' | 'language' | 'nature' | 'creativity' | 'thinking';
/** Describes how much a child explored, never how well. */
export type Activity = 'new' | 'started' | 'active' | 'growing';

export interface CategoryReport { category: Category; count: number; activity: Activity }

export function buildReport(sessions: Pick<GameSession, 'game'>[], categoryOf: Record<string, Category>): CategoryReport[] {
  const categories = [...new Set(Object.values(categoryOf))];
  return categories.map((category) => {
    const count = sessions.filter((s) => categoryOf[s.game] === category).length;
    return { category, count, activity: count === 0 ? 'new' : count < 4 ? 'started' : count < 10 ? 'active' : 'growing' };
  });
}

/** YYYY-MM-DD in the device's own time zone. */
export function dayKey(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function secondsLeft(p: Profile, today = dayKey(), extraMinutes = 0): number {
  if (p.dailyMinutes === null) return Infinity;
  return Math.max(0, (p.dailyMinutes + extraMinutes) * 60 - (p.playDays[today] ?? 0));
}
