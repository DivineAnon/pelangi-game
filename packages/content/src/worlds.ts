import type { Obstacle, QuestDef, Text, Vec2 } from '@pelangi/game-core';
import type { Look } from './looks.ts';

/** Name is spoken when the child taps the object. Radius 0 means it can be walked through. */
export const propKinds = {
  house: { name: { id: 'Rumah', en: 'House' }, radius: 2.2 },
  school: { name: { id: 'Sekolah', en: 'School' }, radius: 3 },
  tree: { name: { id: 'Pohon', en: 'Tree' }, radius: 0.6 },
  bush: { name: { id: 'Semak', en: 'Bush' }, radius: 0.7 },
  pond: { name: { id: 'Kolam bebek', en: 'Duck pond' }, radius: 3.2 },
  garden: { name: { id: 'Kebun', en: 'Garden' }, radius: 0 },
  car: { name: { id: 'Mobil', en: 'Car' }, radius: 1.4 },
  flowers: { name: { id: 'Bunga', en: 'Flowers' }, radius: 0 },
  bench: { name: { id: 'Bangku', en: 'Bench' }, radius: 0.9 },
  pine: { name: { id: 'Pohon cemara', en: 'Pine tree' }, radius: 0.7 },
  mushroom: { name: { id: 'Jamur raksasa', en: 'Giant mushroom' }, radius: 0.8 },
  log: { name: { id: 'Batang kayu', en: 'Log' }, radius: 1 },
  rock: { name: { id: 'Batu', en: 'Rock' }, radius: 0.9 },
  treehouse: { name: { id: 'Rumah pohon', en: 'Tree house' }, radius: 1.5 },
  tent: { name: { id: 'Tenda', en: 'Tent' }, radius: 1.8 },
  coral: { name: { id: 'Terumbu karang', en: 'Coral' }, radius: 0.8 },
  seaweed: { name: { id: 'Rumput laut', en: 'Seaweed' }, radius: 0.4 },
  clam: { name: { id: 'Kerang raksasa', en: 'Giant clam' }, radius: 1.1 },
  ship: { name: { id: 'Kapal karam', en: 'Sunken ship' }, radius: 2.8 },
  chest: { name: { id: 'Peti harta', en: 'Treasure chest' }, radius: 1 },
  rocket: { name: { id: 'Roket', en: 'Rocket' }, radius: 1.5 },
  planet: { name: { id: 'Planet bercincin', en: 'Planet with a ring' }, radius: 1.3 },
  crater: { name: { id: 'Kawah', en: 'Crater' }, radius: 0 },
  dome: { name: { id: 'Rumah antariksa', en: 'Space home' }, radius: 2.3 },
  crystals: { name: { id: 'Kristal', en: 'Crystals' }, radius: 0.8 },
  satellite: { name: { id: 'Satelit', en: 'Satellite' }, radius: 0.9 },
  pencil: { name: { id: 'Pensil raksasa', en: 'Giant pencil' }, radius: 0.6 },
  paintpot: { name: { id: 'Ember cat', en: 'Paint pot' }, radius: 1 },
  easel: { name: { id: 'Lukisan', en: 'Painting' }, radius: 1 },
  drum: { name: { id: 'Drum besar', en: 'Big drum' }, radius: 1.3 },
  piano: { name: { id: 'Piano', en: 'Piano' }, radius: 1.7 },
  puddle: { name: { id: 'Genangan cat', en: 'Paint puddle' }, radius: 0 },
  castle: { name: { id: 'Istana', en: 'Castle' }, radius: 4 },
  tower: { name: { id: 'Menara', en: 'Tower' }, radius: 1.4 },
  books: { name: { id: 'Tumpukan buku', en: 'Stack of books' }, radius: 1.1 },
  blocks: { name: { id: 'Kubus huruf', en: 'Letter blocks' }, radius: 1.2 },
  fountain: { name: { id: 'Air mancur', en: 'Fountain' }, radius: 1.9 },
  globe: { name: { id: 'Bola dunia', en: 'Globe' }, radius: 1.1 },
} satisfies Record<string, { name: Text; radius: number }>;

export type PropKind = keyof typeof propKinds;

export interface PropDef extends Vec2 {
  kind: PropKind;
  /** Rotation around the vertical axis, in radians. */
  turn?: number;
  color?: string;
  scale?: number;
}

export interface NpcDef extends Vec2 { id: string; name: Text; look: Look; voicePitch: number; turn?: number }

