import { things, ui } from '@pelangi/content';
import { isOlder, makeLetterRounds, type LetterRound } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { ChoiceScene } from './ChoiceScene';
import { run, say, type Box } from './GameScene';
import type { MiniGameContext } from './registry';

class AlphabetScene extends ChoiceScene {
  art: Record<string, string>;
  private list: LetterRound[];
  private picture?: Phaser.GameObjects.Image;
  private word!: Phaser.GameObjects.Text;

  constructor(ctx: MiniGameContext) {
    const words = Object.entries(things).map(([id, name]) => ({ id, name: name[ctx.lang] }));
    const list = makeLetterRounds(ctx.age, ctx.level, 4, words);
    super(ctx, list.length);
    this.list = list;
    this.art = Object.fromEntries(list.flatMap((r) => (r.word && (!isOlder(ctx.age) || ctx.age === '7-9') ? [[r.word.id, r.word.id]] : [])));
  }

  private get question() { return this.list[this.round]!; }
  protected options() { return this.question.options; }
  protected correct() { return this.question.options.indexOf(this.question.letter); }

  protected ask() {
    const { word, letter, shown } = this.question;
    this.picture = word && this.art[word.id] ? this.pic(word.id) : undefined;
    if (shown) {
      this.word = this.keep(this.text(shown));
      // The line is also written on the screen, so it must not contain the word.
      this.ctx.say(this.picture ? say('Huruf apa yang hilang?', 'Which letter is missing?')
        : this.ctx.age === '13-15' ? say('Kata apa yang bisa disusun? Ada huruf yang tidak terpakai.', 'Which word can you build? Some letters are left over.')
        : say('Kata apa yang tersusun dari huruf ini?', 'Which word do these letters make?'));
      return;
    }
    // Ages 4-5 see the word with a gap; ages 5-6 only see the picture.
    this.word = this.keep(this.text(!word ? letter : this.ctx.age === '4-5' ? `_${word.name.slice(1).toLowerCase()}` : '?'));
    const both = (t: { id: string; en: string }, end: string) => say(`${t.id} ${end}`, `${t.en} ${end}`);
    this.ctx.say(word ? both(ui.letterFirst, `${word.name}?`) : both(ui.letterSame, `${letter}!`));
  }

  protected placeQuestion({ x, y, w, h }: Box) {
    const cx = x + w / 2;
    if (!this.picture) { this.word.setPosition(cx, y + h / 2); this.fit(this.word, h * 0.7, w * 0.9); return; }
    const beside = w > h * 1.5;
    const size = beside ? Math.min(h * 0.8, w * 0.4) : Math.min(h * 0.6, w * 0.7);
    this.picture.setDisplaySize(size, size).setPosition(beside ? x + w * 0.27 : cx, beside ? y + h / 2 : y + size * 0.6);
    this.word.setPosition(beside ? x + w * 0.7 : cx, beside ? y + h / 2 : y + size * 1.2 + (h - size * 1.2) / 2);
    this.word.setFontSize(100);
    this.word.setFontSize(Math.min(beside ? h * 0.4 : h * 0.28, (100 * (beside ? w * 0.5 : w * 0.86)) / Math.max(1, this.word.width)));
  }

  protected right() {
    const { word, letter } = this.question;
    if (!word) return undefined;
    this.word.setText(word.name);
    if (letter === word.name) return say(`${letter}!`, `${letter}!`);
    return say(`${letter}! ${word.name}!`, `${letter}! ${word.name}!`);
  }
}
export const alphabet = run((ctx) => new AlphabetScene(ctx));
