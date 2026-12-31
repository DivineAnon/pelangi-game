import type { Face, Question, QuizContent } from './questions.ts';
import type { Tools } from './questions-older.ts';
import type { AgeGroup, GameSession, Lang, Text } from './types.ts';

/** What one play of Asah Otak asks about: one question each. */
export const SKILLS = ['pattern', 'numbers', 'words', 'logic', 'memory', 'space'] as const;
export type Skill = (typeof SKILLS)[number];

const t = (id: string, en: string): Text => ({ id, en });

/** Figures are nine boxes, row by row; 1 is filled. */
const from = (pick: (row: number, col: number) => number) => (bits: string) => Array.from({ length: 9 }, (_, i) => bits[pick(Math.floor(i / 3), i % 3)]).join('');
const turnRight = from((r, c) => (2 - c) * 3 + r);
const mirror = from((r, c) => r * 3 + 2 - c);
/** Turned 0 to 3 times to the right, then the same four in the mirror. */
export function views(bits: string): string[] {
  const turned = [bits];
  while (turned.length < 4) turned.push(turnRight(turned.at(-1)!));
  return [...turned, ...turned.map(mirror)];
}
function inOnePiece(bits: string) {
  const seen = new Set<number>();
  const visit = (r: number, c: number) => {
    const i = r * 3 + c;
    if (r < 0 || c < 0 || r > 2 || c > 2 || bits[i] !== '1' || seen.has(i)) return;
    seen.add(i);
    visit(r - 1, c); visit(r + 1, c); visit(r, c - 1); visit(r, c + 1);
  };
  const first = bits.indexOf('1');
  visit(Math.floor(first / 3), first % 3);
  return seen.size === bits.replaceAll('0', '').length;
}
/** Figures that look different from every side, so only one answer can be right. */
const FIGURES = Array.from({ length: 512 }, (_, i) => i.toString(2).padStart(9, '0'))
  .filter((b) => [4, 5].includes(b.replaceAll('0', '').length) && inOnePiece(b) && new Set(views(b)).size === 8);

export function spaceQuestion(age: AgeGroup, l: number, shapes: string[], { some, one, make, int }: Tools): Question {
  if (age === '3-4') {
    const [right, ...wrong] = some(shapes, 3) as [string, string, string];
    return make(`shape:${right}:#6A45A8`, wrong.map((s) => `shape:${s}:#6A45A8`), { show: [`shape:${right}:#FFB84D`], ask: t('Cari bentuk yang sama!', 'Find the same shape!'), hint: t('Warnanya boleh beda. Lihat bentuknya.', 'The color may differ. Look at the shape.') });
  }
  const size = l === 1 ? 4 : l === 3 ? 5 : int(4, 5);
  const v = views(one(FIGURES.filter((b) => b.replaceAll('0', '').length === size)));
  const face = (bits: string): Face => `grid:${bits}`;
  const ask = (right: number, wrong: number[], n: number, rest: Omit<Question, 'options' | 'answer'>) => make(face(v[right]!), some(wrong, n).map((i) => face(v[i]!)), rest);
  const others = [1, 2, 3, 4, 5, 6, 7];
  switch (age) {
    case '4-5': return ask(0, others, 2, { show: [face(v[0]!)], ask: t('Cari gambar yang sama persis!', 'Find exactly the same picture!'), hint: t('Lihat kotak mana yang berwarna.', 'Look at which boxes are colored.') });
    case '5-6': return ask(0, others, l === 3 ? 3 : 2, { show: [face(v[0]!.replace(/./g, (b) => (b === '1' ? '0' : '1')))], ask: t('Potongan mana yang mengisi lubangnya?', 'Which piece fills the hole?'), hint: t('Cari kotak yang masih kosong.', 'Look for the empty boxes.') });
    case '7-9': return ask(1, others.filter((i) => i !== 1), 3, { show: [face(v[0]!), '=→', '=?'], ask: t('Diputar seperempat ke kanan, jadi yang mana?', 'Turn it a quarter to the right. Which one is it?'), hint: t('Bayangkan memutar kertasnya searah jarum jam.', 'Imagine turning the paper clockwise.') });
    case '10-12': return ask(int(1, 3), [4, 5, 6, 7], 3, { show: [face(v[0]!)], ask: t('Mana gambar yang sama, hanya diputar?', 'Which one is the same picture, only turned?'), hint: t('Yang lain terbalik seperti di cermin.', 'The others are flipped, like in a mirror.') });
    default: return ask(5, others.filter((i) => i !== 5), 3, { show: [face(v[0]!), '=→', '=?'], ask: t('Putar seperempat ke kanan, lalu cerminkan kiri dan kanan. Jadi yang mana?', 'Turn it a quarter to the right, then flip left and right. Which one is it?'), hint: t('Kerjakan satu per satu: putar dulu, baru cerminkan.', 'One step at a time: turn first, then flip.') });
  }
}

