import { ui } from '@pelangi/content';
import { echoNotes, isOlder, shuffle } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { playNote, sfx, type Instrument } from '@/services/audio';
import { GameScene, run, say, type Box, type Move } from './GameScene';
import type { MiniGameContext } from './registry';

const [C, D, E, F, G, A] = [60, 62, 64, 65, 67, 69] as const;
/** Traditional tunes in the public domain, three short phrases each. */
const tunes: number[][][] = [
  [[E, D, C, D, E, E, E], [D, D, D, E, G, G], [E, D, C, D, E, E, E, C]], // Mary Had a Little Lamb
  [[E, E, F, G, G, F, E, D], [C, C, D, E, E, D, D], [C, C, D, E, D, C, C]], // Ode to Joy
  [[C, C, G, G, A, A, G], [F, F, E, E, D, D, C], [G, G, F, F, E, E, D]], // Twinkle, Twinkle
];
const COLORS = [0xf2647c, 0xff9a4d, 0xffd057, 0x5cc9b0, 0x75a8f7, 0xb58ae8];
const instruments: Instrument[] = ['drum', 'guitar', 'trumpet'];
interface Bar { box: Phaser.GameObjects.Container; paint: Phaser.GameObjects.Graphics; midi: number; color: number }

/** Follow the glowing bar to play a song. Other bars sound too: trying is part of music. */
class MusicScene extends GameScene {
  art: Record<string, string> = { drum: 'drum', guitar: 'guitar', trumpet: 'trumpet' };
  private phrases: number[][];
  private bars: Bar[] = [];
  private tabs: { box: Phaser.GameObjects.Container; paint: Phaser.GameObjects.Graphics; id: Instrument }[] = [];
  private instrument: Instrument = 'drum';
  private step = 0;
  private others = 0;
  /** From age 7 the song is played once and then remembered; this is the note being played. */
  private shown: number | null = null;

  constructor(ctx: MiniGameContext) {
    super(ctx, 3);
    const { age } = ctx;
    this.phrases = isOlder(age) ? shuffle(tunes)[0]!.map((p) => p.slice(0, echoNotes(age, ctx.level))) : tunes[({ '3-4': 0, '4-5': 1, '5-6': 2 }[age] + ctx.level - 1) % 3]!;
  }
  private get phrase() { return this.phrases[this.round]!; }

  protected setup() {
    this.step = 0;
    this.others = 0;
    const notes = [...new Set(this.phrases.flat())].sort((a, b) => a - b);
    this.bars = notes.map((midi, i) => {
      const paint = this.add.graphics();
      const bar: Bar = { midi, paint, color: COLORS[i]!, box: this.keep(this.add.container(0, 0, [paint])) };
      bar.box.on('pointerdown', () => this.hit(bar));
      return bar;
    });
    this.tabs = instruments.map((id) => {
      const paint = this.add.graphics();
      const box = this.keep(this.add.container(0, 0, [paint, this.add.image(0, 0, id)]));
      box.on('pointerdown', () => { if (this.busy) return; this.instrument = id; playNote(C, id); this.paintTabs(); });
      return { id, paint, box };
    });
    this.ctx.say(isOlder(this.ctx.age) ? say('Dengarkan, lalu ulangi nadanya!', 'Listen, then play it back!') : ui.musicIntro);
    this.time.delayedCall(460, () => (isOlder(this.ctx.age) ? this.demo() : this.glow()));
  }

  /** Plays the phrase; the child waits, then repeats it from the start. */
  private demo() {
    this.busy = true;
    this.step = 0;
    const notes = this.phrase;
    notes.forEach((midi, i) => {
      this.time.delayedCall(700 + i * 520, () => { this.shown = midi; playNote(midi, this.instrument); this.glow(); });
      this.time.delayedCall(700 + i * 520 + 400, () => { this.shown = null; this.glow(); });
    });
    this.time.delayedCall(700 + notes.length * 520, () => { this.busy = false; this.glow(); });
  }

