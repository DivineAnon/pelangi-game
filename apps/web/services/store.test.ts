import { catalog } from '@pelangi/content';
import { applyEvent, newProfile } from '@pelangi/game-core';
import { expect, test, vi } from 'vitest';

vi.mock('idb-keyval', () => ({ get: async () => undefined, set: async () => {}, del: async () => {} }));
const { useStore, activeChild } = await import('./store.ts');

test("a guest's minutes are added up, and the history still rebuilds the same profile", () => {
  const { addChild, dispatch } = useStore.getState();
  addChild({ ageGroup: '3-4', avatarId: 'rara', lang: 'id' });
  for (let i = 0; i < 90; i++) dispatch({ type: 'time-played', day: '2026-12-30', seconds: 60 });
  dispatch({ type: 'game-finished', session: { game: 'puzzle', startedAt: 1, seconds: 30, score: 1, rounds: 1 } });
  const child = activeChild(useStore.getState().save)!;
  expect(child.outbox.length).toBe(4); // first choices, two hours that began, one game
  expect(child.profile.playDays['2026-12-30']).toBe(5400);
  expect(child.outbox.reduce((p, e) => applyEvent(p, e, catalog), newProfile('3-4', 'rara', 'id'))).toEqual(child.profile);
});
