import { shapeNames, ui } from '@pelangi/content';
import { isOlder, makeShapeRounds, type ShapeRound } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx, speak } from '@/services/audio';
import { GameScene, run, say, type Box, type Move } from './GameScene';
import type { MiniGameContext } from './registry';

const COLOR: Record<string, string> = {
  circle: '#F2647C', square: '#75A8F7', triangle: '#5CC9B0', star: '#FFB84D', heart: '#FF8FB0', rectangle: '#B58AE8', oval: '#FF9A4D', diamond: '#4DAF5B',
};
interface Hole { art: Phaser.GameObjects.Image; shape: string; full: boolean }
interface Shape { art: Phaser.GameObjects.Image; shape: string; hole?: Hole }

class ShapeScene extends GameScene {
  art: Record<string, string> = {};
  private list: ShapeRound[];
  private board!: Phaser.GameObjects.Graphics;
  private holes: Hole[] = [];
  private pieces: Shape[] = [];
  private row: Phaser.GameObjects.Image[] = [];

  constructor(ctx: MiniGameContext) {
    super(ctx, 3);
    this.list = makeShapeRounds(ctx.age, ctx.level);
    for (const s of new Set(this.list.flatMap((r) => [...r.holes, ...r.pieces, ...r.pattern]))) {
      // The oldest children match by outline alone, so every shape has the same colour.
      this.art[s] = `shape:${s}:${ctx.age === '5-6' || isOlder(ctx.age) ? '#75A8F7' : COLOR[s]}`;
      this.art[`${s}-hole`] = `shape:${s}:#CDBBE9`;
    }
    this.art['any-hole'] = 'shape:square:#E6DCF5';
  }

  protected setup() {
    const { holes, pieces, pattern } = this.list[this.round]!;
    this.board = this.keep(this.add.graphics());
    this.row = pattern.map((s) => this.pic(s));
    this.holes = holes.map((shape) => ({ shape, full: false, art: this.pic(pattern.length ? 'any-hole' : `${shape}-hole`) }));
    this.pieces = pieces.map((shape) => {
      const piece: Shape = { shape, art: this.pic(shape) };
      this.draggable(piece.art, (x, y) => this.drop(piece, x, y));
      return piece;
    });
    this.ctx.say(pattern.length && holes.length > 1 ? say(`Lanjutkan polanya! Isi ${holes.length} tempat kosong.`, `Continue the pattern! Fill ${holes.length} empty places.`) : pattern.length ? say('Bentuk apa berikutnya?', 'Which shape comes next?') : ui.shapeIntro);
  }

  protected place({ x, y, w, h }: Box) {
    const board = { x, y, w, h: h * 0.56 };
    this.panel(this.board, board, 0xf4ecff, 0xcdbbe9);
    const inner = { x: x + w * 0.03, y: y + h * 0.02, w: w * 0.94, h: h * 0.52 };
    const top = this.grid(this.row.length + this.holes.length, inner);
    const size = Math.min(top.size * 0.82, this.unit * 0.32);
    [...this.row, ...this.holes.map((o) => o.art)].forEach((a, i) => a.setPosition(top.spots[i]!.x, top.spots[i]!.y).setDisplaySize(size, size));
    const tray = this.grid(this.pieces.length, { x, y: y + h * 0.6, w, h: h * 0.4 });
    const small = Math.min(tray.size * 0.88, size);
    this.pieces.forEach((p, i) => {
      if (p.hole) p.art.setPosition(p.hole.art.x, p.hole.art.y).setDisplaySize(size, size);
      else { p.art.setDisplaySize(small, small); this.home(p.art, tray.spots[i]!.x, tray.spots[i]!.y); }
    });
  }

  private drop(piece: Shape, x: number, y: number) {
    const hole = this.holes.find((o) => !o.full && Math.hypot(o.art.x - x, o.art.y - y) < o.art.displayWidth * 0.75);
    if (!hole) return false;
    if (hole.shape !== piece.shape) { this.oops(piece.art); return false; }
    hole.full = true;
    piece.hole = hole;
    piece.art.setPosition(hole.art.x, hole.art.y).setDisplaySize(hole.art.displayWidth, hole.art.displayHeight).disableInteractive();
    if (this.holes.every((o) => o.full)) this.solved(this.holes.length === 1 ? undefined : shapeNames[piece.shape]);
    else { sfx.bounce(); speak(shapeNames[piece.shape]!, this.ctx.lang); }
    return true;
  }

  protected nextMove(): Move | null {
    const hole = this.holes.find((o) => !o.full);
    const piece = hole && this.pieces.find((p) => !p.hole && p.shape === hole.shape);
    return piece ? { x: piece.art.x, y: piece.art.y, toX: hole.art.x, toY: hole.art.y } : null;
  }
}
export const shapeMatcher = run((ctx) => new ShapeScene(ctx));