export interface WorldDef {
  id: string;
  name: Text;
  radius: number;
  spawn: Vec2;
  /** `sky` is a CSS gradient behind the scene; `fog` should match its horizon. */
  colors: { grass: string; edge: string; path: string; water: string; sky: string; fog: string };
  backdrop: 'rainbow' | 'bubbles' | 'stars';
  paths: { from: Vec2; to: Vec2 }[];
  props: PropDef[];
  npcs: NpcDef[];
  quests: QuestDef[];
}

export function worldObstacles(world: WorldDef): Obstacle[] {
  return [
    ...world.props.map((p) => ({ x: p.x, z: p.z, r: propKinds[p.kind].radius * (p.scale ?? 1) })).filter((o) => o.r > 0),
    ...world.npcs.map((n) => ({ x: n.x, z: n.z, r: 0.8 })),
  ];
}

type P = [kind: PropKind, x: number, z: number, more?: Partial<PropDef>];
const props = (...list: P[]): PropDef[] => list.map(([kind, x, z, more]) => ({ kind, x, z, ...more }));
const roads = (...ends: [number, number][]) => ends.map(([x, z]) => ({ from: { x: 0, z: 0 }, to: { x, z } }));
const t = (id: string, en: string): Text => ({ id, en });

/** What the friend says when everything is found, per mini-game. */
const invite: Record<string, Text> = {
  'count-objects': t('Hore, terima kasih! Ayo kita hitung bersama!', "Yay, thank you! Let's count them together!"),
  'shape-matcher': t('Hore! Sekarang ayo cocokkan bentuk!', "Yay! Now let's match some shapes!"),
  alphabet: t('Terima kasih! Ayo bermain huruf!', "Thank you! Let's play with letters!"),
  'animal-sounds': t('Terima kasih! Dengar, suara siapa itu?', 'Thank you! Listen, who is that?'),
  'memory-match': t('Hore! Ayo cari kartu yang sama!', "Yay! Let's find the matching cards!"),
  coloring: t('Asyik! Ayo kita mewarnai!', "Lovely! Let's do some coloring!"),
  puzzle: t('Hebat! Ayo susun gambarnya!', "Great! Let's put the picture together!"),
  music: t('Hore! Ayo kita bermain musik!', "Yay! Let's make music!"),
  'where-live': t('Terima kasih! Bantu hewan pulang, yuk!', "Thank you! Let's help the animals go home!"),
  garden: t('Terima kasih! Ayo kita berkebun!', "Thank you! Let's do some gardening!"),
};

function quest(id: string, npcId: string, title: Text, ask: Text[], item: string, spots: [number, number][],
  code: string, theme: string, sticker: string, animal?: string): QuestDef {
  return {
    id, npcId, title, item, spots: spots.map(([x, z]) => ({ x, z })), miniGame: { code, theme },
    reward: { coins: 5, sticker, animal },
    lines: {
      intro: ask,
      reminder: [t('Ikuti panah kuning, ya!', 'Follow the yellow arrow!')],
      found: [invite[code]!],
      thanks: [t('Terima kasih, teman! Mau main lagi?', 'Thank you, friend! Want to play again?')],
    },
  };
}

