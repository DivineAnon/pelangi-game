import type { AgeGroup } from './types.ts';

/** Question makers for the mini-games. They take `rand` so tests can fix the outcome. */
type Rand = () => number;
type PerLevel<T> = Record<AgeGroup, [T, T, T]>;
const pick = <T>(table: PerLevel<T>, age: AgeGroup, level: number): T => table[age][Math.min(3, Math.max(1, level)) - 1]!;

export function shuffle<T>(list: readonly T[], rand: Rand = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}

export interface LetterRound { letter: string; options: string[]; word?: { id: string; name: string } }

/** Ages 3-4 find the letter they see; older children find the first letter of a picture. */
export function makeLetterRounds(age: AgeGroup, level: number, rounds: number, words: { id: string; name: string }[], rand: Rand = Math.random): LetterRound[] {
  const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const others = (letter: string, from: string[]) => shuffle(from.filter((l) => l !== letter), rand).slice(0, 2);
  if (age === '3-4') {
    const pool = alphabet.slice(0, [8, 16, 26][Math.min(3, level) - 1]);
    return shuffle(pool, rand).slice(0, rounds).map((letter) => ({ letter, options: shuffle([letter, ...others(letter, pool)], rand) }));
  }
  const longest = [5, 7, 99][Math.min(3, level) - 1]!;
  const seen = new Set<string>();
  const chosen = shuffle(words.filter((w) => w.name.length <= longest), rand)
    .filter((w) => { const l = w.name[0]!; return !seen.has(l) && seen.add(l); }).slice(0, rounds);
  return chosen.map((word) => {
    const letter = word.name[0]!.toUpperCase();
    return { letter, word, options: shuffle([letter, ...others(letter, alphabet)], rand) };
  });
}

const SHAPES: Record<AgeGroup, string[]> = {
  '3-4': ['circle', 'square', 'triangle', 'star'],
  '4-5': ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle'],
  '5-6': ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle', 'oval', 'diamond'],
};
export interface ShapeRound {
  /** Outlines waiting for a shape. */
  holes: string[];
  /** Shapes to drag; a pattern round has more shapes than holes. */
  pieces: string[];
  /** Shapes already standing in the row before the empty place. */
  pattern: string[];
}

/** Two matching rounds; from age 4 the last round is a pattern to continue. */
export function makeShapeRounds(age: AgeGroup, level: number, rand: Rand = Math.random): ShapeRound[] {
  const n = pick({ '3-4': [2, 3, 4], '4-5': [3, 4, 5], '5-6': [4, 5, 6] }, age, level);
  const match = (): ShapeRound => { const holes = shuffle(SHAPES[age], rand).slice(0, n); return { holes, pieces: shuffle(holes, rand), pattern: [] }; };
  if (age === '3-4') return [match(), match(), match()];
  const [a, b, c] = shuffle(SHAPES[age], rand) as [string, string, string];
  const row = pick({ '3-4': [[a], [a], [a]], '4-5': [[a, b, a], [a, b, a, b, a], [a, a, b, a, a]], '5-6': [[a, b, a, b, a], [a, a, b, a, a], [a, b, c, a, b]] } as PerLevel<string[]>, age, level);
  const hole = age === '5-6' && level >= 3 ? c : b;
  return [match(), match(), { holes: [hole], pieces: shuffle([a, b, c], rand), pattern: row }];
}

export const memoryPairs = (age: AgeGroup, level: number) => pick({ '3-4': [2, 3, 4], '4-5': [3, 4, 6], '5-6': [4, 6, 6] }, age, level);
/** Columns and rows of the puzzle. */
export const puzzleGrid = (age: AgeGroup, level: number): [number, number] =>
  pick({ '3-4': [[2, 1], [2, 2], [2, 2]], '4-5': [[2, 2], [3, 2], [3, 3]], '5-6': [[3, 2], [3, 3], [4, 3]] } as PerLevel<[number, number]>, age, level);
export const habitatChoices = (age: AgeGroup) => ({ '3-4': 2, '4-5': 3, '5-6': 4 })[age];
