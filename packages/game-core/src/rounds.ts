import { isOlder, type AgeGroup, type OlderAge, type YoungAge } from './types.ts';

/** Question makers for the mini-games. They take `rand` so tests can fix the outcome. */
type Rand = () => number;
type PerLevel<T, Age extends AgeGroup = AgeGroup> = Record<Age, [T, T, T]>;
const pick = <T, Age extends AgeGroup>(table: PerLevel<T, Age>, age: Age, level: number): T => table[age][Math.min(3, Math.max(1, level)) - 1]!;

export function shuffle<T>(list: readonly T[], rand: Rand = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}

export interface LetterRound {
  /** The right answer: a letter, or from age 10 a whole word. */
  letter: string;
  options: string[];
  word?: { id: string; name: string };
  /** What is written on the board from age 7: a word with a gap, or mixed letters. */
  shown?: string;
}

/** True when `word` can be made from `letters`. */
export function canSpell(word: string, letters: string): boolean {
  const left = [...letters.toLowerCase()];
  return [...word.toLowerCase()].every((c) => { const i = left.indexOf(c); return i >= 0 && !!left.splice(i, 1); });
}

/** Age 7: the missing letter inside a word. Age 10: which word do the mixed letters make? Age 13: the same with letters too many. */
function makeSpellingRounds(age: OlderAge, level: number, rounds: number, words: { id: string; name: string }[], rand: Rand): LetterRound[] {
  const l = Math.min(3, Math.max(1, level));
  const int = (n: number) => Math.floor(rand() * n);
  const plain = words.filter((w) => /^[a-z]+$/i.test(w.name) && w.name.length >= (age === '7-9' ? 4 : 3 + l) && (age !== '7-9' || w.name.length <= 4 + l));
  return shuffle(plain, rand).slice(0, rounds).map((word) => {
    const name = word.name.toLowerCase();
    if (age === '7-9') {
      const at = 1 + int(name.length - 1);
      const letter = name[at]!.toUpperCase();
      // Vowels are confused with vowels and consonants with consonants.
      const alike = [...('AIUEO'.includes(letter) ? 'AIUEO' : 'BCDGHJKLMNPRSTY')].filter((c) => c !== letter);
      return { word, letter, options: shuffle([letter, ...shuffle(alike, rand).slice(0, 2)], rand), shown: `${name.slice(0, at)}_${name.slice(at + 1)}` };
    }
    const extra = age === '13-15' ? Array.from({ length: l === 3 ? 2 : 1 }, () => 'aiueonrstlkm'[int(12)]!).join('') : '';
    const letters = name + extra;
    const wrong = shuffle(plain.filter((w) => !canSpell(w.name, letters)), rand).sort((a, b) => Math.abs(a.name.length - name.length) - Math.abs(b.name.length - name.length));
    let mixed = shuffle([...letters], rand);
    if (mixed.join('') === letters) mixed = mixed.reverse();
    return { word, letter: word.name, options: shuffle([word.name, ...wrong.slice(0, 2).map((w) => w.name)], rand), shown: mixed.join(' ').toUpperCase() };
  });
}

/** Ages 3-4 find the letter they see; older children find the first letter of a picture. */
export function makeLetterRounds(age: AgeGroup, level: number, rounds: number, words: { id: string; name: string }[], rand: Rand = Math.random): LetterRound[] {
  const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  if (isOlder(age)) return makeSpellingRounds(age, level, rounds, words, rand);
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

const SHAPES: Record<YoungAge, string[]> = {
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

/** Rows for ages 7 and up, and how many places at the end stay empty. From 13 the groups grow or mirror instead of repeating. */
const ROWS: PerLevel<[string, number], OlderAge> = {
  '7-9': [['abcabc', 1], ['aabbaabb', 2], ['abacabac', 2]],
  '10-12': [['abcdabcd', 2], ['abbcabbc', 3], ['aabcaabc', 3]],
  '13-15': [['abaabaaab', 2], ['abcddcba', 3], ['abacabadabac', 3]],
};
function makeRowRounds(age: OlderAge, level: number, rand: Rand): ShapeRound[] {
  const top = Math.min(3, Math.max(1, level)) - 1;
  return [top - 2, top - 1, top].map((i) => {
    const [row, empty] = ROWS[age][Math.max(0, i)]!;
    const shapes = shuffle(SHAPES['5-6'], rand).slice(0, 4);
    const all = [...row].map((c) => shapes['abcd'.indexOf(c)]!);
    const holes = all.slice(-empty);
    const spare = shapes.filter((s) => !holes.includes(s)).slice(0, 2);
    return { holes, pieces: shuffle([...holes, ...spare], rand), pattern: all.slice(0, -empty) };
  });
}

/** Two matching rounds; from age 4 the last round is a pattern to continue. */
export function makeShapeRounds(age: AgeGroup, level: number, rand: Rand = Math.random): ShapeRound[] {
  if (isOlder(age)) return makeRowRounds(age, level, rand);
  const n = pick({ '3-4': [2, 3, 4], '4-5': [3, 4, 5], '5-6': [4, 5, 6] }, age, level);
  const match = (): ShapeRound => { const holes = shuffle(SHAPES[age], rand).slice(0, n); return { holes, pieces: shuffle(holes, rand), pattern: [] }; };
  if (age === '3-4') return [match(), match(), match()];
  const [a, b, c] = shuffle(SHAPES[age], rand) as [string, string, string];
  const row = pick({ '3-4': [[a], [a], [a]], '4-5': [[a, b, a], [a, b, a, b, a], [a, a, b, a, a]], '5-6': [[a, b, a, b, a], [a, a, b, a, a], [a, b, c, a, b]] } as PerLevel<string[], YoungAge>, age, level);
  const hole = age === '5-6' && level >= 3 ? c : b;
  return [match(), match(), { holes: [hole], pieces: shuffle([a, b, c], rand), pattern: row }];
}

export const memoryPairs = (age: AgeGroup, level: number) => pick({ '3-4': [2, 3, 4], '4-5': [3, 4, 6], '5-6': [4, 6, 6], '7-9': [6, 8, 8], '10-12': [8, 10, 10], '13-15': [10, 12, 12] }, age, level);
/** Columns and rows of the puzzle. */
export const puzzleGrid = (age: AgeGroup, level: number): [number, number] =>
  pick({ '3-4': [[2, 1], [2, 2], [2, 2]], '4-5': [[2, 2], [3, 2], [3, 3]], '5-6': [[3, 2], [3, 3], [4, 3]], '7-9': [[4, 3], [4, 4], [5, 4]], '10-12': [[4, 4], [5, 4], [5, 5]], '13-15': [[5, 5], [6, 5], [6, 6]] } as PerLevel<[number, number]>, age, level);
export const habitatChoices = (age: AgeGroup) => (age === '3-4' ? 2 : age === '4-5' ? 3 : 4);
/** Notes to remember and play back; younger children follow the light instead. */
export const echoNotes = (age: OlderAge, level: number) => pick({ '7-9': [3, 4, 5], '10-12': [4, 5, 6], '13-15': [5, 6, 7] }, age, level);
/** How far from the right amount of water is still fine, as a share of it. */
export const waterMargin = (age: OlderAge) => ({ '7-9': 0.25, '10-12': 0.18, '13-15': 0.12 })[age];