export const worlds: WorldDef[] = [
  {
    id: 'happy-village', name: t('Desa Ceria', 'Happy Village'), radius: 19, spawn: { x: 0, z: 7 }, backdrop: 'rainbow',
    colors: { grass: '#8ED66B', edge: '#E9C27E', path: '#F6DDA4', water: '#6CC5F2', sky: 'linear-gradient(#8fd0ff, #d9f1ff 62%, #fff3d6)', fog: '#CDEBFF' },
    paths: [{ from: { x: 0, z: 0 }, to: { x: 0, z: 14 } }, ...roads([-8, -5], [1, -10], [9, -6], [-10, 5], [9, 4])],
    props: props(
      ['house', -9.5, -7, { turn: 0.7, color: '#F2647C' }], ['house', -2.6, -12.5, { turn: 0.15, color: '#5B8DEF' }], ['house', 4, -13, { turn: -0.15, color: '#B58AE8' }],
      ['school', 11.5, -8, { turn: -0.7, color: '#FFB84D' }], ['pond', 11.5, 5], ['garden', -11, 6], ['car', 4.6, -5.6, { turn: 0.6, color: '#F2647C' }],
      ['bench', -4.6, 2.4, { turn: 0.9 }], ['bench', 4.8, 4.4, { turn: -0.9 }],
      ['flowers', -3.4, -5], ['flowers', 3.4, 9.5], ['flowers', -4.2, 9], ['flowers', 7.4, -1.6], ['flowers', 8, 11.4],
      ['bush', -6.6, -10.6], ['bush', 7.8, -12], ['bush', 15.6, -3], ['bush', -14.8, 1.6],
      ['tree', -14.5, -5], ['tree', -13, -10.5, { scale: 1.2 }], ['tree', -7.6, -15], ['tree', 0.8, -17, { scale: 1.2 }], ['tree', 9.4, -14.6], ['tree', 16.6, -6.4],
      ['tree', 17, 1, { scale: 1.15 }], ['tree', 15, 10], ['tree', 5.6, 15.4], ['tree', -5.8, 15.6, { scale: 1.1 }], ['tree', -12.6, 12], ['tree', -17, 5.4],
    ),
    npcs: [
      { id: 'cici', x: 3, z: 0, turn: 0.1, voicePitch: 1.5, name: t('Cici Kelinci', 'Cici the Bunny'),
        look: { fur: '#FFF7F2', belly: '#FFFFFF', inner: '#FFB3C4', ears: 'long', tail: 'puff', scarf: '#F2647C' } },
      { id: 'dodo', x: -6.4, z: -1.6, turn: 0.5, voicePitch: 0.95, name: t('Dodo Anjing', 'Dodo the Dog'),
        look: { fur: '#E8B97E', belly: '#FFF3E0', inner: '#B07C48', ears: 'floppy', earColor: '#B07C48', tail: 'long', scarf: '#5B8DEF' } },
    ],
    quests: [
      { id: 'three-carrots', npcId: 'cici', title: t('Tiga wortel Cici', "Cici's three carrots"), item: 'carrot',
        spots: [{ x: -9.4, z: 3 }, { x: 13.4, z: -0.6 }, { x: 0.8, z: 13 }], miniGame: { code: 'count-objects', theme: 'carrot' }, reward: { coins: 5, sticker: 'carrot' },
        lines: {
          intro: [t('Halo! Aku Cici.', "Hi! I'm Cici."), t('Wortelku hilang! Tolong cari tiga wortel, ya?', 'My carrots are lost! Can you find three carrots?')],
          reminder: [t('Ikuti panah kuning. Wortelnya menunggu!', 'Follow the yellow arrow. The carrots are waiting!')],
          found: [t('Hore, wortelku! Ayo kita hitung bersama!', "Yay, my carrots! Let's count them together!")],
          thanks: [t('Terima kasih, teman! Mau hitung wortel lagi?', 'Thank you, friend! Want to count carrots again?')],
        } },
      quest('dodo-balls', 'dodo', t('Bola Dodo', "Dodo's balls"), [t('Guk! Aku Dodo. Bolaku menggelinding pergi!', "Woof! I'm Dodo. My balls rolled away!")], 'ball', [[-3, 11.4], [6.6, -9.4], [8, 9]], 'shape-matcher', 'shapes', 'ball', 'dog'),
      quest('cici-flowers', 'cici', t('Kebun bunga', 'Flower garden'), [t('Aku mau membuat kebun. Cari tiga bunga, yuk!', "I'm making a garden. Let's find three flowers!")], 'flower', [[-13, -2], [3, 12], [14, -4.8]], 'garden', 'flowers', 'flower', 'duck'),
      quest('dodo-books', 'dodo', t('Buku sekolah', 'School books'), [t('Ayo ke sekolah! Tolong cari empat buku.', "Let's go to school! Please find four books.")], 'book', [[8, -4.6], [-7, 9], [13.6, -11.6], [1, -9]], 'alphabet', 'letters', 'book', 'cat'),
      quest('village-picture', 'dodo', t('Gambar desa', 'Village picture'), [t('Aku punya gambar desa kita. Susun bersama, yuk!', "I have a picture of our village. Let's build it!")], 'house', [], 'puzzle', 'village', 'house', 'cow'),
    ],
  },
  {
    id: 'animal-forest', name: t('Hutan Hewan', 'Animal Forest'), radius: 19, spawn: { x: 0, z: 8 }, backdrop: 'rainbow',
    colors: { grass: '#6FC265', edge: '#A97B4F', path: '#D9BC8A', water: '#5DB8E0', sky: 'linear-gradient(#7fc9d9, #d3f2d8 62%, #f7f3cf)', fog: '#CDEDD6' },
    paths: roads([0, 13], [-9, -4], [8, -7], [11, 5], [-9, 7]),
    props: props(
      ['treehouse', -10, -7, { turn: 0.6 }], ['tent', 9.6, -9, { turn: -0.6, color: '#FF9A4D' }], ['pond', 11.6, 6.6],
      ['mushroom', -4.4, -7.4], ['mushroom', 5, 9.4, { scale: 0.8 }], ['mushroom', -14, 4, { scale: 1.2 }], ['mushroom', 3.6, -10.6],
      ['log', 5.6, -3.6, { turn: 0.5 }], ['log', -5.4, 5.4, { turn: -0.7 }], ['rock', -8.6, 11], ['rock', 14.6, -2.4], ['rock', -1.2, -13.4],
      ['flowers', -3, 9.6], ['flowers', 7.6, 1.2], ['flowers', -9.4, 1.4], ['bush', 2.4, -7.4], ['bush', -12, -1], ['bush', 9.4, 12.4],
      ['pine', -15, -8, { scale: 1.2 }], ['pine', -7, -13.4], ['pine', 1.6, -16.6, { scale: 1.3 }], ['pine', 6.6, -14.6], ['pine', 13.6, -12, { scale: 1.2 }], ['pine', 17, -6],
      ['pine', 17.4, 1.6], ['pine', 14.4, 11.8], ['pine', -13.4, 9.6, { scale: 1.1 }], ['pine', -17, 0], ['pine', -7, 16],
      ['tree', -11.4, -12.6], ['tree', 4, 15.8], ['tree', -17, 6], ['tree', 9.6, -4.2],
    ),
    npcs: [
      { id: 'lala', x: 3, z: 1, voicePitch: 1.05, name: t('Lala Singa', 'Lala the Lion'),
        look: { fur: '#FFC766', belly: '#FFF1DA', inner: '#F0A060', ears: 'round', mane: '#D9782E', tail: 'long', scarf: '#5CC9B0' } },
      { id: 'gaga', x: -6, z: -2.4, turn: 0.5, voicePitch: 0.7, name: t('Gaga Gajah', 'Gaga the Elephant'),
        look: { fur: '#A9B8D4', belly: '#D5DEEF', inner: '#FFC4D3', ears: 'big', trunk: true, tail: 'long', scarf: '#FFCB3D' } },
    ],
    quests: [
      quest('forest-leaves', 'lala', t('Daun ajaib', 'Magic leaves'), [t('Aum! Aku Lala. Jangan takut, aku baik!', "Roar! I'm Lala. Don't worry, I'm friendly!"), t('Cari tiga daun ajaib, yuk!', "Let's find three magic leaves!")], 'leaf', [[-7, 8], [13, -5], [-2, -10]], 'animal-sounds', 'forest', 'leaf', 'lion'),
      quest('gaga-bananas', 'gaga', t('Pisang Gaga', "Gaga's bananas"), [t('Aku Gaga. Perutku lapar! Cari empat pisang, ya?', "I'm Gaga. My tummy is hungry! Find four bananas?")], 'banana', [[7, 7], [-13, 6.8], [6, -11.4], [0.6, 13]], 'count-objects', 'banana', 'banana', 'elephant'),
      quest('forest-honey', 'lala', t('Madu manis', 'Sweet honey'), [t('Lebah memberi kita madu. Ambil tiga, yuk!', "The bees gave us honey. Let's fetch three!")], 'honey', [[-7.4, -10], [12, 1.6], [7.4, 14]], 'memory-match', 'animals', 'honey', 'monkey'),
      quest('forest-homes', 'gaga', t('Pulang ke rumah', 'Going home'), [t('Cari empat jamur untuk penanda jalan!', 'Find four mushrooms to mark the way!')], 'mushroom', [[-11.4, 3.6], [11.4, -5.6], [2.4, 11.4], [-5, -10.6]], 'where-live', 'habitats', 'mushroom', 'frog'),
      quest('forest-acorns', 'lala', t('Menanam pohon', 'Planting trees'), [t('Ayo buat hutan makin hijau. Cari tiga biji!', "Let's make the forest greener. Find three acorns!")], 'acorn', [[-15, 2], [10, 2.4], [-3, 14]], 'garden', 'forest', 'acorn', 'sheep'),
    ],
  },
  {
    id: 'ocean-kingdom', name: t('Kerajaan Laut', 'Ocean Kingdom'), radius: 19, spawn: { x: 0, z: 8 }, backdrop: 'bubbles',
    colors: { grass: '#F3DDA0', edge: '#D9B873', path: '#FFF0C9', water: '#3E8FCB', sky: 'linear-gradient(#2f86c9, #7fd0ee 60%, #bdeff2)', fog: '#7CCBE8' },
    paths: roads([0, 13], [-9, -6], [9, -5], [-10, 6], [9, 7]),
    props: props(
      ['ship', -9.6, -9, { turn: 0.5 }], ['chest', 9.6, -8, { turn: -0.5 }], ['clam', 6.6, 8.6, { turn: -0.6 }], ['clam', -8, 8.4, { turn: 0.7, color: '#B58AE8' }],
      ['coral', -4.4, -5.6], ['coral', 4.6, -7.6, { color: '#FFB84D' }], ['coral', 12.6, -1, { color: '#B58AE8', scale: 1.3 }], ['coral', -13.4, 1.4, { scale: 1.3 }], ['coral', 11, 11.6, { color: '#FF9A4D' }], ['coral', -4, 13.6, { color: '#5CC9B0' }],
      ['rock', 1, -12.6, { scale: 1.3 }], ['rock', -14.4, 8.8], ['rock', 15.4, 5],
      ['seaweed', -6.4, 3.6], ['seaweed', 6.4, 3.4], ['seaweed', -2, -9.4], ['seaweed', 8.6, -12], ['seaweed', 14.6, -6.6, { scale: 1.3 }], ['seaweed', -15.8, -5, { scale: 1.3 }],
      ['seaweed', 3.4, 14.6], ['seaweed', -10, 13.2], ['seaweed', 16.6, 9], ['seaweed', -3.4, -15.6, { scale: 1.4 }], ['seaweed', 4.4, -15.4, { scale: 1.2 }],
    ),
    npcs: [
      { id: 'tutu', x: 3, z: 0.6, voicePitch: 0.85, name: t('Tutu Penyu', 'Tutu the Turtle'),
        look: { fur: '#8FD18A', belly: '#F6EFC0', inner: '#8FD18A', ears: 'none', shell: '#4E9A78', tail: 'puff', scarf: '#FF9A4D' } },
      { id: 'pipi', x: -6, z: -1.6, turn: 0.5, voicePitch: 1.4, name: t('Pipi Penguin', 'Pipi the Penguin'),
        look: { fur: '#4A5578', belly: '#FFFFFF', inner: '#4A5578', ears: 'none', eyePatch: '#FFFFFF', beak: '#FFB84D', tail: 'none', scarf: '#F2647C' } },
    ],
    quests: [
      quest('sea-shells', 'tutu', t('Kerang cantik', 'Pretty shells'), [t('Halo, aku Tutu! Bantu cari tiga kerang cantik?', "Hello, I'm Tutu! Help me find three pretty shells?")], 'shell', [[-6, 7], [11.6, -4.4], [1, 12.6]], 'memory-match', 'sea', 'shell', 'turtle'),
      quest('clean-sea', 'pipi', t('Laut bersih', 'Clean sea'), [t('Aku Pipi. Lihat, ada botol di laut!', "I'm Pipi. Look, there are bottles in the sea!"), t('Pungut lima botol supaya laut bersih, yuk!', "Let's pick up five bottles to clean the sea!")], 'bottle', [[-12, 4.4], [6, -11], [9, 5], [-1, 10.6], [13.4, 8]], 'where-live', 'habitats', 'bottle', 'penguin'),
      quest('sea-pearls', 'tutu', t('Mutiara berkilau', 'Shiny pearls'), [t('Empat mutiaraku hilang. Kamu bisa menemukannya?', 'I lost four pearls. Can you find them?')], 'pearl', [[-13, -3], [10, 9.6], [2.6, -10], [-7, 12]], 'count-objects', 'pearl', 'pearl', 'octopus'),
      quest('sea-stars', 'pipi', t('Bintang laut', 'Starfish'), [t('Bintang laut suka bersembunyi. Cari tiga, yuk!', "Starfish love to hide. Let's find three!")], 'seastar', [[14, 2], [-11.4, 10.6], [6.4, -4.6]], 'puzzle', 'sea', 'seastar', 'dolphin'),
      quest('sea-colors', 'tutu', t('Ikan warna-warni', 'Colorful fish'), [t('Temanku si ikan mau baju baru. Warnai, yuk!', "My fish friend wants new colors. Let's paint!")], 'fish', [], 'coloring', 'fish', 'fish'),
    ],
  },
  {
    id: 'space-galaxy', name: t('Galaksi Bintang', 'Space Galaxy'), radius: 19, spawn: { x: 0, z: 8 }, backdrop: 'stars',
    colors: { grass: '#9C8DE8', edge: '#6A58BC', path: '#C9BEFA', water: '#4A3F92', sky: 'linear-gradient(#3a2f7a, #6f5fc4 58%, #c79ae0)', fog: '#7667C6' },
    paths: roads([0, 13], [-9, -6], [8, -8], [10, 5], [-9, 7]),
    props: props(
      ['rocket', -9.6, -8], ['dome', 9.6, -9, { turn: -0.6 }], ['dome', -11, 8.6, { turn: 0.8, color: '#5CC9B0' }], ['satellite', 10.6, 7, { turn: -0.8 }],
      ['planet', 4.4, -13], ['planet', -15.4, -1, { color: '#5CC9B0', scale: 0.9 }], ['planet', 15.6, -1.4, { color: '#FF9A4D' }], ['planet', 1.4, 15.6, { color: '#75A8F7', scale: 0.9 }],
      ['crater', -4.4, 4.6], ['crater', 6.4, -4.4], ['crater', 6, 11], ['crater', -5.4, -11], ['crater', 13, 3.4],
      ['crystals', -5, -6.6], ['crystals', 12.6, -4.6, { color: '#5CC9B0' }], ['crystals', -6.4, 12.6, { color: '#FFD057' }], ['crystals', 0, -10, { color: '#F2647C' }], ['crystals', 14.6, 9.4],
      ['rock', -13.6, 3.4], ['rock', 8, 14], ['rock', -14, -11], ['rock', 13.4, -13, { scale: 1.2 }],
    ),
    npcs: [
      { id: 'zizi', x: 3, z: 0.6, voicePitch: 1.7, name: t('Zizi Alien', 'Zizi the Alien'),
        look: { fur: '#8FE3B0', belly: '#E6FBE0', inner: '#8FE3B0', ears: 'none', antenna: '#FFD057', tail: 'none', scarf: '#F2647C' } },
      { id: 'astro', x: -6, z: -2, turn: 0.5, voicePitch: 1.1, name: t('Astro Kucing', 'Astro the Cat'),
        look: { fur: '#F4F1FA', belly: '#FFFFFF', inner: '#FFB3C4', ears: 'pointy', helmet: true, tail: 'long', scarf: '#FF9A4D' } },
    ],
    quests: [
      quest('space-stars', 'zizi', t('Bintang jatuh', 'Fallen stars'), [t('Bip bop! Aku Zizi. Bintangku jatuh dari langit!', "Beep boop! I'm Zizi. My stars fell from the sky!"), t('Cari empat bintang, ya?', 'Can you find four stars?')], 'star', [[-9, 4.4], [12, -7], [4, 13], [-3, -12.6]], 'count-objects', 'star', 'star'),
      quest('rocket-fuel', 'astro', t('Roket Astro', "Astro's rocket"), [t('Aku Astro. Roketku butuh tiga kristal!', "I'm Astro. My rocket needs three crystals!")], 'crystal', [[-14, 6], [9.6, 1.6], [6.6, -10.6]], 'puzzle', 'space', 'crystal'),
      quest('space-planets', 'zizi', t('Teman planet', 'Planet friends'), [t('Ada empat planet kecil. Ayo temukan!', "There are four little planets. Let's find them!")], 'planet', [[-6, 9.6], [14, 5.6], [-12, -4], [0.6, -14.6]], 'memory-match', 'space', 'planet'),
      quest('space-moons', 'astro', t('Bulan sabit', 'Crescent moons'), [t('Malam ini gelap. Cari tiga bulan, yuk!', "It's dark tonight. Let's find three moons!")], 'moon', [[7, 8], [-10, 13], [3, -7]], 'shape-matcher', 'shapes', 'moon'),
      quest('paint-rocket', 'zizi', t('Roket pelangi', 'Rainbow rocket'), [t('Roket Astro mau warna baru. Bantu aku, ya?', "Astro's rocket wants new colors. Will you help?")], 'rocket', [], 'coloring', 'rocket', 'rocket'),
    ],
  },
  {
    id: 'creativity-island', name: t('Pulau Kreasi', 'Creativity Island'), radius: 19, spawn: { x: 0, z: 8 }, backdrop: 'rainbow',
    colors: { grass: '#FFDf9E', edge: '#F2A65A', path: '#FFF6DC', water: '#6FD3D6', sky: 'linear-gradient(#ffb9cf, #ffe4d6 60%, #fff6d8)', fog: '#FFE6DC' },
    paths: roads([0, 13], [-9, -6], [9, -6], [10, 6], [-10, 5]),
    props: props(
      ['piano', -9.6, -8, { turn: 0.6 }], ['easel', 9.4, -8, { turn: -0.5 }], ['drum', 9.8, 7.4, { turn: -0.8 }], ['drum', 12.6, 5, { color: '#75A8F7', scale: 0.7 }],
      ['paintpot', -10.6, 6.4], ['paintpot', -12.8, 4, { color: '#5CC9B0', scale: 0.8 }], ['paintpot', 5.4, -11.4, { color: '#75A8F7' }], ['easel', -6.4, 10.4, { turn: 0.7 }],
      ['puddle', -4.6, 4.4], ['puddle', 6, 3.6, { color: '#5CC9B0' }], ['puddle', 3, -7, { color: '#B58AE8' }], ['puddle', -4, -9, { color: '#FFB84D' }], ['puddle', 4.4, 12, { color: '#75A8F7' }],
      ['pencil', -14.6, -4], ['pencil', -13, -10, { color: '#5CC9B0' }], ['pencil', -5, -14.6, { color: '#75A8F7' }], ['pencil', 1, -16.4, { color: '#B58AE8' }], ['pencil', 9, -14, { color: '#FFB84D' }],
      ['pencil', 15, -8.4, { color: '#F2647C' }], ['pencil', 17, -1, { color: '#5CC9B0' }], ['pencil', 15.4, 9, { color: '#75A8F7' }], ['pencil', -16.6, 3, { color: '#B58AE8' }], ['pencil', -13.4, 11.4, { color: '#FF9A4D' }],
      ['flowers', 7.4, -2.4], ['flowers', -3, 13],
    ),
    npcs: [
      { id: 'momo', x: 3, z: 0.6, voicePitch: 1.3, name: t('Momo Monyet', 'Momo the Monkey'),
        look: { fur: '#9A6A45', belly: '#F2D0A8', inner: '#F2D0A8', ears: 'big', eyePatch: '#F2D0A8', tail: 'long', scarf: '#B58AE8' } },
      { id: 'kaka', x: -6, z: -1.8, turn: 0.5, voicePitch: 1.6, name: t('Kaka Kakaktua', 'Kaka the Cockatoo'),
        look: { fur: '#F2647C', belly: '#FFE08A', inner: '#F2647C', ears: 'none', beak: '#FFB84D', comb: '#75A8F7', tail: 'bushy', scarf: '#5CC9B0' } },
    ],
    quests: [
      quest('art-pencils', 'momo', t('Pensil warna', 'Colored pencils'), [t('Halo, aku Momo! Pensil warnaku berserakan.', "Hi, I'm Momo! My pencils are all over the place."), t('Cari tiga pensil, yuk!', "Let's find three pencils!")], 'pencil', [[-8, 8], [11, -3.4], [0.6, 12.4]], 'coloring', 'butterfly', 'butterfly'),
      quest('song-notes', 'kaka', t('Nada yang terbang', 'Flying notes'), [t('Aku Kaka! Nada laguku terbang ke mana-mana!', "I'm Kaka! The notes of my song flew away!")], 'note', [[-13, 1], [7.4, 10], [7, -10], [-1.4, -12]], 'music', 'bars', 'note'),
      quest('art-paint', 'momo', t('Ember cat', 'Paint pots'), [t('Ayo membuat gambar besar. Cari tiga cat!', "Let's make a big picture. Find three paints!")], 'paint', [[13.4, 2], [-9.6, 12.6], [-7, -11.4]], 'puzzle', 'music', 'paint'),
      quest('brass-band', 'kaka', t('Orkes pulau', 'Island band'), [t('Kita bikin orkes! Cari tiga terompet, ya?', "Let's start a band! Find three trumpets?")], 'trumpet', [[-12, -1.4], [13, 9.8], [2.6, -13.4]], 'music', 'bars', 'trumpet'),
      quest('guess-singer', 'kaka', t('Siapa bernyanyi?', 'Who is singing?'), [t('Teman-teman hewan ikut bernyanyi. Tebak, yuk!', "The animals are singing along. Let's guess who!")], 'guitar', [], 'animal-sounds', 'farm', 'guitar'),
    ],
  },
  {
    id: 'knowledge-castle', name: t('Istana Pintar', 'Knowledge Castle'), radius: 19, spawn: { x: 0, z: 8 }, backdrop: 'rainbow',
    colors: { grass: '#A9DC8C', edge: '#B58AE8', path: '#E9DDFB', water: '#8FB6F5', sky: 'linear-gradient(#b7a4f5, #e6dcff 60%, #fff1dc)', fog: '#E3DAFB' },
    paths: roads([0, 13], [0, -9], [-10, -2], [10, -2], [-8, 8], [8, 8]),
    props: props(
      ['castle', 0, -13], ['fountain', 0, -4], ['tower', -9, -9.4, { color: '#F2647C' }], ['tower', 9, -9.4, { color: '#5B8DEF' }],
      ['books', -10.6, 4], ['books', 11.6, 6.4, { turn: 0.8 }], ['blocks', 9.6, 2.4, { turn: 0.3 }], ['blocks', -7.4, 11, { turn: -0.4 }], ['globe', 6, 10.8], ['globe', -13.4, -3],
      ['pencil', -14, -8.6], ['pencil', 14, -8, { color: '#5CC9B0' }], ['bench', -4.6, 4.6, { turn: 0.8 }], ['bench', 4.8, 5.6, { turn: -0.8 }],
      ['flowers', -4.6, -7], ['flowers', 4.8, -7], ['flowers', -3, 11], ['flowers', 13, -1.6],
      ['bush', -6, -11.4], ['bush', 6, -11.4], ['bush', 15.6, 2], ['bush', -15.8, 2.4], ['bush', -12, 9.6], ['bush', 12.4, 10.8], ['tree', -5, 15.8], ['tree', 5, 15.8], ['tree', 16.6, -4], ['tree', -17, -3.4],
    ),
    npcs: [
      { id: 'oli', x: 3.6, z: 1, voicePitch: 0.9, name: t('Oli Burung Hantu', 'Oli the Owl'),
        look: { fur: '#A97B5A', belly: '#F6E3C5', inner: '#A97B5A', ears: 'pointy', eyePatch: '#F6E3C5', beak: '#FFB84D', tail: 'puff', scarf: '#5B8DEF' } },
      { id: 'nana', x: -5.6, z: -0.4, turn: 0.5, voicePitch: 1.25, name: t('Nana Naga', 'Nana the Dragon'),
        look: { fur: '#7CCFA0', belly: '#FFF3C4', inner: '#7CCFA0', ears: 'none', horns: '#FFD057', tail: 'long', scarf: '#B58AE8' } },
    ],
    quests: [
      quest('letter-blocks', 'oli', t('Kubus huruf', 'Letter blocks'), [t('Huu huu! Aku Oli, penjaga buku istana.', "Hoo hoo! I'm Oli, keeper of the castle books."), t('Tolong cari tiga kubus huruf, ya?', 'Please find three letter blocks?')], 'block', [[-8, 6.6], [12.6, -4], [2, 12.6]], 'alphabet', 'letters', 'block'),
      quest('royal-shapes', 'nana', t('Mahkota istana', 'Castle crowns'), [t('Aku Nana, naga yang ramah! Mahkotanya hilang!', "I'm Nana, a friendly dragon! The crowns are lost!")], 'crown', [[-11, -6], [8, 6], [5.6, -8.8]], 'shape-matcher', 'shapes', 'crown'),
      quest('bedtime-books', 'oli', t('Buku cerita', 'Story books'), [t('Waktunya bercerita! Cari empat buku, yuk.', "Story time! Let's find four books.")], 'book', [[-13, 6.6], [12, -10.6], [-3.4, 13], [9.6, 9]], 'alphabet', 'letters', 'cup'),
      quest('castle-keys', 'nana', t('Kunci rahasia', 'Secret keys'), [t('Pintu istana terkunci! Cari empat kunci, ya?', 'The castle door is locked! Find four keys?')], 'key', [[-12, 1], [14, 5], [-6.6, -7], [0, 13.6]], 'count-objects', 'key', 'key'),
      quest('castle-clock', 'oli', t('Jam istana', 'Castle clocks'), [t('Tik tok! Tiga jam istana hilang. Bantu aku?', 'Tick tock! Three castle clocks are missing. Help me?')], 'clock', [[7.4, -5.6], [-10, 7], [13.6, 8.4]], 'memory-match', 'toys', 'clock'),
    ],
  },
];

export const allQuests = worlds.flatMap((w) => w.quests);
