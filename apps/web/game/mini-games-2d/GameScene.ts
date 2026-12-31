import { praise, ui } from '@pelangi/content';
import type { Text } from '@pelangi/game-core';
import Phaser from 'phaser';
import { sfx } from '@/services/audio';
import { artSvg, faceSvg } from '../art';
import { svgImage } from '../svgImage';
import { mountScene } from './phaser';
import type { MiniGame, MiniGameContext } from './registry';

export interface Box { x: number; y: number; w: number; h: number }
/** What the child could do now: tap, hold (seconds) or drag. Drives the helping hand and the e2e tests. */
export interface Move { x: number; y: number; toX?: number; toY?: number; hold?: number }
export type Piece = Phaser.GameObjects.Image | Phaser.GameObjects.Container;

export const INK = '#3B2A63';
export const say = (id: string, en: string): Text => ({ id, en });
const HINT_AFTER = 9000;

/** Every mini-game shares this: the friend, the round stars, help after a pause, and what happens after right or wrong. */
export abstract class GameScene extends Phaser.Scene {
  /** Texture name to art key or raw SVG. */
  abstract art: Record<string, string>;
  images: Record<string, HTMLImageElement> = {};
  font = 'sans-serif';
  protected round = 0;
  protected missed = false;
  protected busy = true;
  protected unit = 1;
  private score = 0;
  private idleSince = 0;
  private things: Phaser.GameObjects.GameObject[] = [];
  private homes = new Map<Piece, { x: number; y: number }>();
  private host!: Phaser.GameObjects.Image;
  private hand!: Phaser.GameObjects.Image;
  private pips: Phaser.GameObjects.Image[] = [];

  constructor(protected ctx: MiniGameContext, protected readonly rounds: number) { super('game'); }

  /** Makes the objects of this round with `keep`, and says what to do. */
  protected abstract setup(): void;
  /** Sizes and positions everything; also runs after a rotation. */
  protected abstract place(box: Box): void;
  protected abstract nextMove(): Move | null;

  create() {
    for (const [key, img] of Object.entries(this.images)) this.textures.addImage(key, img);
    this.host = this.add.image(0, 0, 'ui-host');
    this.pips = Array.from({ length: this.rounds }, () => this.add.image(0, 0, 'ui-star').setAlpha(0.28));
    this.hand = this.add.image(0, 0, 'ui-hand').setOrigin(0.45, 0.08).setDepth(100).setVisible(false);
    this.scale.on('resize', this.layout, this);
    this.input.on('pointerdown', () => this.rest());
    this.input.on('pointerup', () => this.rest());
    if (process.env.NODE_ENV !== 'production') { // lets the e2e tests play, and play faster
      Object.assign(window, { __game: () => ({ round: this.round, move: this.busy ? null : this.nextMove() }) });
      this.time.timeScale = this.tweens.timeScale = (window as { __speed?: number }).__speed ?? 1;
    }
    this.startRound();
  }

  update(time: number) {
    if (this.busy) this.idleSince = time;
    else if (time - this.idleSince > HINT_AFTER) { this.idleSince = time; this.showHand(); }
  }

  private rest() { this.idleSince = this.time.now; this.tweens.killTweensOf(this.hand); this.hand.setVisible(false); }

  private showHand() {
    const move = this.nextMove();
    if (!move) return;
    this.hand.setPosition(move.x, move.y).setVisible(true).setAlpha(1);
    const drag = move.toX !== undefined;
    this.tweens.add({
      targets: this.hand, duration: drag ? 1100 : 380, repeat: drag ? 1 : 2, yoyo: !drag, repeatDelay: 250, ease: 'Sine.inOut',
      ...(drag ? { x: move.toX, y: move.toY } : { y: move.y + this.hand.displayHeight * 0.3 }),
      onComplete: () => this.hand.setVisible(false),
    });
  }

  private startRound() {
    this.things.forEach((o) => o.destroy());
    this.things = [];
    this.homes.clear();
    this.missed = false;
    this.busy = true;
    this.setup();
    this.layout();
    this.time.delayedCall(450, () => { this.busy = false; });
  }

