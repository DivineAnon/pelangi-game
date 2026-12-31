import type { AgeGroup } from './types.ts';

export const MAX_LEVEL = 3;

/** Highest number per level. Each age group ends at the range set in the PRD (5, 10, 20). */
export const COUNT_LIMIT: Record<AgeGroup, [number, number, number]> = {
  '3-4': [3, 4, 5],
  '4-5': [5, 8, 10],
  '5-6': [10, 15, 20],
};

export function adaptLevel(level: number, result: { score: number; rounds: number }): number {
  if (result.rounds === 0) return level;
  const share = result.score / result.rounds;
  const change = share >= 0.8 ? 1 : share <= 0.4 ? -1 : 0;
  return Math.min(MAX_LEVEL, Math.max(1, level + change));
}

export interface CountRound {
  target: number;
  options: number[];
  /** From the second level of age 5-6 the objects come in two groups to add up. */
  parts?: [number, number];
}

/** `first` pins round one to the number of objects the child just collected. */
export function makeCountRounds(
  age: AgeGroup, level: number, rounds: number, first?: number, rand: () => number = Math.random,
): CountRound[] {
  const max = COUNT_LIMIT[age][Math.min(MAX_LEVEL, Math.max(1, level)) - 1]!;
  const out: CountRound[] = [];
  for (let i = 0; i < rounds; i++) {
    const previous = out[i - 1]?.target;
    const adding = age === '5-6' && level >= 2 && !(i === 0 && first);
    let target = i === 0 && first ? first : adding ? 2 + Math.floor(rand() * 9) : 1 + Math.floor(rand() * max);
    if (target === previous) target = adding ? 2 + ((target - 1) % 9) : (target % max) + 1;
    // Three neighbouring numbers containing the target, so wrong options stay plausible.
    const top = Math.max(max, target);
    const low = Math.min(Math.max(1, target - Math.floor(rand() * 3)), top - 2);
    const left = 1 + Math.floor(rand() * (target - 1));
    out.push({ target, options: [low, low + 1, low + 2], ...(adding ? { parts: [left, target - left] as [number, number] } : {}) });
  }
  return out;
}
