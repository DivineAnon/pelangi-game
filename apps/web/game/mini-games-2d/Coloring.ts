import { ui } from '@pelangi/content';
import { isOlder } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx } from '@/services/audio';
import { GameScene, run, say, type Box, type Move } from './GameScene';
import { coloringPictures } from './pictures';
import type { MiniGameContext } from './registry';

const PAPER = 400;
const BASIC = [0xf2647c, 0xff9a4d, 0xffd93d, 0x6ccb6e, 0x75a8f7, 0xb58ae8, 0xa8683e, 0x3b2a63];
const FULL = [...BASIC, 0xffffff, 0x2f9e8f, 0x2f5fc4, 0xffb3c4];
interface Stroke { color: number; points: { x: number; y: number }[] }
const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAPER} ${PAPER}">${body}</svg>`;

/** Tap to fill an area, or drag to draw. There is no wrong colour. */
class ColoringScene extends GameScene {
  art: Record<string, string>;
  private areas: string[];
  private fills: Phaser.GameObjects.Image[] = [];
  private layers: Phaser.GameObjects.Image[] = [];
  private paper!: Phaser.GameObjects.Graphics;
  private ink!: Phaser.GameObjects.Graphics;
  private pots: Phaser.GameObjects.Graphics[] = [];
  private potAt: { x: number; y: number; r: number }[] = [];
  private done!: Phaser.GameObjects.Container;
  private doneBack!: Phaser.GameObjects.Graphics;
  private color = 0;
  private colors: number[];
  private brush: number;
  private filled = new Set<number>();
  private strokes: Stroke[] = [];
  private drawing: Stroke | null = null;
  private frame = { x: 0, y: 0, s: 1 };

  constructor(ctx: MiniGameContext) {
    super(ctx, 1);
    const picture = coloringPictures[ctx.theme]!;
    this.colors = isOlder(ctx.age) ? FULL : BASIC;
    this.brush = isOlder(ctx.age) ? 3.5 : 7;
    this.areas = picture.areas;
    this.art = { check: 'check', extra: svg(picture.extra) };
    picture.areas.forEach((d, i) => {
      this.art[`fill${i}`] = svg(`<path d="${d}" fill="#fff"/>`);
      this.art[`line${i}`] = svg(`<path d="${d}" fill="none" stroke="#3B2A63" stroke-width="7" stroke-linejoin="round"/>`);
    });
  }

  protected setup() {
    this.paper = this.keep(this.add.graphics());
    this.layers = [];
    this.fills = this.areas.map((_, i) => {
      const fill = this.pic(`fill${i}`);
      this.layers.push(fill, this.pic(`line${i}`));
      return fill;
    });
    this.layers.push(this.pic('extra'));
    this.ink = this.keep(this.add.graphics());
    this.pots = this.colors.map((_, i) => this.keep(this.add.graphics()).on('pointerdown', () => { this.color = i; sfx.tap(); this.paintPots(); }));
    this.doneBack = this.add.graphics();
    this.done = this.keep(this.add.container(0, 0, [this.doneBack, this.add.image(0, 0, 'check')]));
    this.done.on('pointerdown', () => {
      if (this.busy) return;
      if (this.filled.size + this.strokes.length < 3) this.ctx.say(ui.colorIntro);
      else this.solved(say('Indah sekali! Itu karyamu!', 'Beautiful! You made that!'), 2600);
    });
    this.input.on('pointerdown', this.press, this);
    this.input.on('pointermove', this.draw, this);
    this.input.on('pointerup', this.lift, this);
    this.ctx.say(ui.colorIntro);
  }

  protected place({ x, y, w, h }: Box) {
    const wide = w > h;
    const across = wide ? 2 : 4;
    const down = this.colors.length / across;
    const pot = wide ? Math.min(h / (down + 1.3), w * 0.13) : Math.min(w / across, h * 0.11);
    const s = Math.min(wide ? w - pot * across - 24 : w, wide ? h : h - pot * (down + 1.15) - 12);
    const left = wide ? x + (w - s - pot * across - 24) / 2 : x + (w - s) / 2;
    this.frame = { x: left, y, s };
    this.panel(this.paper, { x: left - 4, y: y - 2, w: s + 8, h: s + 4 }, 0xffffff, 0xb9c6e4);
    this.layers.forEach((l) => l.setPosition(left + s / 2, y + s / 2).setDisplaySize(s * 0.97, s * 0.97));
    const px = wide ? left + s + 24 : x + (w - pot * across) / 2;
    const py = wide ? y : y + s + 12;
    this.potAt = this.colors.map((_, i) => ({ x: px + (i % across) * pot + pot / 2, y: py + Math.floor(i / across) * pot + pot / 2, r: pot * 0.4 }));
    this.paintPots();
    const dw = pot * Math.min(across, 3) * 0.94;
    const dh = pot * 0.95;
    this.doneBack.clear().fillStyle(0x35937e).fillRoundedRect(-dw / 2, -dh / 2 + dh * 0.1, dw, dh, dh * 0.3).fillStyle(0x5cc9b0).fillRoundedRect(-dw / 2, -dh / 2, dw, dh, dh * 0.3);
    (this.done.list[1] as Phaser.GameObjects.Image).setDisplaySize(dh * 0.7, dh * 0.7);
    this.done.setPosition(px + (pot * across) / 2, py + down * pot + dh * 0.6).setSize(dw, dh).setInteractive({ useHandCursor: true });
    this.redraw();
  }