  /** Objects made through here disappear when the round ends. */
  protected keep<T extends Phaser.GameObjects.GameObject>(o: T): T { this.things.push(o); return o; }
  protected pic(key: string) { return this.keep(this.add.image(0, 0, key)); }
  protected text(content: string, color = INK) {
    return this.add.text(0, 0, content, { fontFamily: this.font, fontSize: 96, fontStyle: '800', color }).setOrigin(0.5);
  }
  /** As big as `size`, but never wider than `width`. */
  protected fit(text: Phaser.GameObjects.Text, size: number, width: number) {
    text.setFontSize(size);
    if (text.width > width) text.setFontSize((size * width) / text.width);
  }
  protected panel(g: Phaser.GameObjects.Graphics, { x, y, w, h }: Box, front: number, side: number) {
    const r = this.unit * 0.06;
    return g.clear().fillStyle(side).fillRoundedRect(x, y + 8, w, h, r).fillStyle(front).fillRoundedRect(x, y, w, h, r);
  }
  protected popIn(objects: Piece[], gap = 50) {
    objects.forEach((o, i) => {
      const { scaleX, scaleY } = o;
      o.setScale(0);
      this.tweens.add({ targets: o, scaleX, scaleY, duration: 320, delay: i * gap, ease: 'Back.out' });
    });
  }
  /** Centres `n` equal squares in a box and returns their middles and size. */
  protected grid(n: number, { x, y, w, h }: Box, cols?: number) {
    let best = { size: 0, cols: 1 };
    for (let c = cols ?? 1; c <= (cols ?? n); c++) { const size = Math.min(w / c, h / Math.ceil(n / c)); if (size > best.size) best = { size, cols: c }; }
    const rows = Math.ceil(n / best.cols);
    const [stepX, stepY] = [Math.min(w / best.cols, best.size * 1.25), Math.min(h / rows, best.size * 1.25)];
    const spots = Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / best.cols);
      const inRow = row === rows - 1 ? n - best.cols * (rows - 1) : best.cols;
      return { x: x + w / 2 + ((i % best.cols) - (inRow - 1) / 2) * stepX, y: y + h / 2 + (row - (rows - 1) / 2) * stepY };
    });
    return { spots, size: best.size };
  }

  private layout() {
    const { width: w, height: h } = this.scale;
    this.unit = Math.min(w, h);
    const wide = w > h;
    const face = wide ? Math.min(w * 0.17, h * 0.36) : Math.min(w * 0.3, h * 0.15);
    const left = wide ? face * 1.25 : 0;
    this.host.setPosition(wide ? left / 2 : w * 0.22, wide ? h * 0.62 : face * 0.52).setDisplaySize(face, face);
    this.hand.setDisplaySize(this.unit * 0.17, this.unit * 0.17);
    const n = this.pips.length;
    const star = wide ? Math.min(face * 0.32, (left * 0.98) / n) : Math.min(face * 0.44, (w * 0.52) / (n * 1.12));
    this.pips.forEach((s, i) => s.setDisplaySize(star, star).setPosition(wide ? left / 2 + (i - (n - 1) / 2) * star * 1.04 : w * 0.46 + i * star * 1.12, wide ? star * 1.1 : face * 0.52));
    this.tweens.killTweensOf(this.things.filter((o) => 'setPosition' in o));
    const top = wide ? h * 0.02 : face * 1.08;
    this.place({ x: left, y: top, w: w - left - 6, h: h - top - 14 });
  }

  /** `drop` returns true when the piece stays where it is; otherwise it glides back to its `home`. */
  protected draggable<T extends Piece>(piece: T, drop: (x: number, y: number) => boolean): T {
    this.input.setDraggable(piece.setInteractive({ useHandCursor: true }));
    piece.setDepth(10);
    piece.on('dragstart', () => { if (!this.busy) { sfx.tap(); piece.setDepth(50); } });
    piece.on('drag', (_p: unknown, x: number, y: number) => { if (!this.busy) piece.setPosition(x, y); });
    piece.on('dragend', () => { piece.setDepth(10); if (this.busy || !drop(piece.x, piece.y)) this.goHome(piece); });
    return piece;
  }
  protected home(piece: Piece, x: number, y: number) { this.homes.set(piece, { x, y }); piece.setPosition(x, y); }
  protected goHome(piece: Piece) { this.tweens.add({ targets: piece, ...this.homes.get(piece), duration: 280, ease: 'Back.out' }); }

  /** Something was not right yet: never a cross, only a wiggle and another chance. */
  protected oops(target?: Piece, text: Text | null = ui.tryAgain) {
    this.missed = true;
    sfx.soft();
    if (text) this.ctx.say(text);
    if (target) this.tweens.add({ targets: target, angle: { from: -5, to: 5 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => target.setAngle(0) });
  }

  protected solved(text: Text = praise[this.round % praise.length]!, pause = 1700) {
    if (this.busy) return;
    this.busy = true;
    if (!this.missed) this.score++;
    sfx.right();
    this.ctx.say(text);
    const y = this.host.y;
    this.tweens.add({ targets: this.host, y: y - this.host.displayHeight * 0.18, duration: 200, yoyo: true, repeat: 2, ease: 'Quad.out' });
    const star = this.pips[this.round]!.setAlpha(1);
    this.tweens.add({ targets: star, scale: { from: star.scale * 2, to: star.scale }, duration: 420, ease: 'Back.out' });
    this.time.delayedCall(pause, () => {
      if (++this.round < this.rounds) this.startRound();
      else this.ctx.onDone({ score: this.score, rounds: this.rounds });
    });
  }
}

/** Turns a scene into a mini-game: draws its art, waits for the font, starts Phaser. */
export const run = (make: (ctx: MiniGameContext) => GameScene): MiniGame => async (parent, ctx) => {
  const scene = make(ctx);
  scene.font = getComputedStyle(document.documentElement).getPropertyValue('--font-baloo') || 'sans-serif';
  const art = Object.entries({ ...scene.art, 'ui-star': 'star', 'ui-hand': 'hand', 'ui-host': faceSvg(ctx.host) });
  const load = async ([name, key]: [string, string]) => {
    const svg = key.startsWith('<svg') ? key : artSvg(key);
    scene.images[name] = await svgImage(svg, key.startsWith('scene:') ? 900 : 384);
  };
  const font = document.fonts.load(`800 64px ${scene.font}`).catch(() => []); // the system font will do
  await Promise.all([...art.map(load), font]);
  return mountScene(parent, scene);
};
