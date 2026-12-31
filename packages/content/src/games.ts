import type { Category, Text } from '@pelangi/game-core';

export interface GameDef {
  code: string;
  name: Text;
  category: Category;
  /** Thing drawn on its card. */
  icon: string;
  /** Themes picked from when the child opens the game from the list. */
  themes: string[];
  /** Used instead of `themes` from age 7. */
  olderThemes?: string[];
}

export const games: GameDef[] = [
  { code: 'count-objects', name: { id: 'Ayo Menghitung', en: 'Count the Objects' }, category: 'mathematics', icon: 'apple', themes: ['carrot', 'apple', 'star', 'banana'] },
  { code: 'shape-matcher', name: { id: 'Cocokkan Bentuk', en: 'Shape Matcher' }, category: 'mathematics', icon: 'block', themes: ['shapes'] },
  { code: 'alphabet', name: { id: 'Petualangan Huruf', en: 'Alphabet Adventure' }, category: 'language', icon: 'book', themes: ['letters'] },
  { code: 'animal-sounds', name: { id: 'Suara Hewan', en: 'Animal Sounds' }, category: 'nature', icon: 'trumpet', themes: ['farm', 'forest'] },
  { code: 'memory-match', name: { id: 'Kartu Kembar', en: 'Memory Match' }, category: 'thinking', icon: 'butterfly', themes: ['food', 'sea', 'space', 'toys', 'animals', 'dino'] },
  { code: 'coloring', name: { id: 'Dunia Mewarnai', en: 'Coloring World' }, category: 'creativity', icon: 'paint', themes: ['fish', 'rocket', 'butterfly', 'house'], olderThemes: ['mandala'] },
  { code: 'puzzle', name: { id: 'Petualangan Puzzle', en: 'Puzzle Adventure' }, category: 'thinking', icon: 'kite', themes: ['village', 'sea', 'space', 'music', 'dino', 'city'] },
  { code: 'music', name: { id: 'Taman Musik', en: 'Music Playground' }, category: 'creativity', icon: 'note', themes: ['bars'] },
  { code: 'where-live', name: { id: 'Di Mana Rumahku?', en: 'Where Do I Live?' }, category: 'nature', icon: 'house', themes: ['habitats'] },
  { code: 'garden', name: { id: 'Kebun Kecil', en: 'Little Garden' }, category: 'nature', icon: 'sunflower', themes: ['flowers', 'forest'] },
  // Only in the list of games, not part of a quest.
  { code: 'brain-teasers', name: { id: 'Asah Otak', en: 'Brain Teasers' }, category: 'thinking', icon: 'key', themes: ['mix'] },
  { code: 'language', name: { id: 'Bahasa', en: 'Language' }, category: 'language', icon: 'pencil', themes: ['mix'] },
  { code: 'math', name: { id: 'Matematika', en: 'Math' }, category: 'mathematics', icon: 'clock', themes: ['mix'] },
  { code: 'english', name: { id: 'Belajar Inggris', en: 'Learn English' }, category: 'language', icon: 'balloon', themes: ['mix'] },
];

export const categoryOf: Record<string, Category> = Object.fromEntries(games.map((g) => [g.code, g.category]));
export const categoryNames: Record<Category, Text> = {
  mathematics: { id: 'Berhitung & bentuk', en: 'Numbers & shapes' }, language: { id: 'Bahasa', en: 'Language' }, nature: { id: 'Alam', en: 'Nature' },
  creativity: { id: 'Kreativitas', en: 'Creativity' }, thinking: { id: 'Berpikir', en: 'Thinking' },
};

/** Pictures on the memory cards. */
export const cardSets: Record<string, string[]> = {
  food: ['apple', 'banana', 'grapes', 'carrot', 'cake', 'mushroom', 'honey', 'egg'],
  sea: ['shell', 'fish', 'seastar', 'pearl', 'boat', 'bottle', 'animal:turtle', 'animal:octopus'],
  space: ['star', 'moon', 'sun', 'planet', 'rocket', 'crystal'],
  toys: ['ball', 'kite', 'balloon', 'drum', 'block', 'car', 'hat', 'umbrella'],
  animals: ['animal:lion', 'animal:elephant', 'animal:monkey', 'animal:frog', 'animal:cow', 'animal:duck'],
  dino: ['egg', 'bone', 'fern', 'footprint', 'volcano', 'leaf', 'mushroom', 'tree'],
};

/** Puzzle pictures: a background and things placed on it as [art, x, y, size] on a 300 by 300 sheet. */
export const puzzlePictures: Record<string, { sky: string; ground: string; parts: [string, number, number, number][] }> = {
  village: { sky: '#BFE6FF', ground: '#8ED66B', parts: [['sun', 206, 10, 80], ['house', 22, 92, 150], ['tree', 178, 100, 110], ['car', 120, 190, 100]] },
  sea: { sky: '#6CC5F2', ground: '#F6DDA4', parts: [['fish', 30, 40, 130], ['animal:turtle', 158, 84, 124], ['seastar', 24, 200, 84], ['shell', 196, 212, 76]] },
  space: { sky: '#4B3F8F', ground: '#8C7BE0', parts: [['planet', 20, 20, 120], ['star', 210, 24, 62], ['rocket', 128, 70, 160], ['moon', 26, 176, 88]] },
  music: { sky: '#FFE3EC', ground: '#FFD98A', parts: [['guitar', 14, 74, 156], ['drum', 164, 158, 118], ['note', 176, 18, 84], ['trumpet', 60, 6, 90]] },
  dino: { sky: '#FFD9A8', ground: '#A5CF6B', parts: [['volcano', 96, 14, 190], ['fern', 8, 74, 120], ['egg', 40, 184, 92], ['bone', 172, 196, 96]] },
  city: { sky: '#BFE6FF', ground: '#C4CCDA', parts: [['house', 14, 60, 132], ['traffic-light', 200, 40, 104], ['firetruck', 26, 176, 112], ['bus', 158, 164, 122]] },
};
