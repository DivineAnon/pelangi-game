import { describe, expect, it } from 'vitest';
import { makeCountRounds, makeLetterRounds, makeShapeRounds, memoryPairs, puzzleGrid, shuffle, type AgeGroup } from './index.ts';

const ages: AgeGroup[] = ['3-4', '4-5', '5-6'];
const words = ['Apel', 'Bola', 'Bunga', 'Kue', 'Ikan', 'Topi', 'Roket', 'Layang-layang', 'Matahari', 'Drum'].map((name) => ({ id: name, name }));

describe.each(ages.flatMap((age) => [1, 2, 3].map((level) => ({ age, level }))))('rounds for $age level $level', ({ age, level }) => {
  it('always has an answer the child can find', () => {
    for (let i = 0; i < 200; i++) {
      const letters = makeLetterRounds(age, level, 4, words);
      expect(letters.length).toBeGreaterThanOrEqual(3);
      for (const r of letters) {
        expect(new Set(r.options).size).toBe(3);
        expect(r.options).toContain(r.letter);
        if (r.word) expect(r.word.name[0]).toBe(r.letter);
      }
      for (const r of makeShapeRounds(age, level)) {
        for (const hole of r.holes) expect(r.pieces.filter((p) => p === hole)).toHaveLength(1);
      }
      for (const r of makeCountRounds(age, level, 3)) {
        expect(r.options).toContain(r.target);
        if (r.parts) { expect(r.parts[0] + r.parts[1]).toBe(r.target); expect(Math.min(...r.parts)).toBeGreaterThan(0); }
      }
    }
  });
});

it('patterns really repeat', () => {
  for (const age of ['4-5', '5-6'] as const) for (const level of [1, 2, 3]) {
    const { pattern, holes } = makeShapeRounds(age, level)[2]!;
    const row = [...pattern, ...holes];
    expect([2, 3].some((step) => row.every((s, i) => i < step || s === row[i - step])), row.join()).toBe(true);
  }
});
it('gets harder, never easier', () => {
  for (const age of ages) for (const level of [1, 2]) {
    const size = (l: number) => puzzleGrid(age, l)[0] * puzzleGrid(age, l)[1];
    expect(size(level + 1)).toBeGreaterThanOrEqual(size(level));
    expect(memoryPairs(age, level + 1)).toBeGreaterThanOrEqual(memoryPairs(age, level));
  }
});
it('shuffle keeps everything', () => expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]));
