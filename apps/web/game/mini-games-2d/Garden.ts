import { things, ui } from '@pelangi/content';
import { isOlder, shuffle, waterMargin } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx } from '@/services/audio';
import { GameScene, run, say, type Box, type Move } from './GameScene';
import type { MiniGameContext } from './registry';

const plants: Record<string, string[]> = { flowers: ['flower', 'sunflower', 'tulip'], forest: ['tree', 'leaf', 'mushroom'], dino: ['fern', 'tree', 'mushroom'] };
const steps = [ui.gardenSeed, ui.gardenWater, ui.gardenSun, ui.gardenPick];

/** Seed, water, sun, harvest: always in the order a plant needs them. */
class GardenScene extends GameScene {
  art: Record<string, string>;
  private list: string[];
  private step = 0;
  private water = 0;
  private pouring = false;
  private seconds: number;
  /** From age 7: how far from the right amount is still fine. */
  private margin: number | null;
  private ground!: Phaser.GameObjects.Graphics;
  private drops!: Phaser.GameObjects.Graphics;
  private pot!: Phaser.GameObjects.Image;
  private seed!: Phaser.GameObjects.Image;
  private can!: Phaser.GameObjects.Image;
  private sun!: Phaser.GameObjects.Image;
  private sprout!: Phaser.GameObjects.Image;
  private plant!: Phaser.GameObjects.Image;

  constructor(ctx: MiniGameContext) {
    super(ctx, 3);
    this.list = shuffle(plants[ctx.theme]!);
    this.margin = isOlder(ctx.age) ? waterMargin(ctx.age) : null;
    this.seconds = this.margin ? 1.8 : 0.9 + ctx.level * 0.4;
    this.art = { seed: 'seed', can: 'can', sun: 'sun', pot: 'pot', sprout: 'sprout', ...Object.fromEntries(this.list.map((p) => [p, p])) };
  }

