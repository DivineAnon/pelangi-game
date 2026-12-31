import { AGES, applyEvent, BODY_RADIUS, isOlder, makeQuestions, newProfile, type GameEvent, type Lang, type QuizKind } from '@pelangi/game-core';
import { describe, expect, it } from 'vitest';
import { allQuests, animalById, animalClues, animals, avatars, badges, cardSets, catalog, earnedBadges, games, habitatClues, isUnlocked, puzzlePictures, quizContent, things, worldObstacles, worlds } from './index.ts';

const known = (art: string) => (art.startsWith('animal:') ? animalById.has(art.slice(7)) : art in things);

describe.each(worlds)('world $id', (world) => {
  const blocked = (p: { x: number; z: number }) => worldObstacles(world).some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + BODY_RADIUS);

  it('starts the child on free ground', () => expect(blocked(world.spawn)).toBe(false));
  it.each(world.quests)('quest $id can be finished', (q) => {
    expect(world.npcs.map((n) => n.id)).toContain(q.npcId);
    expect(things).toHaveProperty(q.item);
    expect(things).toHaveProperty(q.reward.sticker);
    if (q.reward.animal) expect(animalById.has(q.reward.animal)).toBe(true);
    expect(catalog.games.has(q.miniGame.code)).toBe(true);
    for (const spot of q.spots) {
      expect(blocked(spot), JSON.stringify(spot)).toBe(false);
      expect(Math.hypot(spot.x, spot.z)).toBeLessThan(world.radius);
    }
  });
});

it('reaches the MVP content targets', () => {
  expect(worlds).toHaveLength(6);
  expect(games).toHaveLength(13);
  expect(avatars.length).toBeGreaterThanOrEqual(5);
  expect(worlds.flatMap((w) => w.npcs).length).toBeGreaterThanOrEqual(12);
  expect(allQuests.length).toBeGreaterThanOrEqual(30);
  expect(new Set(allQuests.map((q) => q.miniGame.code)).size).toBe(10); // the other three are only in the list of games
});

it('has no duplicate ids, stickers or animals', () => {
  for (const list of [allQuests.map((q) => q.id), allQuests.map((q) => q.reward.sticker), allQuests.flatMap((q) => q.reward.animal ?? []), badges.map((b) => b.id), worlds.flatMap((w) => w.npcs.map((n) => n.id))])
    expect(list.filter((x, i) => list.indexOf(x) !== i)).toEqual([]);
});

it('only uses art that exists', () => {
  for (const id of [...Object.values(cardSets).flat(), ...Object.values(puzzlePictures).flatMap((p) => p.parts.map((x) => x[0])), ...games.map((g) => g.icon), ...badges.map((b) => b.icon)])
    expect(known(id), id).toBe(true);
});

it('opens every world and earns every badge by playing all quests', () => {
  let p = newProfile('4-5', 'kiko', 'id');
  let n = 0;
  const go = (e: Record<string, unknown>) => { p = applyEvent(p, { id: `e${n++}`, at: n, ...e } as GameEvent, catalog); };
  worlds.forEach((w, i) => {
    expect(isUnlocked(p, i)).toBe(true);
    if (worlds[i + 1]) expect(isUnlocked(p, i + 1)).toBe(false);
    for (const q of w.quests) {
      go({ type: 'quest-started', quest: q.id });
      q.spots.forEach((_, spot) => go({ type: 'item-found', quest: q.id, spot }));
      go({ type: 'game-finished', quest: q.id, session: { game: q.miniGame.code, startedAt: 0, seconds: 1, score: 1, rounds: 1 } });
    }
  });
  go({ type: 'accessory-bought', accessory: 'crown-hat' });
  expect(earnedBadges(p)).toHaveLength(badges.length);
});

