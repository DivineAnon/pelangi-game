import type { Catalog, Profile, Text } from '@pelangi/game-core';
import { animals, avatars } from './looks.ts';
import { games } from './games.ts';
import { allQuests, worlds } from './worlds.ts';

export interface Accessory { id: string; name: Text; price: number }

export const accessories: Accessory[] = [
  { id: 'bow', name: { id: 'Pita', en: 'Bow' }, price: 5 },
  { id: 'flower-pin', name: { id: 'Jepit bunga', en: 'Flower pin' }, price: 5 },
  { id: 'party-hat', name: { id: 'Topi pesta', en: 'Party hat' }, price: 10 },
  { id: 'glasses', name: { id: 'Kacamata', en: 'Glasses' }, price: 10 },
  { id: 'cap', name: { id: 'Topi petualang', en: 'Explorer cap' }, price: 15 },
  { id: 'crown-hat', name: { id: 'Mahkota pelangi', en: 'Rainbow crown' }, price: 25 },
];

export interface Badge { id: string; name: Text; icon: string; earned: (p: Profile) => boolean }

const questsDone = (p: Profile) => Object.values(p.quests).filter((q) => q.status === 'completed').length;
export const worldDone = (p: Profile, worldId: string) =>
  worlds.find((w) => w.id === worldId)!.quests.filter((q) => p.quests[q.id]?.status === 'completed').length;

export const badges: Badge[] = [
  { id: 'first-help', name: { id: 'Penolong baru', en: 'New helper' }, icon: 'carrot', earned: (p) => questsDone(p) >= 1 },
  { id: 'big-help', name: { id: 'Sahabat semua', en: "Everyone's friend" }, icon: 'cake', earned: (p) => questsDone(p) >= 10 },
  { id: 'star-collector', name: { id: 'Pengumpul bintang', en: 'Star collector' }, icon: 'star', earned: (p) => p.stars >= 30 },
  { id: 'all-games', name: { id: 'Penjelajah permainan', en: 'Game explorer' }, icon: 'kite', earned: (p) => allQuests.every((q) => p.levels[q.miniGame.code]) },
  { id: 'animal-friend', name: { id: 'Sahabat hewan', en: 'Animal friend' }, icon: 'butterfly', earned: (p) => p.animals.length >= 6 },
  { id: 'dress-up', name: { id: 'Si gaya', en: 'Dressed up' }, icon: 'hat', earned: (p) => p.accessories.length >= 1 },
  ...worlds.map((w, i): Badge => ({
    id: w.id, icon: ['house', 'tree', 'fish', 'rocket', 'paint', 'crown', 'bone', 'bus'][i]!,
    name: { id: `Pahlawan ${w.name.id}`, en: `${w.name.en} hero` }, earned: (p) => worldDone(p, w.id) === w.quests.length,
  })),
];
export const earnedBadges = (p: Profile) => badges.filter((b) => b.earned(p)).map((b) => b.id);

/** A world opens after helping twice in the world before it. */
export const QUESTS_TO_UNLOCK = 2;
export const isUnlocked = (p: Profile, index: number) => index === 0 || worldDone(p, worlds[index - 1]!.id) >= QUESTS_TO_UNLOCK;

export const catalog: Catalog = {
  quests: new Map(allQuests.map((q) => [q.id, q])),
  prices: new Map(accessories.map((a) => [a.id, a.price])),
  games: new Set(games.map((g) => g.code)),
  avatars: new Set(avatars.map((a) => a.id)),
};
export const animalById = new Map(animals.map((a) => [a.id, a]));
