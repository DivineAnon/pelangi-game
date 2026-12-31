import { animalClues, animals, ui, type Animal } from '@pelangi/content';
import { isOlder, shuffle } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { animalCry, speak } from '@/services/audio';
import { ChoiceScene } from './ChoiceScene';
import { run, say, type Box } from './GameScene';
import type { MiniGameContext } from './registry';

class SoundScene extends ChoiceScene {
  art: Record<string, string>;
  protected pictures = true;
  protected share = 0.42;
  private list: { animal: Animal; options: Animal[] }[];
  private ear!: Phaser.GameObjects.Container;
  private bubble!: Phaser.GameObjects.Graphics;
  private icon!: Phaser.GameObjects.Image;

  constructor(ctx: MiniGameContext) {
    super(ctx, 4);
    if (isOlder(ctx.age)) { // facts instead of sounds
      const others = ctx.age === '7-9' ? 2 : 3;
      this.list = shuffle(animals).slice(0, 4).map((animal) => ({ animal, options: shuffle([animal, ...shuffle(animals.filter((a) => a !== animal)).slice(0, others)]) }));
      this.art = { ear: 'ear', ...Object.fromEntries(animals.map((a) => [a.id, `animal:${a.id}`])) };
      return;
    }
    const loud = animals.filter((a) => a.cry);
    const near = loud.filter((a) => a.habitat === ctx.theme);
    const pool = ctx.level > 1 || near.length < 4 ? loud : near;
    this.list = shuffle(near.length < 4 ? pool : near).slice(0, 4).map((animal) => ({ animal, options: shuffle([animal, ...shuffle(pool.filter((a) => a !== animal)).slice(0, 2)]) }));
    this.art = { ear: 'ear', ...Object.fromEntries(pool.map((a) => [a.id, `animal:${a.id}`])) };
  }

  private get question() { return this.list[this.round]!; }
  protected options() { return this.question.options.map((a) => a.id); }
  protected correct() { return this.question.options.indexOf(this.question.animal); }

  protected ask() {
    this.bubble = this.add.graphics();
    this.icon = this.add.image(0, 0, 'ear');
    this.ear = this.keep(this.add.container(0, 0, [this.bubble, this.icon])).on('pointerdown', () => { if (!this.busy) this.cry(); });
    if (isOlder(this.ctx.age)) { this.cry(); return; }
    this.ctx.say(ui.soundIntro);
    const round = this.round;
    this.time.delayedCall(1900, () => { if (this.round === round && !this.busy) this.cry(); });
  }

  /** The cry, then the word for it, so the round also works for a child who cannot hear the difference yet. */
  private cry() {
    const { animal } = this.question;
    const { age } = this.ctx;
    if (isOlder(age)) { this.ctx.say(animalClues[animal.id]![age]); return; }
    animalCry(animal.id);
    this.tweens.add({ targets: this.ear, scale: 1.14, duration: 160, yoyo: true, repeat: 3 });
    const round = this.round;
    this.time.delayedCall(1500, () => { if (this.round === round && !this.busy) speak(animal.cry!, this.ctx.lang); });
  }

  protected placeQuestion({ x, y, w, h }: Box) {
    const r = Math.min(w, h) * 0.38;
    this.bubble.clear().fillStyle(0xd98a1c).fillCircle(0, r * 0.12, r).fillStyle(0xffb84d).fillCircle(0, 0, r);
    this.icon.setDisplaySize(r * 1.3, r * 1.3);
    this.ear.setPosition(x + w / 2, y + h / 2).setSize(r * 2, r * 2).setInteractive({ useHandCursor: true });
  }

  protected right() {
    const { animal: a } = this.question;
    if (isOlder(this.ctx.age)) return a.name;
    animalCry(a.id);
    return say(`${a.name.id}! ${a.cry!.id}`, `${a.name.en}! ${a.cry!.en}`);
  }
  protected wrong(i: number) {
    const a = this.question.options[i]!;
    this.oops(this.choices[i]!.box, say(`Itu ${a.name.id.toLowerCase()}. Dengar lagi, ya!`, `That is the ${a.name.en.toLowerCase()}. Listen again!`));
    const round = this.round;
    this.time.delayedCall(2000, () => { if (this.round === round && !this.busy) this.cry(); });
  }
}
export const animalSounds = run((ctx) => new SoundScene(ctx));
