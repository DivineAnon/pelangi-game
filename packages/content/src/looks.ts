import type { Text } from '@pelangi/game-core';

/** One description drives the 3D model, the 2D face and the mini-game art. */
export interface Look {
  fur: string;
  belly: string;
  inner: string;
  ears: 'pointy' | 'round' | 'big' | 'long' | 'floppy' | 'none';
  tail: 'long' | 'puff' | 'bushy' | 'thick' | 'none';
  scarf: string;
  earColor?: string;
  eyePatch?: string;
  beak?: string;
  mane?: string;
  trunk?: boolean;
  horns?: string;
  antenna?: string;
  comb?: string;
  /** Large nose in this colour, as on a cow. */
  snout?: string;
  shell?: string;
  helmet?: boolean;
  /** Dinosaurs: a row of spikes over the head and back, or a wide collar with a nose horn. */
  spikes?: string;
  frill?: string;
  /** What is worn for work in the city. */
  job?: 'driver' | 'vet';
  /** 2D only: what makes these animals easy to recognise. */
  extra?: 'frog' | 'octopus' | 'dolphin';
}

export interface Avatar { id: string; name: Text; look: Look }

export const avatars: Avatar[] = [
  { id: 'kiko', name: { id: 'Kiko Kucing', en: 'Kiko the Cat' },
    look: { fur: '#FFB45C', belly: '#FFF1DA', inner: '#FF9A9A', ears: 'pointy', tail: 'long', scarf: '#5B8DEF' } },
  { id: 'bobo', name: { id: 'Bobo Beruang', en: 'Bobo the Bear' },
    look: { fur: '#B57B4E', belly: '#F2D6B3', inner: '#E8B48A', ears: 'round', tail: 'puff', scarf: '#FFCB3D' } },
  { id: 'rara', name: { id: 'Rara Rubah', en: 'Rara the Fox' },
    look: { fur: '#F2703D', belly: '#FFF6EC', inner: '#5B3A4E', ears: 'pointy', tail: 'bushy', scarf: '#5CC9B0' } },
  { id: 'pipo', name: { id: 'Pipo Panda', en: 'Pipo the Panda' },
    look: { fur: '#FFFFFF', belly: '#F4F1FA', inner: '#4A4160', ears: 'round', earColor: '#4A4160', eyePatch: '#4A4160', tail: 'puff', scarf: '#F2647C' } },
  { id: 'koko', name: { id: 'Koko Koala', en: 'Koko the Koala' },
    look: { fur: '#9FB0CC', belly: '#EEF2FA', inner: '#FFC4D3', ears: 'big', tail: 'puff', scarf: '#B58AE8' } },
];

export type Habitat = 'farm' | 'forest' | 'sea' | 'ice';

export interface Animal {
  id: string;
  name: Text;
  look: Look;
  habitat: Habitat;
  /** What the voice says; animals with a cry can appear in Animal Sounds. */
  cry?: Text;
}

