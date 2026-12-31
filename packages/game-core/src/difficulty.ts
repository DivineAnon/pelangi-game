import { shuffle } from './rounds.ts';
import { isOlder, type AgeGroup, type OlderAge, type YoungAge } from './types.ts';

export const MAX_LEVEL = 3;

/** Highest number per level. Each age group ends at the range set in the PRD (5, 10, 20). */
export const COUNT_LIMIT: Record<YoungAge, [number, number, number]> = {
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
  /** Ages 7-12: equal groups to multiply, and maybe a smaller one to add. */
  groups?: number[];
  /** Ages 13-15: share the objects over this many boxes, with this many left. */
  split?: { boxes: number; rest: number };
}

function makeGroupRounds(age: OlderAge, level: number, rounds: number, first: number | undefined, rand: () => number): CountRound[] {
  const int = (from: number, to: number) => from + Math.floor(rand() * (to - from + 1));
  const l = Math.min(MAX_LEVEL, Math.max(1, level));
  const near = (target: number, wrong: number[]) => shuffle([target, ...shuffle([...new Set(wrong)].filter((n) => n > 0 && n !== target), rand).slice(0, 2)], rand);
  const make = (start?: number): CountRound => {
    if (age === '13-15') {
      const boxes = start ? Math.min(6, Math.max(2, start)) : int(3, 6);
      const target = int(3, 3 + l);
      const rest = int(1, boxes - 1);
      return { target, options: near(target, [target - 1, target + 1, target + 2]), split: { boxes, rest } };
    }
    const each = start ? Math.min(7, start) : int(age === '7-9' ? 2 : 3, (age === '7-9' ? 3 : 4) + l);
    const count = age === '7-9' ? int(2, 2 + l) : int(3, 5);
    const extra = age === '7-9' ? 0 : int(1, 4);
    const target = each * count + extra;
    return { target, options: near(target, [target - each, target + each, target - 1, target + 1]), groups: [...Array<number>(count).fill(each), ...(extra ? [extra] : [])] };
  };
  const out: CountRound[] = [];
  for (let i = 0; i < rounds; i++) {
    let next = make(i ? undefined : first);
    for (let tries = 0; tries < 40 && next.target === out[i - 1]?.target; tries++) next = make();
    out.push(next);
  }
  return out;
}

/** `first` pins round one to the number of objects the child just collected. */
export function makeCountRounds(
  age: AgeGroup, level: number, rounds: number, first?: number, rand: () => number = Math.random,
): CountRound[] {
  if (isOlder(age)) return makeGroupRounds(age, level, rounds, first, rand);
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
