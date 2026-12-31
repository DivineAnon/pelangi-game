import type { Text } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { GameScene, type Box, type Move } from './GameScene';

const COLORS = [[0x75a8f7, 0x4a78c4], [0xffb84d, 0xd98a1c], [0xb58ae8, 0x855cba]] as const;
interface Choice { box: Phaser.GameObjects.Container; paint: Phaser.GameObjects.Graphics; face: Phaser.GameObjects.Text | Phaser.GameObjects.Image }

/** A question on a board with three big answers under it. */
export abstract class ChoiceScene extends GameScene {
  protected choices: Choice[] = [];
  private board!: Phaser.GameObjects.Graphics;
  private focus = -1;
  protected boardColors: [number, number] = [0xfff6e3, 0xead9be];
  /** Share of the height used by the answers. */
  protected share = 0.24;

  /** Answers as text, or as texture names when `pictures` is set. */
  protected abstract options(): string[];
  protected abstract correct(): number;
  protected abstract ask(): void;
  protected abstract placeQuestion(box: Box): void;
  protected pictures = false;
  /** No board: the answers are the question and fill the screen. */
  protected bare = false;
  protected right(_i: number): Text | undefined { return undefined; }
  protected wrong(i: number) { this.oops(this.choices[i]!.box); }

  create() {
    super.create();
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.onKey(e));
  }

  protected setup() {
    this.focus = -1;
    this.board = this.keep(this.add.graphics());
    this.ask();
    this.choices = this.options().map((value, i) => {
      const paint = this.add.graphics();
      const face = this.pictures ? this.add.image(0, 0, value) : this.text(value);
      const box = this.keep(this.add.container(0, 0, [paint, face]));
      box.on('pointerdown', () => this.choose(i));
      return { box, paint, face };
    });
  }

  protected place(box: Box) {
    const n = this.choices.length;
    const cards = this.bare ? this.grid(n, box) : null;
    const bh = cards ? cards.size * 0.88 : Math.min(box.h * this.share, (box.w / n) * (this.pictures ? 0.92 : 0.8));
    const bw = cards ? bh : Math.min((box.w / n) * 0.9, bh * (this.pictures ? 1 : 1.35));
    const q: Box = { ...box, h: box.h - bh - this.unit * 0.06 };
    if (!cards) { this.panel(this.board, q, ...this.boardColors); this.placeQuestion(q); }
    this.choices.forEach((c, i) => {
      const at = cards?.spots[i] ?? { x: box.x + box.w / 2 + (i - (n - 1) / 2) * Math.min(box.w / n, bw * 1.25), y: box.y + box.h - bh * 0.56 };
      c.box.setPosition(at.x, at.y).setSize(bw, bh).setScale(1).setInteractive({ useHandCursor: true });
      if ('setFontSize' in c.face) this.fit(c.face, bh * 0.66, bw * 0.88); else c.face.setDisplaySize(bh * 0.8, bh * 0.8);
      this.paint(i);
    });
  }

  private paint(i: number) {
    const { box, paint } = this.choices[i]!;
    const [w, h] = [box.width, box.height];
    const [front, side] = this.pictures ? [0xffffff, 0xb9c6e4] : COLORS[i % 3]!;
    const r = h * 0.24;
    paint.clear().fillStyle(side).fillRoundedRect(-w / 2, -h / 2 + h * 0.08, w, h, r).fillStyle(front).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    if (this.focus === i) paint.lineStyle(h * 0.07, 0x3b2a63).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
  }

  private onKey(e: KeyboardEvent) {
    const n = this.choices.length;
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      this.focus = (this.focus + (e.code === 'ArrowRight' ? 1 : this.focus < 0 ? 0 : n - 1) + n) % n;
      this.choices.forEach((_, i) => this.paint(i));
    } else if ((e.code === 'Enter' || e.code === 'Space') && this.focus >= 0 && document.activeElement?.tagName !== 'BUTTON') this.choose(this.focus);
  }

  private choose(i: number) {
    if (this.busy) return;
    const { box } = this.choices[i]!;
    if (i !== this.correct()) return this.wrong(i);
    this.tweens.add({ targets: box, scale: 1.16, duration: 180, yoyo: true, repeat: 1 });
    this.solved(this.right(i));
  }
  protected pointAtAnswer() { this.tweens.add({ targets: this.choices[this.correct()]!.box, scale: 1.12, duration: 260, yoyo: true, repeat: 2 }); }

  protected nextMove(): Move { const { x, y } = this.choices[this.correct()]!.box; return { x, y }; }
}
