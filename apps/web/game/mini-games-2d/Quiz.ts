import { englishContent, quizContent } from '@pelangi/content';
import { makeEnglish, makeQuestions, stillMissed, type Face, type Question, type QuizKind } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { artSvg } from '../art';
import { ChoiceScene } from './ChoiceScene';
import { INK, run, type Box } from './GameScene';
import type { MiniGameContext } from './registry';

type Card = Phaser.GameObjects.Image | Phaser.GameObjects.Text;
const isText = (face: Face) => face.startsWith('=');

/** `3*apple` becomes one drawing with three apples; `most` keeps them the same size on every card of a question. */
function groupSvg(face: Face, most: number) {
  const [count, key] = face.split('*') as [string, string];
  const cols = Math.ceil(Math.sqrt(most));
  const size = 100 / cols;
  const rows = Math.ceil(Number(count) / cols);
  const one = artSvg(key);
  const all = Array.from({ length: Number(count) }, (_, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, Number(count) - row * cols);
    const x = 50 + ((i % cols) - (inRow - 1) / 2) * size - size * 0.45;
    const y = 50 + (row - (rows - 1) / 2) * size - size * 0.45;
    return one.replace('<svg ', `<svg x="${x}" y="${y}" width="${size * 0.9}" height="${size * 0.9}" `);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${all.join('')}</svg>`;
}

/** Brain teasers, language and math: the questions come from game-core, this only shows them. */
class QuizScene extends ChoiceScene {
  art: Record<string, string> = {};
  private cards: Card[] = [];
  private tries = 0;
  private area!: Box;

  constructor(ctx: MiniGameContext, private list: Question[], private onRound?: (round: number, missed: boolean) => void) {
    super(ctx, list.length);
    for (const q of list) {
      const faces = [...q.show, ...q.options];
      const most = Math.max(...faces.map((f) => (f.includes('*') ? Number(f.split('*')[0]) : 1)));
      for (const f of faces) if (!isText(f)) this.art[this.texture(q, f)] = f.includes('*') ? groupSvg(f, most) : f;
    }
  }

  private get question() { return this.list[this.round]!; }
  private texture(q: Question, face: Face) { return face.includes('*') ? `${this.list.indexOf(q)}-${face}` : face; }
  protected options() { return this.question.options.map((f) => (isText(f) ? f.slice(1) : this.texture(this.question, f))); }
  protected correct() { return this.question.answer; }
  protected right() { return this.question.tell; }

  private card(face: Face): Card {
    const card = this.keep(isText(face) ? this.text(face.slice(1), face === '=?' ? '#B58AE8' : INK) : this.add.image(0, 0, this.texture(this.question, face)));
    if (face === 'ear' || this.question.ask.english) card.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!this.busy) this.ctx.say(this.question.ask); });
    return card;
  }

  protected ask() {
    const { show, options, ask } = this.question;
    this.tries = 0;
    this.pictures = !isText(options[0]!);
    this.bare = !show.length;
    this.share = !this.pictures ? 0.26 : show.length > 6 ? 0.24 : 0.4; // a square of nine needs the room itself
    this.cards = show.map((face) => this.card(face));
    this.ctx.say(ask);
  }

  protected placeQuestion(box: Box) {
    this.area = box;
    const { x, y, w, h } = box;
    const n = this.cards.length;
    // On a tall screen a picture and its word stand under each other, and pictures to remember take two rows.
    const tall = h > w && (n === 2 || this.question.item === 'memory');
    const cols = this.question.cols ?? (tall ? Math.ceil(n / 2) : n);
    const { spots, size } = this.grid(n, { x: x + w * 0.03, y: y + h * 0.04, w: w * 0.94, h: h * 0.92 }, cols);
    this.cards.forEach((card, i) => {
      card.setPosition(spots[i]!.x, spots[i]!.y);
      if ('setFontSize' in card && this.question.cols === 1) this.fit(card, Math.min(size * 0.5, this.unit * 0.09), w * 0.9);
      else if ('setFontSize' in card && n === 1 && card.text.length > 14) this.wrap(card, w * 0.88, h * 0.86);
      else if ('setFontSize' in card) this.fit(card, size * 0.75, n === 1 ? w * 0.88 : size * 0.96);
      else card.setDisplaySize(size * 0.86, size * 0.86);
    });
  }

  /** A sentence takes as many lines as it needs. */
  private wrap(card: Phaser.GameObjects.Text, width: number, height: number) {
    card.setAlign('center').setWordWrapWidth(width);
    for (let size = this.unit * 0.12; size > 12; size *= 0.9) { card.setFontSize(size); if (card.height <= height && card.width <= width) break; }
  }

  protected solved(text = this.question.tell) {
    const empty = this.question.show.indexOf('=?');
    if (empty >= 0 && !this.busy) { // the answer moves into the empty place
      this.cards[empty]!.destroy();
      this.cards[empty] = this.card(this.question.options[this.question.answer]!);
      this.placeQuestion(this.area);
    }
    if (!this.busy) this.onRound?.(this.round, this.missed);
    super.solved(text, Math.max(1700, 1000 + (text?.english?.length ?? 0) * 75)); // time to hear the whole sentence
  }

  /** A hint first; after the second miss the answer waves as well. */
  protected wrong(i: number) {
    this.oops(this.choices[i]!.box, this.question.hint);
    if (++this.tries > 1) this.pointAtAnswer();
  }
}
const quiz = (kind: QuizKind) => run((ctx) => new QuizScene(ctx, makeQuestions(kind, ctx.age, ctx.level, ctx.lang, quizContent)));
export const language = quiz('language');
export const math = quiz('math');

/** Some rounds are cards to look at: only the questions count for the level. `keep` turns the items that went wrong into what is stored. */
function withCards(ctx: MiniGameContext, list: Question[], keep: (missed: string[]) => string[]) {
  const missed: string[] = [];
  const cards = list.filter((q) => q.learn).length;
  const onDone: MiniGameContext['onDone'] = ({ score, rounds }) => {
    const stored = keep(missed);
    ctx.onDone({ score: score - cards, rounds: rounds - cards, ...(stored.length ? { missed: stored } : {}) });
  };
  return new QuizScene({ ...ctx, onDone }, list, (round, wrong) => { if (wrong) missed.push(list[round]!.item!); });
}

/** Learn three things, then answer questions about them. */
export const english = run((ctx) => {
  const list = makeEnglish(ctx.age, ctx.level, ctx.lang, englishContent, ctx.review);
  return withCards(ctx, list, (missed) => stillMissed(ctx.review, list.map((q) => q.item), missed));
});

/** One question of each kind. The child sees stars and praise; the kinds that were hard only reach the parent report. */
export const brainTeasers = run((ctx) => withCards(ctx, makeQuestions('logic', ctx.age, ctx.level, ctx.lang, quizContent), (missed) => missed));
