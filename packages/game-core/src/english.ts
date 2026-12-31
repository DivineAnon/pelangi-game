import { MAX_LEVEL } from './difficulty.ts';
import { MAX_MISSED } from './progress.ts';
import type { Face, Question } from './questions.ts';
import { shuffle } from './rounds.ts';
import { isOlder, type AgeGroup, type Lang, type OlderAge, type Text, type YoungAge } from './types.ts';

/** `name` is the Indonesian word. Words with `misspelled` can be asked as spelling. */
export interface EnglishWord { id: string; en: string; name: string; face: Face; misspelled: string[] }
export interface EnglishTopic {
  id: string;
  rule: Text;
  example: string;
  /** What to do; "finish the sentence" when left out. */
  ask?: Text;
  questions: { show: string; right: string; wrong: string[] }[];
}
export interface EnglishContent {
  words: Record<'animals' | 'colors' | 'numbers' | 'things', EnglishWord[]>;
  topics: Record<OlderAge, EnglishTopic[]>;
}
/** A card to learn from, or a question about something on one of those cards. */
export interface EnglishQuestion extends Question { item: string }

const LEARN = 3;
const QUESTIONS = 5;
const REVIEW = 2; // the third card is always something else, so a hard word cannot stop the child
const t = (id: string, en: string): Text => ({ id, en });
/** Words per group a child meets at each level. */
const WORDS: Record<YoungAge, [number, number, number]> = { '3-4': [5, 6, 8], '4-5': [6, 10, 14], '5-6': [10, 16, 24] };

type Item = { id: string; learn: () => EnglishQuestion; ask: ((turn: number) => EnglishQuestion) };

function wordItems(words: EnglishWord[][], reading: boolean, extra: number, lang: Lang, rand: () => number): Item[] {
  return words.flatMap((group) => group.map((w): Item => {
    const said = lang === 'id' ? w.name : w.en;
    const named = `${said[0]!.toUpperCase()}${said.slice(1)}`;
    const tell = { ...t(`Betul! ${named}!`, 'Yes!'), english: w.en };
    const pictures = () => shuffle(group.filter((x) => x.id !== w.id), rand).slice(0, extra).map((x) => x.face);
    return {
      id: w.id,
      learn: () => card(w.id, [w.face, `=${w.en}`], { ...t(`${named}. Bahasa Inggrisnya:`, 'Listen and say it:'), english: w.en }, lang),
      ask: (turn) => {
        if (!reading) {
          const ask = { ...t('Dengar, lalu pilih gambarnya!', 'Listen, then pick the picture!'), english: w.en };
          return { item: w.id, show: ['ear', `=${w.en}`], ask, hint: ask, tell, ...mix(w.face, pictures(), rand) };
        }
        // Neither of these says the word before the first try: reading and spelling it is the game.
        if (turn % 2 && w.misspelled.length) {
          return { item: w.id, show: [w.face], ask: t('Mana tulisan yang benar?', 'Which spelling is right?'), hint: { ...t('Dengarkan katanya:', 'Listen to the word:'), english: w.en }, tell, ...mix(`=${w.en}`, w.misspelled.map((x) => `=${x}`), rand) };
        }
        return { item: w.id, show: [`=${w.en}`], ask: t('Baca katanya, lalu pilih gambarnya!', 'Read the word, then pick its picture!'), hint: { ...t('Dengarkan katanya:', 'Listen to the word:'), english: w.en }, tell, ...mix(w.face, pictures(), rand) };
      },
    };
  }));
}

function topicItems(topics: EnglishTopic[], lang: Lang, rand: () => number): Item[] {
  return topics.map((topic): Item => {
    const list = shuffle(topic.questions, rand);
    return {
      id: topic.id,
      learn: () => card(topic.id, [`=${topic.example}`], { ...topic.rule, english: topic.example }, lang),
      ask: (turn) => {
        const q = list[turn % list.length]!;
        return {
          item: topic.id, show: [`=${q.show}`], ask: topic.ask ?? t('Lengkapi kalimatnya!', 'Finish the sentence!'), hint: topic.rule,
          tell: { ...t('Betul!', 'Yes!'), english: q.show.includes('___') ? q.show.replace('___', q.right) : q.right }, ...mix(`=${q.right}`, q.wrong.map((x) => `=${x}`), rand),
        };
      },
    };
  });
}

function mix(right: Face, wrong: Face[], rand: () => number) {
  const options = shuffle([right, ...wrong], rand);
  return { options, answer: options.indexOf(right) };
}
const card = (item: string, show: Face[], ask: Question['ask'], lang: Lang): EnglishQuestion =>
  ({ item, learn: true, show, ask, hint: ask, options: [lang === 'id' ? '=Lanjut' : '=Got it!'], answer: 0 });

/**
 * One play: three cards to learn from, then five questions about those cards only.
 * `review` holds the ids missed before; up to two of them come back first.
 */
export function makeEnglish(age: AgeGroup, level: number, lang: Lang, c: EnglishContent, review: string[] = [], rand: () => number = Math.random): EnglishQuestion[] {
  const l = Math.min(MAX_LEVEL, Math.max(1, level));
  // The youngest count to five.
  const groups = Object.entries(c.words).map(([name, g]) => [name, name === 'numbers' && age === '3-4' ? g.slice(0, 5) : g] as const);
  let all: Item[]; // everything for this age, so a missed item also returns after the level changed
  let now: string[]; // what this level picks new items from
  if (isOlder(age)) {
    const topics = c.topics[age];
    const size = Math.ceil(topics.length * 0.6);
    const from = Math.round(((topics.length - size) * (l - 1)) / 2);
    const reading = age === '7-9' ? wordItems(groups.map(([, g]) => g), true, 2, lang, rand).filter((w) => groups.some(([, g]) => g.some((x) => x.id === w.id && x.misspelled.length))) : [];
    const grammar = topicItems(topics, lang, rand);
    all = [...reading, ...grammar];
    now = grammar.slice(from, from + size).map((x) => x.id);
    // Age 7-9 learns two words and one rule.
    if (reading.length) now = [...shuffle(reading, rand).slice(0, 2).map((x) => x.id), shuffle(now, rand)[0]!];
  } else {
    all = wordItems(groups.map(([, g]) => g), false, l === MAX_LEVEL && age !== '3-4' ? 3 : 2, lang, rand);
    now = groups.flatMap(([name, g]) => g.slice(0, name === 'numbers' ? g.length : WORDS[age][l - 1]).map((w) => w.id));
  }
  const back = shuffle(review.filter((id) => all.some((x) => x.id === id)), rand).slice(0, REVIEW);
  const rest = shuffle(now.filter((id) => !back.includes(id)), rand);
  const ids = [...back, ...rest.filter((id) => !review.includes(id)), ...rest.filter((id) => review.includes(id))].slice(0, LEARN);
  const items = ids.map((id) => all.find((x) => x.id === id)!);
  // Two rounds through the cards in the same order never ask about one item twice in a row.
  return [...items.map((x) => x.learn()), ...Array.from({ length: QUESTIONS }, (_, i) => items[i % LEARN]!.ask(Math.floor(i / LEARN)))];
}

/** What comes back next time: missed now, and older misses this play had no room for. */
export const stillMissed = (review: string[], asked: string[], missed: string[]): string[] =>
  [...new Set([...missed, ...review.filter((id) => !asked.includes(id))])].slice(0, MAX_MISSED);
