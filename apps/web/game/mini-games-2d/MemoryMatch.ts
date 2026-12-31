import { animalById, cardSets, things, ui } from '@pelangi/content';
import { isOlder, memoryPairs, shuffle } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx, speak } from '@/services/audio';
import { GameScene, run, type Box, type Move } from './GameScene';
import type { MiniGameContext } from './registry';

interface Card { box: Phaser.GameObjects.Container; paint: Phaser.GameObjects.Graphics; face: Phaser.GameObjects.Image; back: Phaser.GameObjects.Image; id: string; open: boolean; matched: boolean }

class MemoryScene extends GameScene {
  art: Record<string, string>;
  private pairs: number;
  private set: string[];
  private cards: Card[] = [];
  private first: Card | null = null;
  private mistakes = 0;
  private side = 100;

  constructor(ctx: MiniGameContext) {
    super(ctx, 2);
    const own = cardSets[ctx.theme]!;
    const wanted = memoryPairs(ctx.age, ctx.level);
    // Big boards borrow cards from the other sets.
    const more = isOlder(ctx.age) ? shuffle(Object.values(cardSets).flat().filter((id) => !own.includes(id))).slice(0, Math.max(0, wanted - own.length)) : [];
    const set = this.set = [...own, ...more];
    this.pairs = Math.min(wanted, set.length);
    this.art = Object.fromEntries(set.map((id) => [id, id]));
  }

  protected setup() {
    const chosen = shuffle(this.set).slice(0, this.pairs);
    this.first = null;
    this.mistakes = 0;
    this.cards = shuffle([...chosen, ...chosen]).map((id) => {
      const paint = this.add.graphics();
      const face = this.add.image(0, 0, id).setVisible(false);
      const back = this.add.image(0, 0, 'ui-star').setAlpha(0.55);
      const card: Card = { paint, face, back, id, open: false, matched: false, box: this.keep(this.add.container(0, 0, [paint, back, face])) };
      card.box.on('pointerdown', () => this.tap(card));
      return card;
    });
    this.ctx.say(ui.memoryIntro);
  }

  protected place(box: Box) {
    const { spots, size } = this.grid(this.cards.length, box);
    this.side = Math.min(size * 0.9, this.unit * 0.36);
    this.cards.forEach((c, i) => {
      c.box.setPosition(spots[i]!.x, spots[i]!.y).setScale(1).setSize(this.side, this.side).setInteractive({ useHandCursor: true });
      c.face.setDisplaySize(this.side * 0.8, this.side * 0.8);
      c.back.setDisplaySize(this.side * 0.5, this.side * 0.5);
      this.show(c);
    });
  }

  private show(c: Card) {
    const s = this.side;
    const [front, edge] = c.matched ? [0xe3f8d9, 0x8ed66b] : c.open ? [0xffffff, 0xb9c6e4] : [0xb58ae8, 0x855cba];
    c.paint.clear().fillStyle(edge).fillRoundedRect(-s / 2, -s / 2 + s * 0.05, s, s, s * 0.16).fillStyle(front).fillRoundedRect(-s / 2, -s / 2, s, s, s * 0.16);
    c.face.setVisible(c.open);
    c.back.setVisible(!c.open);
  }
  private turn(c: Card, open: boolean) {
    c.open = open;
    this.tweens.add({ targets: c.box, scaleX: 0, duration: 110, onComplete: () => { this.show(c); this.tweens.add({ targets: c.box, scaleX: 1, duration: 130 }); } });
  }

  private tap(card: Card) {
    if (this.busy || card.open) return;
    sfx.tap();
    speak(things[card.id] ?? animalById.get(card.id.slice(7))!.name, this.ctx.lang);
    this.turn(card, true);
    const first = this.first;
    if (!first) { this.first = card; return; }
    this.first = null;
    if (first.id === card.id) {
      first.matched = card.matched = true;
      this.time.delayedCall(280, () => { this.show(first); this.show(card); });
      if (this.cards.every((c) => c.matched)) this.solved(); else sfx.bounce();
      return;
    }
    // Looking is part of the game, so a few different cards are normal.
    if (++this.mistakes > this.pairs) this.missed = true;
    this.busy = true;
    this.time.delayedCall(1100, () => { this.turn(first, false); this.turn(card, false); this.busy = false; });
  }

  protected nextMove(): Move | null {
    const target = this.first ? this.cards.find((c) => !c.open && c.id === this.first!.id) : this.cards.find((c) => !c.open);
    return target ? { x: target.box.x, y: target.box.y } : null;
  }
}
export const memoryMatch = run((ctx) => new MemoryScene(ctx));