const S = '#F2647C';
export const animals: Animal[] = [
  { id: 'cow', name: { id: 'Sapi', en: 'Cow' }, habitat: 'farm', cry: { id: 'Moo!', en: 'Moo!' },
    look: { fur: '#FFFFFF', belly: '#FFE3DA', inner: '#FFB3B8', ears: 'floppy', earColor: '#6B5648', eyePatch: '#6B5648', horns: '#EAD9BE', snout: '#FFB9B0', tail: 'long', scarf: S } },
  { id: 'sheep', name: { id: 'Domba', en: 'Sheep' }, habitat: 'farm', cry: { id: 'Mbeek!', en: 'Baa!' },
    look: { fur: '#F2DCC4', belly: '#FFF6EC', inner: '#E8BFA0', ears: 'floppy', mane: '#FFFFFF', tail: 'puff', scarf: S } },
  { id: 'chicken', name: { id: 'Ayam', en: 'Rooster' }, habitat: 'farm', cry: { id: 'Kukuruyuk!', en: 'Cock-a-doodle-doo!' },
    look: { fur: '#FFF9EE', belly: '#FFFFFF', inner: '#FFFFFF', ears: 'none', beak: '#FFB84D', comb: '#F0505F', tail: 'bushy', scarf: S } },
  { id: 'cat', name: { id: 'Kucing', en: 'Cat' }, habitat: 'farm', cry: { id: 'Meong!', en: 'Meow!' },
    look: { fur: '#C9C3D9', belly: '#FFFFFF', inner: '#FFB3C4', ears: 'pointy', tail: 'long', scarf: S } },
  { id: 'dog', name: { id: 'Anjing', en: 'Dog' }, habitat: 'farm', cry: { id: 'Guk guk!', en: 'Woof woof!' },
    look: { fur: '#E8B97E', belly: '#FFF3E0', inner: '#B07C48', ears: 'floppy', earColor: '#B07C48', tail: 'long', scarf: S } },
  { id: 'duck', name: { id: 'Bebek', en: 'Duck' }, habitat: 'farm', cry: { id: 'Kwek kwek!', en: 'Quack quack!' },
    look: { fur: '#FFD93D', belly: '#FFF0A8', inner: '#FFD93D', ears: 'none', beak: '#FF9A4D', tail: 'puff', scarf: S } },
  { id: 'lion', name: { id: 'Singa', en: 'Lion' }, habitat: 'forest', cry: { id: 'Aum!', en: 'Roar!' },
    look: { fur: '#FFC766', belly: '#FFF1DA', inner: '#F0A060', ears: 'round', mane: '#D9782E', tail: 'long', scarf: S } },
  { id: 'elephant', name: { id: 'Gajah', en: 'Elephant' }, habitat: 'forest', cry: { id: 'Tuuut!', en: 'Pawoo!' },
    look: { fur: '#A9B8D4', belly: '#D5DEEF', inner: '#FFC4D3', ears: 'big', trunk: true, tail: 'long', scarf: S } },
  { id: 'monkey', name: { id: 'Monyet', en: 'Monkey' }, habitat: 'forest', cry: { id: 'Uu aa aa!', en: 'Ooh ooh ah ah!' },
    look: { fur: '#9A6A45', belly: '#F2D0A8', inner: '#F2D0A8', ears: 'big', eyePatch: '#F2D0A8', tail: 'long', scarf: S } },
  { id: 'frog', name: { id: 'Katak', en: 'Frog' }, habitat: 'forest', cry: { id: 'Kung kong!', en: 'Ribbit!' },
    look: { fur: '#7BC96F', belly: '#E3F6C9', inner: '#7BC96F', ears: 'none', tail: 'none', scarf: S, extra: 'frog' } },
  { id: 'turtle', name: { id: 'Penyu', en: 'Turtle' }, habitat: 'sea',
    look: { fur: '#8FD18A', belly: '#F6EFC0', inner: '#8FD18A', ears: 'none', shell: '#4E9A78', tail: 'puff', scarf: S } },
  { id: 'dolphin', name: { id: 'Lumba-lumba', en: 'Dolphin' }, habitat: 'sea',
    look: { fur: '#6FA8E8', belly: '#EAF4FF', inner: '#6FA8E8', ears: 'none', beak: '#5B93D6', tail: 'long', scarf: S, extra: 'dolphin' } },
  { id: 'octopus', name: { id: 'Gurita', en: 'Octopus' }, habitat: 'sea',
    look: { fur: '#F28AA8', belly: '#FFD9E3', inner: '#F28AA8', ears: 'none', tail: 'none', scarf: '#75A8F7', extra: 'octopus' } },
  { id: 'penguin', name: { id: 'Penguin', en: 'Penguin' }, habitat: 'ice',
    look: { fur: '#4A5578', belly: '#FFFFFF', inner: '#4A5578', ears: 'none', eyePatch: '#FFFFFF', beak: '#FFB84D', tail: 'none', scarf: S } },
  { id: 'polar-bear', name: { id: 'Beruang kutub', en: 'Polar bear' }, habitat: 'ice',
    look: { fur: '#F7FBFF', belly: '#DDEBF7', inner: '#BBD3E8', ears: 'round', tail: 'puff', scarf: '#5B8DEF' } },
  { id: 'seal', name: { id: 'Anjing laut', en: 'Seal' }, habitat: 'ice',
    look: { fur: '#8794AD', belly: '#DCE3EE', inner: '#8794AD', ears: 'none', snout: '#C4CDDC', tail: 'none', scarf: S } },
];
