import type { Face, Question, QuizContent, QuizKind } from './questions.ts';
import type { Lang, OlderAge, Text } from './types.ts';

/** The helpers of makeQuestions, so both age ranges share one random source. */
export interface Tools {
  int: (from: number, to: number) => number;
  some: <T>(list: readonly T[], n: number) => T[];
  one: <T>(list: readonly T[]) => T;
  make: (right: Face, wrong: Face[], rest: Omit<Question, 'options' | 'answer'>) => Question;
}
const t = (id: string, en: string): Text => ({ id, en });
const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const COLORS = ['#FFB84D', '#6A45A8', '#5CC9B0'];
const NAMES = ['Ani', 'Budi', 'Cici', 'Dodi', 'Eka', 'Fina', 'Gani', 'Hana'];
const minus = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
const spoken = (n: number) => (n < 0 ? t(`negatif ${-n}`, `minus ${-n}`) : t(`${n}`, `${n}`));

/** Question makers for ages 7 to 15. They ask for reading and thinking, never for speed. */
export function olderMakers(kind: QuizKind, age: OlderAge, l: number, lang: Lang, c: QuizContent, { int, some, one, make }: Tools): (() => Question)[] {
  /** Three wrong numbers, close to the right one or the result of a likely mistake. */
  const number = (n: number, likely: number[], rest: Omit<Question, 'options' | 'answer'>, positive = true) => {
    const fits = (x: number) => x !== n && Number.isInteger(x) && (!positive || x >= 0);
    const wrong = some([...new Set(likely.filter(fits))], 2);
    const near = some([n - 2, n - 1, n + 1, n + 2, n + 10, n - 10].filter((x) => fits(x) && !wrong.includes(x)), 3 - wrong.length);
    return make(`=${minus(n)}`, [...wrong, ...near].map((x) => `=${minus(x)}`), rest);
  };
  /** The written lists run from easy to hard; each level sees its own part. */
  const part = <T>(list: readonly T[]) => { const size = Math.ceil(list.length * 0.6); const from = Math.round(((list.length - size) * (l - 1)) / 2); return list.slice(from, from + size); };

  const series = () => {
    const rules: Record<OlderAge, (() => { row: number[]; hint: Text })[]> = {
      '7-9': [
        () => { const [a, k] = [int(1, 10), int(2, 3 + l * 2)]; return { row: [0, 1, 2, 3, 4].map((i) => a + i * k), hint: t('Berapa bedanya setiap langkah?', 'How big is each step?') }; },
        () => { const [k, end] = [int(2, 2 + l * 2), int(0, 9)]; return { row: [4, 3, 2, 1, 0].map((i) => end + i * k), hint: t('Angkanya makin kecil. Berkurang berapa?', 'The numbers shrink. By how much?') }; },
      ],
      '10-12': [
        () => { const [a, k] = [int(1, 2 + l), int(2, 3)]; return { row: [0, 1, 2, 3, 4].map((i) => a * k ** i), hint: t('Coba kalikan, jangan ditambah.', 'Try multiplying, not adding.') }; },
        () => { const [a, k] = [int(1, 9), int(1, l + 1)]; return { row: [0, 1, 2, 3, 4].map((i) => a + (k * i * (i + 1)) / 2), hint: t('Bedanya makin besar. Bertambah berapa?', 'The steps grow. By how much?') }; },
        () => { const [a, x, y] = [int(5, 15), int(4, 6 + l), int(1, 3)]; return { row: [a, a + x, a + x - y, a + 2 * x - y, a + 2 * x - 2 * y], hint: t('Ada dua langkah yang bergantian.', 'Two steps take turns.') }; },
      ],
      '13-15': [
        () => { const [a, b] = [int(1, 2 + l), int(2, 4 + l)]; const row = [a, b]; while (row.length < 5) row.push(row.at(-1)! + row.at(-2)!); return { row, hint: t('Lihat dua angka sebelumnya.', 'Look at the two numbers before it.') }; },
        () => { const [a, k] = [int(1, 3 + l), int(-1, l)]; return { row: [0, 1, 2, 3, 4].map((i) => (a + i) ** 2 + k), hint: t('Ingat bilangan kuadrat: 1, 4, 9, 16.', 'Remember the squares: 1, 4, 9, 16.') }; },
        () => { const [a, k] = [int(1, 3), int(1, l + 1)]; const row = [a]; while (row.length < 5) row.push(row.at(-1)! * 2 + k); return { row, hint: t('Kalikan dua, lalu tambah sesuatu.', 'Double it, then add something.') }; },
      ],
    };
    const { row, hint } = one(rules[age])();
    const n = row[4]!;
    const last = n - row[3]!;
    return number(n, [row[3]! + (row[3]! - row[2]!), n + last, n - 1], { show: [...row.slice(0, 4).map((x) => `=${x}`), '=?'], ask: t('Angka berapa berikutnya?', 'Which number comes next?'), hint });
  };

  /** Nine boxes: each row and column follows a rule. */
  const matrix = () => {
    const [a, b, d] = some(SHAPES, 3) as [string, string, string];
    const shapes = [a, b, d];
    const colors = some(COLORS, 3);
    const cell = (r: number, k: number): [number, number, number] =>
      age === '7-9' ? [r, l === 1 ? 0 : r, k] : age === '10-12' ? [(r + k) % 3, l === 1 ? 0 : r, k] : [(r + k) % 3, (r + 2 * k) % 3, l === 1 ? 0 : (k + (l === 3 ? r : 0)) % 3];
    const face = ([s, color, count]: number[]) => `${count! + 1}*shape:${shapes[s!]}:${colors[color!]}`;
    const right = cell(2, 2);
    // Only what changes inside the square may differ in a wrong answer; anything else gives it away.
    const varies = [0, 1, 2].filter((k) => new Set([0, 1, 2].flatMap((r) => [0, 1, 2].map((x) => cell(r, x)[k]))).size > 1);
    const wrong = new Set<Face>();
    while (wrong.size < 3) { const other = [...right]; const at = one(varies); other[at] = (other[at]! + int(1, 2)) % 3; wrong.add(face(other)); }
    const show = Array.from({ length: 8 }, (_, i) => face(cell(Math.floor(i / 3), i % 3)));
    return make(face(right), [...wrong], { show: [...show, '=?'], cols: 3, ask: t('Gambar mana yang melengkapi kotak?', 'Which picture completes the square?'), hint: t('Periksa bentuk, warna, dan jumlahnya di tiap baris.', 'Check the shape, color and number in each row.') });
  };

  const analogy = () => {
    const q = one(part(c.older.analogies[age]));
    const w = (x: Text) => x[lang];
    return make(`=${w(q.answer)}`, q.wrong.map((x) => `=${w(x)}`), { show: [`=${w(q.a)} → ${w(q.b)}`, `=${w(q.c)} → ?`], cols: 1, ask: t(`${q.a.id} ke ${q.b.id}, seperti ${q.c.id} ke apa?`, `${q.a.en} is to ${q.b.en} as ${q.c.en} is to what?`), hint: t('Apa hubungan dua kata yang pertama?', 'How do the first two words belong together?') });
  };

  /** Who is first or last, from statements that never say it directly. */
  const order = () => {
    const n = age === '10-12' ? 3 : Math.min(5, 3 + l);
    const who = some(NAMES, n);
    const [id, en, top, bottom] = one([
      ['lebih tinggi dari', 'is taller than', t('paling tinggi', 'tallest'), t('paling pendek', 'shortest')],
      ['lebih tua dari', 'is older than', t('paling tua', 'oldest'), t('paling muda', 'youngest')],
      ['lebih cepat dari', 'is faster than', t('paling cepat', 'fastest'), t('paling lambat', 'slowest')],
    ] as const);
    const first = int(0, 1) === 0;
    const facts = some(who.slice(1).map((x, i) => `=${who[i]} ${lang === 'id' ? id : en} ${x}`), n - 1);
    const answer = first ? who[0]! : who[n - 1]!;
    const goal = first ? top : bottom;
    return make(`=${answer}`, some(who.filter((x) => x !== answer), Math.min(3, n - 1)).map((x) => `=${x}`), { show: facts, cols: 1, ask: t(`Siapa yang ${goal.id}?`, `Who is the ${goal.en}?`), hint: t('Urutkan namanya satu per satu.', 'Put the names in order, one by one.') });
  };

  const word = () => {
    const q = one(part(c.older.words[age][lang]));
    const ask = {
      same: t('Kata mana yang artinya paling dekat?', 'Which word means nearly the same?'), opposite: t('Apa lawan katanya?', 'What is the opposite?'),
      gap: t('Kata mana yang melengkapi kalimat?', 'Which word completes the sentence?'), spelling: t('Tulisan mana yang benar?', 'Which spelling is right?'),
    }[q.kind];
    const hint = {
      same: t('Coba pakai kata itu dalam kalimat.', 'Try the word in a sentence.'), opposite: t('Cari kata yang artinya berkebalikan.', 'Look for the word that means the reverse.'),
      gap: t('Baca seluruh kalimatnya, lalu coba satu per satu.', 'Read the whole sentence, then try them one by one.'), spelling: t('Ucapkan pelan-pelan, lalu bandingkan hurufnya.', 'Say it slowly, then compare the letters.'),
    }[q.kind];
    return make(`=${q.right}`, q.wrong.map((x) => `=${x}`), { show: [q.kind === 'spelling' ? '=?' : `=${q.show}`], ask, hint });
  };

  const sum = (text: string, say: Text, n: number, likely: number[], hint: Text, positive = true) =>
    number(n, likely, { show: [`=${text}`], ask: t(`Berapa ${say.id}?`, `What is ${say.en}?`), hint }, positive);
  const math: Record<OlderAge, (() => Question)[]> = {
    '7-9': [
      () => { const [a, b] = [int(10, 25 * l), int(5, 20 * l)]; return sum(`${a} + ${b}`, t(`${a} tambah ${b}`, `${a} plus ${b}`), a + b, [a + b - 10, a + b + 10], t('Jumlahkan puluhannya dulu.', 'Add the tens first.')); },
      () => { const [a, b] = [int(2, 3 + l * 2), int(2, 10)]; return sum(`${a} × ${b}`, t(`${a} kali ${b}`, `${a} times ${b}`), a * b, [a * (b + 1), a * (b - 1), a + b], t(`Bayangkan ${a} kelompok berisi ${b}.`, `Think of ${a} groups of ${b}.`)); },
      () => { const [b, n] = [int(3, 20 * l), int(5, 20 * l)]; return sum(`${n + b} − ${b}`, t(`${n + b} kurang ${b}`, `${n + b} minus ${b}`), n, [n + 10, n - 10, n + 2 * b], t('Kurangi puluhannya dulu.', 'Take away the tens first.')); },
      () => { const [b, n] = [int(2, 3 + l * 2), int(2, 10)]; return sum(`${b * n} ÷ ${b}`, t(`${b * n} dibagi ${b}`, `${b * n} divided by ${b}`), n, [n + 1, n - 1, b], t(`${b} dikali berapa jadi ${b * n}?`, `${b} times what makes ${b * n}?`)); },
    ],
    '10-12': [
      () => { const [a, b, d] = [int(2, 10 * l), int(2, 9), int(2, 6 + l)]; return sum(`${a} + ${b} × ${d}`, t(`${a} tambah ${b} kali ${d}`, `${a} plus ${b} times ${d}`), a + b * d, [(a + b) * d, a + b + d], t('Perkalian dikerjakan lebih dulu.', 'Multiply first.')); },
      () => { const down = int(2, 3 + l * 2), up = int(1, down - 1), k = int(2, 9); return sum(`${up}/${down} × ${down * k}`, t(`${up} per ${down} dari ${down * k}`, `${up} over ${down} of ${down * k}`), up * k, [k, down * k - up * k], t(`Bagi dengan ${down}, lalu kali ${up}.`, `Divide by ${down}, then multiply by ${up}.`)); },
      () => { const p = one(l === 1 ? [10, 50] : l === 2 ? [10, 20, 25, 50] : [5, 15, 20, 25, 75]), whole = 20 * int(1, 5 * l); return sum(`${p}% × ${whole}`, t(`${p} persen dari ${whole}`, `${p} percent of ${whole}`), (p * whole) / 100, [whole - (p * whole) / 100, whole / 10, whole / 2], t('Persen berarti per seratus.', 'Percent means out of a hundred.')); },
      () => { const [a, b] = [int(11, 15 + l * 10), int(3, 9)]; return sum(`${a} × ${b}`, t(`${a} kali ${b}`, `${a} times ${b}`), a * b, [a * b + 10, a * b - b, a * b + b], t('Pecah jadi puluhan dan satuan.', 'Split it into tens and ones.')); },
    ],
    '13-15': [
      () => {
        const [a, x, b] = [int(2, 3 + l * 2), int(l === 3 ? -9 : 2, 12), int(1, 10 * l)];
        const [left, right] = [minus(a), spoken(a * x + b)];
        return number(x, [-x, x + 1, a * x], { show: [`=${left}x + ${b} = ${minus(a * x + b)}`], ask: t(`${a} x tambah ${b} sama dengan ${right.id}. Berapa x?`, `${a} x plus ${b} equals ${right.en}. What is x?`), hint: t(`Kurangi ${b} di kedua sisi, lalu bagi ${a}.`, `Take ${b} from both sides, then divide by ${a}.`) }, false);
      },
      () => { const [a, b] = [-int(2, 10 * l), int(2, 10 * l)]; return sum(`${minus(a)} + ${b}`, t(`negatif ${-a} tambah ${b}`, `minus ${-a} plus ${b}`), a + b, [-(a + b), b - a, a - b], t('Bayangkan garis bilangan.', 'Picture a number line.'), false); },
      () => { const [a, b] = [-int(2, 4 + l * 2), int(2, 9) * one([1, -1])]; const [x, y] = [spoken(a), spoken(b)]; return sum(`${minus(a)} × ${b < 0 ? `(${minus(b)})` : b}`, t(`${x.id} kali ${y.id}`, `${x.en} times ${y.en}`), a * b, [-(a * b), a + b], t('Tanda sama hasilnya positif, tanda beda hasilnya negatif.', 'Same signs give plus, different signs give minus.'), false); },
      () => { const a = int(3, 6 + l * 3), b = int(1, 9); return sum(`${a}² − ${b}`, t(`${a} kuadrat kurang ${b}`, `${a} squared minus ${b}`), a * a - b, [2 * a - b, (a - 1) ** 2, a * a + b], t(`Hitung ${a} kali ${a} dulu.`, `Work out ${a} times ${a} first.`)); },
    ],
  };
  if (kind === 'math') return math[age];
  if (kind === 'language') return [word];
  return age === '7-9' ? [series, matrix, analogy] : [series, matrix, analogy, order];
}
