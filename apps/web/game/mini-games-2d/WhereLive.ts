import { animals, habitatClues, habitatNames, ui, type Animal, type Habitat } from '@pelangi/content';
import { habitatChoices, isOlder, shuffle } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { GameScene, run, say, type Box, type Move } from './GameScene';
import type { Text } from '@pelangi/game-core';
import type { MiniGameContext } from './registry';

const habitats: Habitat[] = ['farm', 'forest', 'sea', 'ice'];
interface Place { art: Phaser.GameObjects.Image; frame: Phaser.GameObjects.Graphics; id: Habitat }

/** Drag the animal home, or tap its home. */
class LiveScene extends GameScene {
  art: Record<string, string>;
  private list: { animal: Animal; options: Habitat[]; clue?: Text }[];
  private places: Place[] = [];
  private animal!: Phaser.GameObjects.Image;
  private arrived: Place | null = null;

  constructor(ctx: MiniGameContext) {
    super(ctx, 4);
    // One animal from every habitat, so the round is not always the same place.
    this.list = shuffle(habitats).map((home) => ({
      animal: shuffle(animals.filter((a) => a.habitat === home))[0]!,
      options: shuffle([home, ...shuffle(habitats.filter((h) => h !== home)).slice(0, habitatChoices(ctx.age) - 1)]),
      clue: isOlder(ctx.age) ? shuffle(habitatClues[home][ctx.age])[0]! : undefined,
    }));
    this.art = { ...Object.fromEntries(habitats.map((h) => [h, `habitat:${h}`])), ...Object.fromEntries(this.list.map(({ animal: a }) => [a.id, `animal:${a.id}`])) };
  }
  private get question() { return this.list[this.round]!; }

  protected setup() {
    const { animal, options, clue } = this.question;
    this.arrived = null;
    this.places = options.map((id) => {
      const place: Place = { id, frame: this.keep(this.add.graphics()), art: this.pic(id).setInteractive({ useHandCursor: true }) };
      place.art.on('pointerdown', () => { if (!this.busy) this.choose(place); });
      return place;
    });
    this.animal = this.draggable(this.pic(animal.id), (x, y) => {
      const place = this.places.find(({ art }) => Math.abs(art.x - x) < art.displayWidth * 0.56 && Math.abs(art.y - y) < art.displayHeight * 0.56);
      return !!place && this.choose(place);
    });
    if (clue) this.animal.setTintFill(0x3b2a63); // only a shadow: the clue says where it belongs
    this.ctx.say(clue ?? (this.round ? say(`Di mana rumah ${animal.name.id.toLowerCase()}?`, `Where does the ${animal.name.en.toLowerCase()} live?`) : ui.liveIntro));
  }

  protected place({ x, y, w, h }: Box) {
    const wide = w > h * 1.3;
    const me = wide ? Math.min(h * 0.42, w * 0.24) : Math.min(h * 0.26, w * 0.4);
    const area = wide && this.places.length < 4 ? { x, y, w, h: h - me * 1.1 } : wide ? { x: x + me * 1.2, y, w: w - me * 1.2, h } : { x, y, w, h: h - me * 1.15 };
    const { spots, size } = this.grid(this.places.length, area);
    const s = size * 0.9;
    this.places.forEach((p, i) => {
      p.art.setPosition(spots[i]!.x, spots[i]!.y).setDisplaySize(s, s);
      this.panel(p.frame, { x: spots[i]!.x - s / 2 - 8, y: spots[i]!.y - s / 2 - 8, w: s + 16, h: s + 16 }, 0xffffff, 0xb9c6e4);
    });
    this.animal.setDisplaySize(me, me);
    if (this.arrived) this.animal.setPosition(this.arrived.art.x, this.arrived.art.y);
    else if (wide && this.places.length === 4) this.home(this.animal, x + me * 0.55, y + h / 2);
    else this.home(this.animal, x + w / 2, y + h - me * 0.5);
  }

  private choose(place: Place) {
    const { animal } = this.question;
    const n = animal.name;
    const h = habitatNames[place.id]!;
    if (place.id !== animal.habitat) { this.oops(place.art, say(`Itu ${h.id.toLowerCase()}. Coba yang lain, ya!`, `That is the ${h.en.toLowerCase()}. Try another one!`)); return false; }
    this.arrived = place;
    this.animal.clearTint().disableInteractive().setPosition(place.art.x, place.art.y);
    this.tweens.add({ targets: this.animal, y: place.art.y - this.animal.displayHeight * 0.2, duration: 200, yoyo: true, repeat: 2, ease: 'Quad.out' });
    this.solved(say(`${n.id} tinggal di ${h.id.toLowerCase()}!`, `The ${n.en.toLowerCase()} lives in the ${h.en.toLowerCase()}!`), 2400);
    return true;
  }

  protected nextMove(): Move {
    const { art } = this.places.find((p) => p.id === this.question.animal.habitat)!;
    return { x: this.animal.x, y: this.animal.y, toX: art.x, toY: art.y };
  }
}
export const whereLive = run((ctx) => new LiveScene(ctx));
