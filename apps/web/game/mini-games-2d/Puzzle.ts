import { puzzlePictures, ui } from '@pelangi/content';
import { isOlder, puzzleGrid, shuffle } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx } from '@/services/audio';
import { GameScene, run, type Box, type Move } from './GameScene';
import type { MiniGameContext } from './registry';

interface Part { art: Phaser.GameObjects.Image; cell: number; set: boolean }

class PuzzleScene extends GameScene {
  art: Record<string, string>;
  private pictures: string[];
  private cols: number;
  private rows: number;
  private board!: Phaser.GameObjects.Graphics;
  private ghost!: Phaser.GameObjects.Image;
  private lines!: Phaser.GameObjects.Graphics;
  private parts: Part[] = [];
  private cells: { x: number; y: number }[] = [];
  private mistakes = 0;

  constructor(ctx: MiniGameContext) {
    super(ctx, 2);
    this.pictures = [ctx.theme, shuffle(Object.keys(puzzlePictures).filter((p) => p !== ctx.theme))[0]!];
    this.art = Object.fromEntries(this.pictures.map((p) => [p, `scene:${p}`]));
    [this.cols, this.rows] = puzzleGrid(ctx.age, ctx.level);
  }

  protected setup() {
    const key = this.pictures[this.round]!;
    const n = this.cols * this.rows;
    const texture = this.textures.get(key);
    const { width } = this.images[key]!;
    const [fw, fh] = [width / this.cols, width / this.rows];
    this.mistakes = 0;
    this.board = this.keep(this.add.graphics());
    this.ghost = this.pic(key).setAlpha(!isOlder(this.ctx.age) ? 0.22 : this.ctx.age === '7-9' ? 0.12 : 0);
    this.lines = this.keep(this.add.graphics());
    const order = shuffle(Array.from({ length: n }, (_, i) => i));
    if (order.every((c, i) => c === i)) order.reverse();
    this.parts = order.map((cell) => {
      if (!texture.has(`p${cell}`)) texture.add(`p${cell}`, 0, (cell % this.cols) * fw, Math.floor(cell / this.cols) * fh, fw, fh);
      const part: Part = { cell, set: false, art: this.keep(this.add.image(0, 0, key, `p${cell}`)) };
      this.draggable(part.art, (x, y) => this.drop(part, x, y));
      return part;
    });
    this.ctx.say(ui.puzzleIntro);
  }

  protected place({ x, y, w, h }: Box) {
    const wide = w > h;
    const s = wide ? Math.min(h - 8, w * 0.56) : Math.min(w, h * 0.6);
    const left = wide ? x : x + (w - s) / 2;
    const [cw, ch] = [s / this.cols, s / this.rows];
    this.panel(this.board, { x: left, y, w: s, h: s }, 0xffffff, 0xb9c6e4);
    this.ghost.setPosition(left + s / 2, y + s / 2).setDisplaySize(s, s);
    this.lines.clear().lineStyle(4, 0x3b2a63, 0.35);
    this.cells = Array.from({ length: this.cols * this.rows }, (_, i) => {
      const [cx, cy] = [left + (i % this.cols) * cw, y + Math.floor(i / this.cols) * ch];
      this.lines.strokeRect(cx, cy, cw, ch);
      return { x: cx + cw / 2, y: cy + ch / 2 };
    });
    const tray = wide ? { x: left + s + 16, y, w: x + w - left - s - 16, h } : { x, y: y + s + 14, w, h: h - s - 14 };
    // Pieces keep their proportions, so find the scale at which they all fit in the tray.
    let best = { k: 0, cols: 1 };
    const n = this.parts.length;
    for (let c = 1; c <= n; c++) { const k = Math.min(tray.w / c / cw, tray.h / Math.ceil(n / c) / ch); if (k > best.k) best = { k, cols: c }; }
    const k = Math.min(1, best.k * 0.92);
    const rows = Math.ceil(n / best.cols);
    this.parts.forEach((p, i) => {
      if (p.set) { p.art.setDisplaySize(cw, ch).setPosition(this.cells[p.cell]!.x, this.cells[p.cell]!.y); return; }
      p.art.setDisplaySize(cw * k, ch * k);
      this.home(p.art, tray.x + ((i % best.cols) + 0.5) * (tray.w / best.cols), tray.y + (Math.floor(i / best.cols) + 0.5) * (tray.h / rows));
    });
  }

  private drop(part: Part, x: number, y: number) {
    const s = this.ghost.displayWidth;
    const reach = Math.max(s / this.cols, s / this.rows) * 0.6;
    const near = this.cells.findIndex((c) => Math.hypot(c.x - x, c.y - y) < reach);
    if (near !== part.cell && Math.hypot(this.cells[part.cell]!.x - x, this.cells[part.cell]!.y - y) >= reach) {
      if (near >= 0 && ++this.mistakes > 2) this.missed = true;
      if (near >= 0) sfx.soft();
      return false;
    }
    part.set = true;
    part.art.disableInteractive().setDepth(5).setDisplaySize(s / this.cols, s / this.rows).setPosition(this.cells[part.cell]!.x, this.cells[part.cell]!.y);
    if (this.parts.every((p) => p.set)) this.solved(undefined, 2200); else sfx.bounce();
    return true;
  }

  protected nextMove(): Move | null {
    const part = this.parts.find((p) => !p.set);
    return part ? { x: part.art.x, y: part.art.y, toX: this.cells[part.cell]!.x, toY: this.cells[part.cell]!.y } : null;
  }
}
export const puzzle = run((ctx) => new PuzzleScene(ctx));
