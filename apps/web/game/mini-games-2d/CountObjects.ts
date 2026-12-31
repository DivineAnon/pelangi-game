import { things, ui } from '@pelangi/content';
import { makeCountRounds, type CountRound, type Text } from '@pelangi/game-core';
import type Phaser from 'phaser';
import { sfx, speak } from '@/services/audio';
import { ChoiceScene } from './ChoiceScene';
import { INK, run, say, type Box } from './GameScene';
import type { MiniGameContext } from './registry';

interface Item { box: Phaser.GameObjects.Container; art: Phaser.GameObjects.Image; badge: Phaser.GameObjects.Text; counted: boolean }

class CountScene extends ChoiceScene {
  art: Record<string, string>;
  protected boardColors: [number, number] = [0xb57b4e, 0x8a5a3c];
  private list: CountRound[];
  private items: Item[] = [];
  private plus?: Phaser.GameObjects.Text;
  private plates!: Phaser.GameObjects.Graphics;
  private counted = 0;

  constructor(ctx: MiniGameContext) {
    super(ctx, 3);
    this.art = { item: ctx.theme };
    this.list = makeCountRounds(ctx.age, ctx.level, this.rounds, ctx.first);
  }

  private get question() { return this.list[this.round]!; }
  protected options() { return this.question.options.map(String); }
  protected correct() { return this.question.options.indexOf(this.question.target); }

  protected ask() {
    const { target, parts, groups, split } = this.question;
    this.counted = 0;
    this.plates = this.keep(this.add.graphics());
    const total = groups ? groups.reduce((a, b) => a + b, 0) : split ? target * split.boxes + split.rest : target;
    this.plus = parts && this.keep(this.text('+', '#FFFFFF'));
    this.items = Array.from({ length: total }, () => {
      const art = this.add.image(0, 0, 'item');
      const badge = this.add.text(0, 0, '', { fontFamily: this.font, fontStyle: '800', color: INK, stroke: '#ffffff', strokeThickness: 14 }).setOrigin(0.5).setPadding(12).setVisible(false);
      const item: Item = { art, badge, counted: false, box: this.keep(this.add.container(0, 0, [art, badge])) };
      art.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!this.busy) this.count(item); });
      return item;
    });
    const name = things[this.ctx.theme]!;
    this.ctx.say(groups || split ? this.task(groups, split) : parts ? say(`${parts[0]} tambah ${parts[1]}, jadi berapa?`, `What is ${parts[0]} plus ${parts[1]}?`)
      : this.round ? say(`Ada berapa ${name.id.toLowerCase()}?`, 'How many are there?') : ui.countIntro);
    this.popped = false;
  }

  private task(groups: CountRound['groups'], split: CountRound['split']): Text {
    if (split) return say(`Ada ${this.items.length} benda. Bagi rata ke ${split.boxes} kotak, sisa ${split.rest}. Berapa isi tiap kotak?`, `There are ${this.items.length} things. Share them over ${split.boxes} boxes, ${split.rest} left over. How many in each box?`);
    const each = groups![0]!;
    const last = groups!.at(-1)!;
    return last === each ? say(`${groups!.length} kelompok, masing-masing ${each}. Berapa semuanya?`, `${groups!.length} groups of ${each}. How many in all?`)
      : say(`${groups!.length - 1} kelompok berisi ${each}, lalu tambah ${last}. Berapa semuanya?`, `${groups!.length - 1} groups of ${each}, and ${last} more. How many in all?`);
  }

  private popped = false;
  protected placeQuestion(box: Box) {
    const pad = this.unit * 0.03;
    const inside = { x: box.x + pad, y: box.y + pad, w: box.w - pad * 2, h: box.h - pad * 2 };
    const { parts, groups } = this.question;
    this.plates.clear();
    const put = (items: Item[], area: Box) => {
      const { spots, size } = this.grid(items.length, area);
      items.forEach((item, i) => {
        const s = Math.min(size * 0.86, this.unit * 0.34);
        item.box.setPosition(spots[i]!.x, spots[i]!.y).setScale(1);
        item.art.setDisplaySize(s, s);
        item.badge.setFontSize(s * 0.5);
      });
    };
    if (groups) {
      const { spots, size } = this.grid(groups.length, inside);
      let from = 0;
      groups.forEach((n, i) => {
        const s = size * 0.92;
        const at = { x: spots[i]!.x - s / 2, y: spots[i]!.y - s / 2, w: s, h: s };
        this.plates.fillStyle(0xffffff, 0.22).fillRoundedRect(at.x, at.y, s, s, s * 0.14);
        put(this.items.slice(from, from += n), { x: at.x + s * 0.05, y: at.y + s * 0.05, w: s * 0.9, h: s * 0.9 });
      });
    } else if (parts) {
      const across = inside.w > inside.h;
      const gap = this.unit * 0.12;
      const first = across ? { ...inside, w: (inside.w - gap) / 2 } : { ...inside, h: (inside.h - gap) / 2 };
      put(this.items.slice(0, parts[0]), first);
      put(this.items.slice(parts[0]), across ? { ...first, x: first.x + first.w + gap } : { ...first, y: first.y + first.h + gap });
      this.plus!.setPosition(box.x + box.w / 2, box.y + box.h / 2).setFontSize(gap * 1.3);
    } else put(this.items, inside);
    if (!this.popped) { this.popped = true; this.popIn(this.items.map((i) => i.box), 40); }
  }

  private count(item: Item) {
    if (item.counted) return;
    item.counted = true;
    item.badge.setText(String(++this.counted)).setVisible(true);
    sfx.bounce();
    speak(String(this.counted), this.ctx.lang);
    this.tweens.add({ targets: item.box, scale: 1.22, duration: 130, yoyo: true });
  }

  protected right(): Text | undefined {
    const { parts, target } = this.question;
    return parts && say(`Hebat! ${parts[0]} tambah ${parts[1]} jadi ${target}!`, `Great! ${parts[0]} plus ${parts[1]} is ${target}!`);
  }

  /** The friend counts along, then the child tries again. */
  protected wrong(i: number) {
    const { groups, split } = this.question;
    if (groups || split) {
      const each = groups?.[0];
      this.oops(this.choices[i]!.box, split ? say(`Kurangi sisanya dulu, lalu bagi ${split.boxes}.`, `Take away what is left over, then divide by ${split.boxes}.`)
        : say(`Hitung kelompok yang berisi ${each} dulu, pakai perkalian.`, `Multiply the groups of ${each} first.`));
      return;
    }
    this.oops(this.choices[i]!.box, ui.countHint);
    this.busy = true;
    this.items.forEach((it) => { it.counted = false; it.badge.setVisible(false); });
    this.counted = 0;
    this.items.forEach((item, n) => this.time.delayedCall(1800 + n * 620, () => this.count(item)));
    this.time.delayedCall(1900 + this.items.length * 620, () => { this.busy = false; this.pointAtAnswer(); });
  }
}
export const countObjects = run((ctx) => new CountScene(ctx));
