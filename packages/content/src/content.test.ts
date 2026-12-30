import { applyEvent, BODY_RADIUS, newProfile, type GameEvent } from '@pelangi/game-core';
import { describe, expect, it } from 'vitest';
import { allQuests, animalById, avatars, badges, cardSets, catalog, earnedBadges, games, isUnlocked, puzzlePictures, things, worldObstacles, worlds } from './index.ts';

const known = (art: string) => (art.startsWith('animal:') ? animalById.has(art.slice(7)) : art in things);

describe.each(worlds)('world $id', (world) => {
  const blocked = (p: { x: number; z: number }) => worldObstacles(world).some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + BODY_RADIUS);

  it('starts the child on free ground', () => expect(blocked(world.spawn)).toBe(false));
  it.each(world.quests)('quest $id can be finished', (q) => {
    expect(world.npcs.map((n) => n.id)).toContain(q.npcId);
    expect(things).toHaveProperty(q.item);
    expect(things).toHaveProperty(q.reward.sticker);
    if (q.reward.animal) expect(animalById.has(q.reward.animal)).toBe(true);
    expect(catalog.games.has(q.miniGame.code)).toBe(true);
    for (const spot of q.spots) {
      expect(blocked(spot), JSON.stringify(spot)).toBe(false);
      expect(Math.hypot(spot.x, spot.z)).toBeLessThan(world.radius);
    }
  });
});

it('reaches the MVP content targets', () => {
  expect(worlds).toHaveLength(6);
  expect(games).toHaveLength(10);
  expect(avatars.length).toBeGreaterThanOrEqual(5);
  expect(worlds.flatMap((w) => w.npcs).length).toBeGreaterThanOrEqual(12);
  expect(allQuests.length).toBeGreaterThanOrEqual(30);
  expect(new Set(allQuests.map((q) => q.miniGame.code)).size).toBe(10); // every game is part of the adventure
});

it('has no duplicate ids, stickers or animals', () => {
  for (const list of [allQuests.map((q) => q.id), allQuests.map((q) => q.reward.sticker), allQuests.flatMap((q) => q.reward.animal ?? []), badges.map((b) => b.id), worlds.flatMap((w) => w.npcs.map((n) => n.id))])
    expect(list.filter((x, i) => list.indexOf(x) !== i)).toEqual([]);
});

it('only uses art that exists', () => {
  for (const id of [...Object.values(cardSets).flat(), ...Object.values(puzzlePictures).flatMap((p) => p.parts.map((x) => x[0])), ...games.map((g) => g.icon), ...badges.map((b) => b.icon)])
    expect(known(id), id).toBe(true);
});

it('opens every world and earns every badge by playing all quests', () => {
  let p = newProfile('4-5', 'kiko', 'id');
  let n = 0;
  const go = (e: Record<string, unknown>) => { p = applyEvent(p, { id: `e${n++}`, at: n, ...e } as GameEvent, catalog); };
  worlds.forEach((w, i) => {
    expect(isUnlocked(p, i)).toBe(true);
    if (worlds[i + 1]) expect(isUnlocked(p, i + 1)).toBe(false);
    for (const q of w.quests) {
      go({ type: 'quest-started', quest: q.id });
      q.spots.forEach((_, spot) => go({ type: 'item-found', quest: q.id, spot }));
      go({ type: 'game-finished', quest: q.id, session: { game: q.miniGame.code, startedAt: 0, seconds: 1, score: 1, rounds: 1 } });
    }
  });
  go({ type: 'accessory-bought', accessory: 'crown-hat' });
  expect(earnedBadges(p)).toHaveLength(badges.length);
});
