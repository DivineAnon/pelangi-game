import { describe, expect, it } from 'vitest';
import { AGES, canSpell, isOlder, makeCountRounds, makeLetterRounds, makeShapeRounds, memoryPairs, puzzleGrid, shuffle, type AgeGroup } from './index.ts';

const ages = AGES;
const words = ['Apel', 'Bola', 'Bunga', 'Kue', 'Ikan', 'Topi', 'Roket', 'Layang-layang', 'Matahari', 'Drum', 'Terompet', 'Mahkota', 'Payung', 'Kristal'].map((name) => ({ id: name, name }));

describe.each(ages.flatMap((age) => [1, 2, 3].map((level) => ({ age, level }))))('rounds for $age level $level', ({ age, level }) => {
  it('always has an answer the child can find', () => {
    for (let i = 0; i < 200; i++) {
      const letters = makeLetterRounds(age, level, 4, words);
      expect(letters.length).toBeGreaterThanOrEqual(3);
      for (const r of letters) {
        expect(new Set(r.options).size).toBe(3);
        expect(r.options).toContain(r.letter);
        if (age === '7-9') expect(r.shown!.replace('_', r.letter.toLowerCase())).toBe(r.word!.name.toLowerCase());
        else if (isOlder(age)) expect(r.options.filter((o) => canSpell(o, r.shown!.replaceAll(' ', '')))).toEqual([r.letter]);
        else if (r.word) expect(r.word.name[0]).toBe(r.letter);
      }
      for (const r of makeShapeRounds(age, level)) {
        for (const hole of r.holes) expect(r.pieces.filter((p) => p === hole)).toHaveLength(r.holes.filter((h) => h === hole).length);
      }
      for (const r of makeCountRounds(age, level, 3)) {
        expect(r.options).toContain(r.target);
        expect(new Set(r.options).size).toBe(3);
        expect(Math.min(...r.options)).toBeGreaterThan(0);
        if (r.groups) expect(r.groups.reduce((a, b) => a + b)).toBe(r.target);
        if (r.split) expect(r.split.rest).toBeLessThan(r.split.boxes);
        const total = r.split ? r.target * r.split.boxes + r.split.rest : r.target;
        expect(total).toBeLessThanOrEqual(41); // still fits on a phone
        if (r.parts) { expect(r.parts[0] + r.parts[1]).toBe(r.target); expect(Math.min(...r.parts)).toBeGreaterThan(0); }
      }
    }
  });
});

it('patterns really repeat', () => {
  for (const age of ['4-5', '5-6', '7-9', '10-12'] as const) for (const level of [1, 2, 3]) {
    const { pattern, holes } = makeShapeRounds(age, level)[2]!;
    const row = [...pattern, ...holes];
    expect([2, 3, 4].some((step) => row.every((s, i) => i < step || s === row[i - step])), row.join()).toBe(true);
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