/** A card to remember without any hurry, then the question about it. */
export function memoryQuestions(age: AgeGroup, l: number, lang: Lang, c: QuizContent, { some, one, make, int }: Tools): Question[] {
  const look = (show: Face[], what: Text): Question => ({ learn: true, show, ask: what, hint: what, options: [lang === 'id' ? '=Ingat!' : '=Got it!'], answer: 0, tell: t('Sekarang jawab, ya!', 'Now answer!') });
  if (age === '10-12' || age === '13-15') {
    const digits = some(['1', '2', '3', '4', '5', '6', '7', '8', '9'], (age === '10-12' ? 3 : 4) + l);
    const back = [...digits].reverse();
    const swapped = back.slice(1).map((_, i) => { const x = [...back]; [x[i], x[i + 1]] = [x[i + 1]!, x[i]!]; return x.join(''); });
    return [look([`=${digits.join('')}`], t('Ingat urutan angkanya!', 'Remember the digits in order!')),
      make(`=${back.join('')}`, some(swapped, 3).map((x) => `=${x}`), { show: ['=?'], ask: t('Mana urutannya kalau dibaca dari belakang?', 'Which one is it, read backwards?'), hint: t('Mulai dari angka terakhir.', 'Start with the last digit.') })];
  }
  const n = { '3-4': 1, '4-5': 2, '5-6': 2, '7-9': 3 }[age] + l;
  const seen = some(c.words, n);
  const card = look(seen, t('Ingat gambar-gambar ini!', 'Remember these pictures!'));
  const at = int(0, n - 1);
  const right = seen[at]!;
  const fresh = () => some(c.words.filter((x) => !seen.includes(x)), 2);
  if (age === '7-9') {
    return [card, make(right, some(seen.filter((x) => x !== right), 3), { show: seen.map((_, i) => (i === at ? '=?' : `=${i + 1}`)), ask: t(`Gambar apa di urutan nomor ${at + 1}?`, `Which picture was number ${at + 1}?`), hint: t('Sebutkan lagi gambarnya dari kiri.', 'Name the pictures again from the left.') })];
  }
  if (age === '5-6') return [card, make(right, fresh(), { show: seen.map((x, i) => (i === at ? '=?' : x)), ask: t('Gambar apa yang hilang?', 'Which picture is gone?'), hint: t('Bayangkan lagi gambar yang tadi.', 'Picture them again in your mind.') })];
  return [card, make(one(seen), fresh(), { show: [], ask: t('Mana yang tadi kamu lihat?', 'Which one did you see?'), hint: t('Bayangkan lagi gambar yang tadi.', 'Picture them again in your mind.') })];
}

export type Strength = 'few' | 'practice' | 'steady' | 'strong';
const PLAYS = 10;
const ENOUGH = 3;

/** For parents only: how often each kind went right on the first try lately. Never a total or an IQ. */
export function skillReport(sessions: Pick<GameSession, 'game' | 'rounds' | 'missed'>[]): { skill: Skill; strength: Strength }[] {
  // Plays from before the six kinds had five questions and say nothing about a kind.
  const plays = sessions.filter((s) => s.game === 'brain-teasers' && s.rounds === SKILLS.length).slice(-PLAYS);
  return SKILLS.map((skill) => {
    const share = plays.filter((s) => !s.missed?.includes(skill)).length / plays.length;
    return { skill, strength: plays.length < ENOUGH ? 'few' : share >= 0.75 ? 'strong' : share >= 0.45 ? 'steady' : 'practice' };
  });
}