const kinds: QuizKind[] = ['logic', 'language', 'math'];
const plays = kinds.flatMap((kind) => AGES.flatMap((age) => [1, 2, 3].flatMap((level) => (['id', 'en'] as Lang[]).map((lang) => ({ kind, age, level, lang })))));
const drawn = (face: string) => face.startsWith('=') || /^(ear|(\d+\*)?shape:.+|habitat:(farm|forest|sea|ice))$/.test(face) || known(face.replace(/^\d+\*/, ''));

/** Works every written sum out again, independent of the question maker. */
function checkOlder(show: string[], right: string, options: string[]) {
  expect(options.length).toBeGreaterThanOrEqual(3);
  expect(new Set(options).size).toBe(options.length);
  const plain = (s: string) => s.replace(/^=/, '').replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/').replaceAll('²', '**2').replace(/(\d+)%/, '$1/100');
  const answer = Number(plain(right));
  const equation = plain(show[0] ?? '').match(/^(-?\d+)x \+ (\d+) = (-?\d+)$/);
  if (equation) expect(Number(equation[1]) * answer + Number(equation[2])).toBe(Number(equation[3]));
  else if (show.length === 1 && /^[\d\s+*/().-]+$/.test(plain(show[0]!))) expect(Number(eval(plain(show[0]!)))).toBeCloseTo(answer);
}

it('written questions never offer the same word twice', () => {
  const lists = Object.values(quizContent.older.words).flatMap((w) => Object.values(w).flat());
  for (const q of lists) expect(new Set([q.show, q.right, ...q.wrong].map((x) => x.toLowerCase())).size, q.right).toBe(5);
  for (const q of Object.values(quizContent.older.analogies).flat()) expect(new Set([q.answer, ...q.wrong].map((x) => x.id)).size, q.answer.id).toBe(4);
});
it('every animal and place has clues for older children', () => {
  for (const a of animals) for (const age of AGES.filter(isOlder)) {
    const clue = animalClues[a.id]![age];
    expect(clue.id.toLowerCase()).not.toContain(a.name.id.toLowerCase());
    expect(clue.en.toLowerCase()).not.toContain(a.name.en.toLowerCase());
    expect(habitatClues[a.habitat][age].length).toBeGreaterThan(1);
  }
});

it.each(plays)('$kind questions for $age level $level in $lang have one right answer', ({ kind, age, level, lang }) => {
  for (let i = 0; i < 100; i++) {
    const list = makeQuestions(kind, age, level, lang, quizContent);
    expect(list).toHaveLength(5);
    expect(new Set(list.map((q) => JSON.stringify([q.show, q.options[q.answer]]))).size).toBe(5); // no question twice
    for (const { ask, show, options, answer } of list) {
      const right = options[answer]!;
      for (const face of [...show, ...options]) expect(drawn(face), face).toBe(true);
      expect(options.filter((o) => o === right), JSON.stringify(options)).toHaveLength(1);
      expect(ask.id + ask.en).not.toContain('undefined');
      const n = (face: string) => Number(face.replace('=', '').split('*')[0]);
      if (isOlder(age)) { checkOlder(show, right, options); continue; }
      if (/^\d+\*/.test(right) && !show.length) {
        const counts = options.map(n);
        expect(n(right)).toBe(ask.id.includes('banyak') ? Math.max(...counts) : Math.min(...counts));
        expect(Math.max(...counts)).toBeLessThanOrEqual(age === '3-4' ? 5 : 10);
      }
      if (show[3] === '==') {
        expect(show[1] === '=+' ? n(show[0]!) + n(show[2]!) : n(show[0]!) - n(show[2]!)).toBe(n(right));
        expect(Math.max(n(show[0]!), n(right))).toBeLessThanOrEqual(20);
      }
      if (ask.id === 'Angka berapa yang hilang?') show.map((f) => (f === '=?' ? n(right) : n(f))).forEach((x, j, row) => expect(x).toBe(row[0]! + j));
      if (ask.id === 'Apa berikutnya?') { const row = [...show.slice(0, -1), right]; expect([2, 3].some((step) => row.every((s, j) => j < step || s === row[j - step]))).toBe(true); }
    }
  }
});