  protected setup() {
    this.step = 0;
    this.water = 0;
    this.pouring = false;
    this.ground = this.keep(this.add.graphics());
    this.sprout = this.pic('sprout').setOrigin(0.5, 0.96).setVisible(false);
    this.plant = this.pic(this.list[this.round]!).setOrigin(0.5, 0.96).setVisible(false);
    this.pot = this.pic('pot');
    this.drops = this.keep(this.add.graphics()).setDepth(20);
    this.sun = this.pic('sun').setInteractive({ useHandCursor: true }).on('pointerdown', () => this.use(2, this.sun));
    this.can = this.pic('can').setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (this.use(1, this.can)) this.pouring = true; });
    this.input.on('pointerup', () => { if (this.pouring) this.lift(); });
    this.seed = this.draggable(this.pic('seed'), (x, y) => {
      if (Math.abs(x - this.pot.x) > this.pot.displayWidth * 0.8 || Math.abs(y - this.pot.y) > this.pot.displayHeight) return false;
      this.seed.setVisible(false).disableInteractive();
      sfx.pick();
      this.next();
      return true;
    });
    this.plant.on('pointerdown', () => {
      if (this.busy || this.step !== 3) return;
      const name = things[this.list[this.round]!]!;
      this.tweens.add({ targets: this.plant, angle: { from: -8, to: 8 }, duration: 160, yoyo: true, repeat: 3, onComplete: () => this.plant.setAngle(0) });
      this.solved(say(`${name.id}! Tanamanmu tumbuh!`, `${name.en}! Your plant grew!`), 2200);
    });
    this.ctx.say(steps[0]!);
  }

  /** Any tool can be touched; only the one the plant needs works. */
  private use(step: number, tool: Phaser.GameObjects.Image) {
    if (this.busy) return false;
    if (this.step !== step) { if (this.step < 3) this.oops(tool, this.task(this.step)); return false; }
    if (step === 2) {
      sfx.bounce();
      this.sprout.setVisible(false);
      this.plant.setVisible(true).setInteractive({ useHandCursor: true });
      this.next();
      this.tweens.add({ targets: this.plant, scaleX: { from: 0, to: this.plant.scaleX }, scaleY: { from: 0, to: this.plant.scaleY }, duration: 700, ease: 'Back.out' });
      this.tweens.add({ targets: this.sun, angle: 45, duration: 700 });
    }
    return true;
  }
  private next() { this.step++; this.ctx.say(this.task(this.step)); }
  private task(step: number) { return step === 1 && this.margin ? say('Tahan penyiram, lalu lepas saat air sampai di garis hijau!', 'Hold the can, and let go when the water reaches the green zone!') : steps[step]!; }

  /** Older children decide when it is enough: too little can be topped up, too much starts again. */
  private lift() {
    this.pouring = false;
    if (!this.margin || this.step !== 1) return;
    const share = this.water / this.seconds;
    if (share > 1 + this.margin) {
      this.oops(this.can, say('Terlalu banyak air! Akarnya bisa busuk. Coba lagi.', 'Too much water! The roots could rot. Try again.'));
      this.water = 0;
      this.grow();
    } else if (share >= 1 - this.margin) { sfx.pick(); this.next(); }
  }
  private gauge(margin: number) {
    const { x, y, displayWidth: w } = this.pot;
    const [left, wide, tall] = [x - w * 1.05, w * 0.22, w * 1.5];
    const base = y + w * 0.4;
    const full = 1.5; // the bar ends at one and a half times the right amount
    const high = (share: number) => (tall * Math.min(share, full)) / full;
    this.drops.fillStyle(0xffffff).fillRoundedRect(left - 6, base - tall - 6, wide + 12, tall + 12, 10)
      .fillStyle(0x5cc9b0).fillRect(left, base - high(1 + margin), wide, high(1 + margin) - high(1 - margin))
      .fillStyle(0x4a78c4).fillRect(left + wide * 0.25, base - high(this.water / this.seconds), wide * 0.5, high(this.water / this.seconds));
  }

  update(time: number) {
    super.update(time);
    if (!this.drops) return;
    this.drops.clear();
    if (this.margin && this.step === 1) this.gauge(this.margin);
    if (!this.pouring || this.step !== 1) { this.can.setPosition(this.canHome.x, this.canHome.y).setAngle(0); return; }
    const { x, y, displayWidth: w } = this.pot;
    this.can.setPosition(x + w * 0.72, y - w * 1.05).setAngle(-18);
    for (let i = 0; i < 6; i++) this.drops.fillStyle(0x75a8f7).fillCircle(x - w * 0.12 + (i % 3) * w * 0.12, y - w * 0.95 + (((time / 500 + i / 6) % 1) * w * 0.7), w * 0.035);
    this.water += this.game.loop.delta / 1000;
    this.grow();
    if (this.margin) { if (this.water >= this.seconds * 1.5) this.lift(); return; }
    if (this.water >= this.seconds) { this.pouring = false; sfx.pick(); this.next(); }
  }
  private canHome = { x: 0, y: 0 };
  private grow() {
    const s = this.pot.displayWidth * 0.8 * Math.min(1, this.water / this.seconds);
    this.sprout.setVisible(this.water > 0 && this.step < 3).setDisplaySize(s, s);
  }

  protected place({ x, y, w, h }: Box) {
    const pot = Math.min(h * 0.32, w * 0.3);
    const tool = Math.min(h * 0.27, w * 0.25);
    this.ground.clear().fillStyle(0x6cc46a).fillRoundedRect(x, y + h * 0.76, w, h * 0.24 + 6, this.unit * 0.06);
    this.pot.setDisplaySize(pot, pot).setPosition(x + w / 2, y + h * 0.97 - pot / 2);
    const soil = this.pot.y - pot * 0.24;
    this.sprout.setPosition(this.pot.x, soil);
    this.plant.setPosition(this.pot.x, soil).setDisplaySize(pot * 1.6, pot * 1.6);
    this.sun.setDisplaySize(tool, tool).setPosition(x + w - tool * 0.6, y + tool * 0.6);
    this.can.setDisplaySize(tool, tool);
    this.canHome = { x: x + w - tool * 0.6, y: y + h - tool * 0.6 };
    this.seed.setDisplaySize(tool * 0.7, tool * 0.7);
    if (this.seed.visible) this.home(this.seed, x + tool * 0.6, y + h - tool * 0.6);
    this.grow();
  }

  protected nextMove(): Move {
    if (this.step === 0) return { x: this.seed.x, y: this.seed.y, toX: this.pot.x, toY: this.pot.y };
    if (this.step === 1) return { ...this.canHome, hold: this.margin ? Math.max(0, this.seconds - this.water) : this.seconds + 0.5 };
    if (this.step === 2) return { x: this.sun.x, y: this.sun.y };
    return { x: this.plant.x, y: this.plant.y - this.plant.displayHeight * 0.5 };
  }
}
export const garden = run((ctx) => new GardenScene(ctx));
