import { memoryQuestions, SKILLS, spaceQuestion, type Skill } from './brain.ts';
import { COUNT_LIMIT, MAX_LEVEL } from './difficulty.ts';
import { shuffle } from './rounds.ts';
import { olderMakers } from './questions-older.ts';
import { isOlder, type AgeGroup, type Lang, type OlderAge, type Spoken, type Text, type YoungAge } from './types.ts';

/** What a card shows: `=bo` is text, `3*apple` is a group of three, anything else is a drawing. */
export type Face = string;
export interface Question {
  ask: Spoken;
  /** Cards on the board, `=?` for the empty place. Without any, the answers fill the screen. */
  show: Face[];
  /** Cards per row; one row when left out. */
  cols?: number;
  options: Face[];
  answer: number;
  hint: Spoken;
  /** Said after the right answer. */
  tell?: Spoken;
  /** What it is about: a kind of brain teaser, or an English word or rule. */
  item?: string;
  /** A card to look at; it does not count as a question. */
  learn?: boolean;
}
/** a belongs to b like c belongs to the answer. */
export interface Analogy { a: Text; b: Text; c: Text; answer: Text; wrong: Text[] }
export interface WordQuestion { kind: 'same' | 'opposite' | 'gap' | 'spelling'; show: string; right: string; wrong: string[] }
export interface QuizContent {
  /** Drawings that belong together; no drawing fits in two groups. */
  groups: Face[][];
  groupNames: Text[];
  /** Drawings with one clear name. */
  words: Face[];
  name: (face: Face) => Text;
  pairs: [Face, Face][];
  /** a belongs to b like c belongs to the answer; `others` are the wrong answers. */
  relations: { show: [Face, Face, Face]; answer: Face; others: [Face, Face]; ask: Text }[];
  syllables: Record<Lang, Record<Face, [string, string]>>;
  opposites: Record<Lang, [string, string][]>;
  /** Written questions for ages 7 to 15, each list from easy to hard. */
  older: { analogies: Record<OlderAge, Analogy[]>; words: Record<OlderAge, Record<Lang, WordQuestion[]>> };
}
export type QuizKind = 'logic' | 'language' | 'math';

const QUESTIONS = 5;
const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const [LIGHT, DARK] = ['#FFB84D', '#6A45A8']; // also differ in brightness, for children who cannot tell the colors apart
const t = (id: string, en: string): Text => ({ id, en });

