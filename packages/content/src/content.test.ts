import { AGES, SKILLS, applyEvent, BODY_RADIUS, isOlder, makeEnglish, makeQuestions, newProfile, stillMissed, type AgeGroup, type GameEvent, type Lang, type Question, type QuizKind } from '@pelangi/game-core';
import { describe, expect, it } from 'vitest';
import { allQuests, animalById, animalClues, animals, avatars, badges, cardSets, catalog, earnedBadges, englishContent, games, habitatClues, isUnlocked, puzzlePictures, quizContent, things, worldObstacles, worlds } from './index.ts';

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
    const themes: Record<string, object> = { 'count-objects': things, 'memory-match': cardSets, puzzle: puzzlePictures };
    const known = themes[q.miniGame.code];
    if (known) expect(known).toHaveProperty(q.miniGame.theme!);
    for (const spot of q.spots) {
      expect(blocked(spot), JSON.stringify(spot)).toBe(false);
      expect(Math.hypot(spot.x, spot.z)).toBeLessThan(world.radius);
    }
  });
});

it('reaches the MVP content targets', () => {
  expect(worlds).toHaveLength(8);
  expect(games).toHaveLength(14);
  expect(avatars.length).toBeGreaterThanOrEqual(5);
  expect(worlds.flatMap((w) => w.npcs).length).toBeGreaterThanOrEqual(12);
  expect(allQuests.length).toBeGreaterThanOrEqual(40);
  expect(new Set(allQuests.map((q) => q.miniGame.code)).size).toBe(10); // the other four are only in the list of games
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
const drawn = (face: string) => face.startsWith('=') || /^(ear|(\d+\*)?shape:.+|habitat:(farm|forest|sea|ice)|grid:[01]{9})$/.test(face) || known(face.replace(/^\d+\*/, ''));

/** The card comes right before its question and holds exactly one of the answers in the asked place. */
function checkMemory(card: Question, q: Question) {
  const right = q.options[q.answer]!;
  expect(card.learn).toBe(true);
  if (card.show.length === 1) expect(right.slice(1)).toBe([...card.show[0]!.slice(1)].reverse().join(''));
  else if (q.show.length) expect(card.show[q.show.indexOf('=?')]).toBe(right);
  if (q.options.some((o) => !card.show.includes(o)) && card.show.length > 1) expect(q.options.filter((o) => card.show.includes(o))).toEqual([right]);
}
/** Turns and flips the figure again, written differently from the question maker. */
function checkSpace(age: AgeGroup, q: Question) {
  const rows = (face: string) => face.slice(5).match(/.../g)!.map((r) => [...r]);
  const text = (r: string[][]) => `grid:${r.flat().join('')}`;
  const turn = (r: string[][]) => r[0]!.map((_, c) => r.map((row) => row[c]!).reverse());
  const flip = (r: string[][]) => r.map((row) => [...row].reverse());
  const start = rows(q.show[0]!);
  const turns = [turn(start), turn(turn(start)), turn(turn(turn(start)))].map(text);
  const good = ({ '4-5': [text(start)], '5-6': [text(start.map((r) => r.map((b) => (b === '1' ? '0' : '1'))))], '7-9': [turns[0]!], '10-12': turns, '13-15': [text(flip(turn(start)))], '3-4': [] } satisfies Record<AgeGroup, string[]>)[age] as string[];
  expect(q.options.filter((o) => good.includes(o))).toEqual([q.options[q.answer]]);
}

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
    const all = makeQuestions(kind, age, level, lang, quizContent);
    const list = all.filter((q) => !q.learn);
    if (kind === 'logic') expect(list.map((q) => q.item).sort()).toEqual([...SKILLS].sort()); else expect(list).toHaveLength(5);
    expect(new Set(list.map((q) => JSON.stringify([q.item, q.show, q.options[q.answer]]))).size).toBe(list.length); // no question twice
    for (const q of list) if (q.item === 'memory') checkMemory(all[all.indexOf(q) - 1]!, q); else if (q.item === 'space' && age !== '3-4') checkSpace(age, q);
    for (const { ask, show, options, answer } of list) {
      const right = options[answer]!;
      for (const face of [...show, ...options]) expect(drawn(face), face).toBe(true);
      expect(options.filter((o) => o === right), JSON.stringify(options)).toHaveLength(1);
      expect(ask.id + ask.en).not.toContain('undefined');
      const n = (face: string) => Number(face.replace('=', '').split('*')[0]);
      if (isOlder(age)) { if (show[0]?.startsWith('grid:') || /ingat|belakang|urutan nomor/.test(ask.id)) continue; checkOlder(show, right, options); continue; }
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

describe('English', () => {
  const words = Object.values(englishContent.words).flat();
  const topics = Object.values(englishContent.topics).flat();

  it('has clear ids, drawings and answers', () => {
    const ids = [...words, ...topics].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,50}$/); // what the server accepts
    for (const w of words) { expect(drawn(w.face), w.face).toBe(true); if (w.misspelled.length) expect(new Set([w.en, ...w.misspelled]).size, w.en).toBe(4); }
    for (const q of topics.flatMap((x) => x.questions)) {
      expect(new Set([q.right, ...q.wrong]).size, q.show).toBe(q.wrong.length + 1);
      expect(q.wrong.length, q.show).toBeGreaterThanOrEqual(2);
      for (const a of [q.right, ...q.wrong]) expect(a.length, a).toBeLessThanOrEqual(22); // fits on an answer card
    }
  });

  const cases = AGES.flatMap((age) => [1, 2, 3].flatMap((level) => (['id', 'en'] as Lang[]).map((lang) => ({ age, level, lang }))));
  it.each(cases)('teaches before it asks, for $age level $level in $lang', ({ age, level, lang }) => {
    for (let i = 0; i < 100; i++) {
      const list = makeEnglish(age, level, lang, englishContent);
      const learned = list.filter((q) => q.learn).map((q) => q.item);
      expect(new Set(learned).size).toBe(3);
      expect(list.map((q) => !!q.learn)).toEqual([true, true, true, false, false, false, false, false]);
      for (const q of list.slice(3)) {
        expect(learned).toContain(q.item);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        for (const face of [...q.show, ...q.options]) expect(drawn(face), face).toBe(true);
        if (age === '3-4') for (const face of q.options) if (face.includes('*')) expect(Number(face.split('*')[0])).toBeLessThanOrEqual(5);
        if (isOlder(age)) expect(q.ask.english).toBeUndefined(); // would give the answer away
      }
    }
  });

  it('brings missed items back at any level, but never fills a play with them', () => {
    for (let i = 0; i < 500; i++) {
      const items = makeEnglish('3-4', 1, 'id', englishContent, ['octopus', 'umbrella', 'five', 'gone-word']).slice(0, 3).map((q) => q.item);
      expect(items.filter((x) => ['octopus', 'umbrella', 'five'].includes(x))).toHaveLength(2);
    }
    expect(stillMissed(['octopus', 'ten', 'cat'], ['octopus', 'ten', 'dog'], ['ten', 'ten', 'dog'])).toEqual(['ten', 'dog', 'cat']);
  });
});