  protected place({ x, y, w, h }: Box) {
    const tab = Math.min(h * 0.24, w * 0.2);
    this.tabs.forEach((t, i) => {
      t.box.setPosition(x + w / 2 + (i - 1) * tab * 1.2, y + tab * 0.52).setSize(tab, tab).setInteractive({ useHandCursor: true });
      (t.box.list[1] as Phaser.GameObjects.Image).setDisplaySize(tab * 0.72, tab * 0.72);
    });
    this.paintTabs();
    const n = this.bars.length;
    const top = y + tab * 1.25;
    const bw = Math.min(w / n, this.unit * 0.3);
    this.bars.forEach((b, i) => {
      const bh = (y + h - top) * (1 - i * 0.07);
      b.box.setPosition(x + w / 2 + (i - (n - 1) / 2) * bw, top + (y + h - top) / 2).setSize(bw * 0.88, bh).setScale(1).setInteractive({ useHandCursor: true });
    });
    this.glow();
  }

  private paintTabs() {
    for (const { box, paint, id } of this.tabs) {
      const s = box.width;
      paint.clear().fillStyle(id === this.instrument ? 0xffb84d : 0xffffff).fillRoundedRect(-s / 2, -s / 2, s, s, s * 0.25);
    }
  }
  private glow() {
    const next = this.phrase[this.step];
    for (const b of this.bars) {
      const [w, h] = [b.box.width, b.box.height];
      const older = isOlder(this.ctx.age);
      const lit = older ? b.midi === this.shown : b.midi === next && !this.busy;
      b.paint.clear().fillStyle(b.color, lit || (older ? this.shown === null : this.busy) ? 1 : 0.62).fillRoundedRect(-w / 2, -h / 2, w, h, w * 0.24);
      b.paint.fillStyle(0xffffff, 0.8).fillCircle(0, -h / 2 + w * 0.22, w * 0.08).fillCircle(0, h / 2 - w * 0.22, w * 0.08);
      if (lit) b.paint.lineStyle(w * 0.1, 0xffffff).strokeRoundedRect(-w / 2, -h / 2, w, h, w * 0.24).fillStyle(0xffffff).fillCircle(0, 0, w * 0.24).fillStyle(b.color).fillCircle(0, 0, w * 0.14);
    }
  }

  private hit(bar: Bar) {
    if (this.busy) return;
    playNote(bar.midi, this.instrument);
    this.tweens.killTweensOf(bar.box);
    bar.box.setScale(1);
    this.tweens.add({ targets: bar.box, scaleY: 0.94, duration: 70, yoyo: true });
    if (bar.midi !== this.phrase[this.step] && isOlder(this.ctx.age)) {
      this.oops(undefined, say('Hampir! Dengarkan lagi, ya.', 'Almost! Listen once more.'));
      this.demo();
      return;
    }
    if (bar.midi !== this.phrase[this.step]) { if (++this.others > 4) this.missed = true; return; }
    this.step++;
    if (this.step < this.phrase.length) return this.glow();
    const phrase = this.phrase;
    this.solved(say('Merdu sekali!', 'That sounds lovely!'), 1500 + phrase.length * 300);
    this.glow();
    phrase.forEach((m, i) => this.time.delayedCall(1100 + i * 300, () => {
      playNote(m, this.instrument);
      const b = this.bars.find((o) => o.midi === m)!;
      this.tweens.add({ targets: b.box, scaleY: 0.92, duration: 90, yoyo: true });
      if (i === phrase.length - 1) sfx.bounce();
    }));
  }

  protected nextMove(): Move | null {
    const bar = this.bars.find((b) => b.midi === this.phrase[this.step]);
    return bar ? { x: bar.box.x, y: bar.box.y } : null;
  }
}
export const music = run((ctx) => new MusicScene(ctx));