/** Five questions for one play; brain teasers ask one of each kind. They take `rand` so tests can fix the outcome. */
export function makeQuestions(kind: QuizKind, age: AgeGroup, level: number, lang: Lang, c: QuizContent, rand: () => number = Math.random): Question[] {
  const l = Math.min(MAX_LEVEL, Math.max(1, level));
  const int = (from: number, to: number) => from + Math.floor(rand() * (to - from + 1));
  const some = <T>(list: readonly T[], n: number) => shuffle(list, rand).slice(0, n);
  const one = <T>(list: readonly T[]) => list[int(0, list.length - 1)]!;
  const but = (list: readonly Face[], ...not: Face[]) => list.filter((x) => !not.includes(x));
  const low = (face: Face) => { const n = c.name(face); return t(n.id.toLowerCase(), n.en.toLowerCase()); };
  const make = (right: Face, wrong: Face[], rest: Omit<Question, 'options' | 'answer'>): Question => {
    const cards = shuffle([right, ...wrong].map((face, i) => ({ face, i })), rand);
    return { ...rest, options: cards.map((x) => x.face), answer: cards.findIndex((x) => x.i === 0) };
  };
  const young: YoungAge = isOlder(age) ? '5-6' : age;
  const extra = l === MAX_LEVEL ? 3 : 2; // wrong answers

  const odd = () => {
    const [group, other] = some(c.groups, 2) as [Face[], Face[]];
    const alike = l === 1 ? Array<Face>(2).fill(one(group)) : some(group, extra);
    const face = one(other);
    return make(face, alike, { show: [], ask: t('Mana yang berbeda?', 'Which one is different?'), hint: t('Yang lain mirip. Mana yang tidak?', 'The others are alike. Which one is not?'), tell: t(`Betul! Yang berbeda ${low(face).id}.`, `Yes! The ${low(face).en} is different.`) });
  };
  const pattern = () => {
    const [a, b, d] = some(SHAPES, 3).map((s, i) => `shape:${s}:${[LIGHT, DARK, '#5CC9B0'][i]}`) as [Face, Face, Face];
    const step = age === '3-4' ? 1 : l;
    const row = [[a, b, a, b, a], [a, a, b, a, a], [a, b, d, a, b]][step - 1]!;
    const next = step === 3 ? d : b;
    return make(next, but([a, b, d], next), { show: [...row, '=?'], ask: t('Apa berikutnya?', 'What comes next?'), hint: t('Sebutkan urutannya dari kiri, pelan-pelan.', 'Say the row out loud from the left, slowly.') });
  };
  const pair = () => {
    const [face, mate] = one(c.pairs);
    return make(mate, some(but(c.pairs.map((p) => p[1]), mate), extra), { show: [face], ask: t(`Mana pasangan ${low(face).id}?`, `What goes with the ${low(face).en}?`), hint: t('Mana yang sering terlihat bersama?', 'Which one do you often see with it?'), tell: t(`${c.name(face).id} dan ${low(mate).id}!`, `${c.name(face).en} and ${low(mate).en}!`) });
  };
  const matrix = () => {
    const [a, b, d] = some(SHAPES, 3) as [string, string, string];
    const byColor = l === 1;
    const cell = (shape: string, second: boolean) => (byColor ? `shape:${shape}:${second ? DARK : LIGHT}` : `${second ? l : 1}*shape:${shape}:${LIGHT}`);
    return make(cell(b, true), [cell(a, true), cell(b, false), cell(d, true)].slice(0, extra), { show: [cell(a, false), cell(a, true), cell(b, false), '=?'], cols: 2, ask: t('Apa yang cocok di kotak kosong?', 'What fits in the empty box?'), hint: t('Lihat baris atas. Apa yang berubah?', 'Look at the top row. What changes?') });
  };
  const relation = () => {
    const r = one(c.relations);
    return make(r.answer, r.others, { show: [...r.show, '=?'], cols: 2, ask: r.ask, hint: t('Lihat dua gambar di atas. Apa hubungannya?', 'Look at the two pictures on top. How do they belong together?') });
  };

  const riddle = () => {
    const [right, ...not] = some(c.groups.map((group, i) => ({ face: one(group), name: c.groupNames[i]! })), extra + 1) as [{ face: Face; name: Text }, ...{ face: Face; name: Text }[]];
    const said = (lang: Lang, no: string, and: string) => not.map((x) => `${no} ${x.name[lang]}`).join(and);
    return make(right.face, not.map((x) => x.face), { show: [], ask: t(`Aku ${said('id', 'bukan', ', ')}. Siapa aku?`, `I am ${said('en', 'not', ', ')}. What am I?`), hint: t('Coret satu per satu yang bukan.', 'Cross out what it is not, one by one.'), tell: t(`Betul! ${c.name(right.face).id}!`, `Yes! ${c.name(right.face).en}!`) });
  };

  const hear = () => {
    const group = one(c.groups);
    const face = l > 1 ? one(group) : one(c.words);
    const ask = t(`Mana ${low(face).id}?`, `Where is the ${low(face).en}?`);
    return make(face, some(but(l > 1 ? group : c.words, face), extra), { show: ['ear'], ask, hint: ask, tell: t(`${c.name(face).id}!`, `${c.name(face).en}!`) });
  };
  const syllable = () => {
    const all = Object.entries(c.syllables[lang]);
    const [face, parts] = one(all);
    const gap = l > 1 ? int(0, 1) : 1;
    const wrong = some([...new Set(all.map(([, p]) => p[gap]!))].filter((s) => s !== parts[gap]), extra);
    const cards = parts.map((p, i) => (i === gap ? '=?' : `=${p}`));
    const { id, en } = c.name(face);
    return make(`=${parts[gap]}`, wrong.map((s) => `=${s}`), { show: [face, ...cards], ask: t(`Lengkapi kata ${id.toLowerCase()}!`, `Finish the word ${en.toLowerCase()}!`), hint: t(`Ucapkan pelan-pelan: ${id.toLowerCase()}.`, `Say it slowly: ${en.toLowerCase()}.`), tell: t(`${id}!`, `${en}!`) });
  };
  const read = () => {
    const face = one(c.words);
    const { id, en } = c.name(face);
    // Never says the word: reading it is the game.
    return make(face, some(but(c.words, face), extra), { show: [`=${c.name(face)[lang].toLowerCase()}`], ask: t('Baca katanya, lalu pilih gambarnya!', 'Read the word, then pick its picture!'), hint: t('Baca huruf pertamanya dulu.', 'Read the first letter first.'), tell: t(`${id}!`, `${en}!`) });
  };
  const opposite = () => {
    const all = c.opposites[lang];
    const words = one(all);
    const [word, other] = some(words, 2) as [string, string];
    const wrong = some(all.filter((p) => p !== words), 2).map((p) => `=${one(p)}`);
    const said = `${word[0]!.toUpperCase()}${word.slice(1)}, ${other}!`;
    return make(`=${other}`, wrong, { show: [`=${word}`], ask: t(`Apa lawan kata ${word}?`, `What is the opposite of ${word}?`), hint: t(`Kalau tidak ${word}, berarti apa?`, `If it is not ${word}, what is it?`), tell: t(said, said) });
  };

  const compare = () => {
    const max = age === '3-4' ? 5 : [6, 8, 10][l - 1]!;
    const few = int(1, max - (l === 3 ? 1 : 2));
    const many = int(few + (l === 3 ? 1 : 2), max);
    const less = age !== '3-4' && rand() < 0.5;
    const thing = one(['apple', 'star', 'ball', 'flower', 'fish']);
    const [right, wrong] = less ? [few, many] : [many, few];
    return make(`${right}*${thing}`, [`${wrong}*${thing}`], { show: [], ask: less ? t('Mana yang lebih sedikit?', 'Which one has fewer?') : t('Mana yang lebih banyak?', 'Which one has more?'), hint: t('Ayo hitung keduanya!', "Let's count both!"), tell: less ? t(`${few} lebih sedikit dari ${many}!`, `${few} is fewer than ${many}!`) : t(`${many} lebih banyak dari ${few}!`, `${many} is more than ${few}!`) });
  };
  const missing = () => {
    const max = COUNT_LIMIT[young][l - 1]!;
    const from = int(1, max - 3);
    const row = [from, from + 1, from + 2, from + 3];
    const gap = int(1, 3);
    const n = row[gap]!;
    const wrong = Array.from({ length: max + 2 }, (_, i) => i + 1).filter((x) => !row.includes(x)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 2);
    return make(`=${n}`, wrong.map((x) => `=${x}`), { show: row.map((x, i) => (i === gap ? '=?' : `=${x}`)), ask: t('Angka berapa yang hilang?', 'Which number is missing?'), hint: t(`Ayo hitung dari ${from}!`, `Let's count from ${from}!`), tell: t(`${row.join(', ')}!`, `${row.join(', ')}!`) });
  };
  const sum = (minus: boolean) => () => {
    const whole = int(2, COUNT_LIMIT[young][l - 1]!);
    const part = int(1, whole - 1);
    const [a, b, n] = minus ? [whole, part, whole - part] : [part, whole - part, whole];
    const wrong = some([n - 2, n - 1, n + 1, n + 2].filter((x) => x >= 0), 2);
    const [id, en] = minus ? ['kurang', 'minus'] : ['tambah', 'plus'];
    return make(`=${n}`, wrong.map((x) => `=${x}`), { show: [`=${a}`, minus ? '=−' : '=+', `=${b}`, '==', '=?'], ask: t(`${a} ${id} ${b}, jadi berapa?`, `What is ${a} ${en} ${b}?`), hint: minus ? t(`Mulai dari ${a}, lalu hitung mundur ${b} kali.`, `Start at ${a} and count back ${b} times.`) : t(`Mulai dari ${a}, lalu hitung maju ${b} kali.`, `Start at ${a} and count on ${b} times.`), tell: t(`${a} ${id} ${b} jadi ${n}!`, `${a} ${en} ${b} is ${n}!`) });
  };

  const kinds: Record<'language' | 'math', Record<YoungAge, (() => Question)[]>> = {
    language: { '3-4': [hear], '4-5': [syllable], '5-6': [read, opposite] },
    math: { '3-4': [compare], '4-5': [missing, compare], '5-6': [sum(false), sum(true)] },
  };
  const tools = { int, some, one, make };
  if (kind === 'logic') {
    const [pictures, numbers, words, logic] = isOlder(age) ? olderMakers(kind, age, l, lang, c, tools)
      : { '3-4': [pattern, compare, pair, odd], '4-5': [pattern, missing, pair, odd], '5-6': [matrix, missing, relation, riddle] }[age];
    const kindOf: Record<Skill, () => Question[]> = {
      pattern: () => [pictures!()], numbers: () => [numbers!()], words: () => [words!()], logic: () => [logic!()],
      memory: () => memoryQuestions(age, l, lang, c, tools), space: () => [spaceQuestion(age, l, SHAPES, tools)],
    };
    return shuffle(SKILLS, rand).flatMap((skill) => kindOf[skill]().map((q) => ({ ...q, item: skill })));
  }
  const makers = isOlder(age) ? shuffle(olderMakers(kind, age, l, lang, c, tools), rand) : kinds[kind][young];
  const seen = new Set<string>();
  return Array.from({ length: QUESTIONS }, (_, i) => {
    const next = makers[i % makers.length]!;
    const key = (q: Question) => [...q.show, '>', q.options[q.answer]].join();
    let q = next();
    for (let tries = 0; tries < 40 && seen.has(key(q)); tries++) q = next();
    seen.add(key(q));
    return q;
  });
}
