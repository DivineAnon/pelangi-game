import type { Look } from '@pelangi/content';
import type { AgeGroup, Lang, Spoken } from '@pelangi/game-core';

export interface MiniGameContext {
  age: AgeGroup;
  level: number;
  lang: Lang;
  /** Which content to use; see `themes` in packages/content/src/games.ts. */
  theme: string;
  /** The friend who plays along. */
  host: Look;
  /** Number of objects the child just collected in the quest, if any. */
  first?: number;
  /** What the child missed in earlier plays of this game. */
  review: string[];
  /** Shows the sentence on screen and reads it aloud. */
  say: (text: Spoken) => void;
  onDone: (result: { score: number; rounds: number; missed?: string[] }) => void;
}

/** Draws into `parent` and returns a function that removes the game again. */
export type MiniGame = (parent: HTMLElement, ctx: MiniGameContext) => Promise<() => void>;

/** One entry per game in packages/content/src/games.ts; Phaser is only downloaded when the first one opens. */
export const miniGames: Record<string, () => Promise<MiniGame>> = {
  'count-objects': () => import('./CountObjects').then((m) => m.countObjects),
  'shape-matcher': () => import('./ShapeMatcher').then((m) => m.shapeMatcher),
  alphabet: () => import('./Alphabet').then((m) => m.alphabet),
  'animal-sounds': () => import('./AnimalSounds').then((m) => m.animalSounds),
  'memory-match': () => import('./MemoryMatch').then((m) => m.memoryMatch),
  coloring: () => import('./Coloring').then((m) => m.coloring),
  puzzle: () => import('./Puzzle').then((m) => m.puzzle),
  music: () => import('./Music').then((m) => m.music),
  'where-live': () => import('./WhereLive').then((m) => m.whereLive),
  garden: () => import('./Garden').then((m) => m.garden),
  'brain-teasers': () => import('./Quiz').then((m) => m.brainTeasers),
  language: () => import('./Quiz').then((m) => m.language),
  math: () => import('./Quiz').then((m) => m.math),
  english: () => import('./Quiz').then((m) => m.english),
};