  private paintPots() {
    this.pots.forEach((g, i) => {
      const { x, y, r } = this.potAt[i]!;
      g.clear().setPosition(x, y);
      if (i === this.color) g.fillStyle(0xffffff).fillCircle(0, 0, r * 1.2).lineStyle(r * 0.16, 0x3b2a63).strokeCircle(0, 0, r * 1.2);
      g.fillStyle(this.colors[i]!).fillCircle(0, 0, r);
      g.setInteractive({ hitArea: { r: r * 1.2 }, hitAreaCallback: (a: { r: number }, px: number, py: number) => Math.hypot(px, py) < a.r, useHandCursor: true });
    });
  }

  private toPaper(p: { x: number; y: number }) {
    const { x, y, s } = this.frame;
    const at = { x: ((p.x - x) / s) * PAPER, y: ((p.y - y) / s) * PAPER };
    return at.x >= 0 && at.y >= 0 && at.x <= PAPER && at.y <= PAPER ? at : null;
  }
  /** Topmost area under a point on the paper. */
  private areaAt(at: { x: number; y: number }) {
    const k = this.images.fill0!.width / PAPER;
    for (let i = this.areas.length - 1; i >= 0; i--) if (this.textures.getPixelAlpha(Math.floor(at.x * k), Math.floor(at.y * k), `fill${i}`) > 128) return i;
    return -1;
  }

  private press(p: Phaser.Input.Pointer) {
    const at = !this.busy && this.toPaper(p);
    if (at) this.drawing = { color: this.color, points: [at] };
  }
  private draw(p: Phaser.Input.Pointer) {
    const at = this.drawing && this.toPaper(p);
    if (!at) return;
    const last = this.drawing!.points.at(-1)!;
    if (Math.hypot(at.x - last.x, at.y - last.y) < 4) return;
    this.drawing!.points.push(at);
    this.redraw();
  }
  private lift() {
    const stroke = this.drawing;
    this.drawing = null;
    if (!stroke || this.busy) return;
    const [start] = stroke.points;
    // A short wobble of a small finger still counts as a tap.
    if (stroke.points.every((q) => Math.hypot(q.x - start!.x, q.y - start!.y) < 16)) {
      const i = this.areaAt(start!);
      if (i >= 0) { this.fills[i]!.setTint(this.colors[stroke.color]!); this.filled.add(i); sfx.bounce(); }
    } else { this.strokes.push(stroke); sfx.pick(); }
    this.redraw();
  }

  private redraw() {
    const { x, y, s } = this.frame;
    const k = s / PAPER;
    const r = this.brush * k;
    this.ink.clear();
    for (const { color, points } of this.drawing ? [...this.strokes, this.drawing] : this.strokes) {
      if (points.length < 2) continue;
      this.ink.fillStyle(this.colors[color]!).lineStyle(r * 2, this.colors[color]!);
      points.forEach((p, i) => {
        this.ink.fillCircle(x + p.x * k, y + p.y * k, r);
        if (i) this.ink.lineBetween(x + points[i - 1]!.x * k, y + points[i - 1]!.y * k, x + p.x * k, y + p.y * k);
      });
    }
  }

  protected nextMove(): Move {
    const { x, y, s } = this.frame;
    if (this.filled.size < Math.min(4, this.areas.length)) for (let gy = 20; gy < PAPER - 10; gy += 20) for (let gx = 20; gx < PAPER - 10; gx += 20) {
      const i = this.areaAt({ x: gx, y: gy });
      const roomy = [-9, 9].every((d) => this.areaAt({ x: gx + d, y: gy }) === i && this.areaAt({ x: gx, y: gy + d }) === i);
      if (i >= 0 && roomy && !this.filled.has(i)) return { x: x + (gx / PAPER) * s, y: y + (gy / PAPER) * s };
    }
    return { x: this.done.x, y: this.done.y };
  }
}
export const coloring = run((ctx) => new ColoringScene(ctx));
