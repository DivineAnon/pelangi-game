import { describe, expect, it } from 'vitest';
import {
  adaptLevel, applyEvent, BODY_RADIUS, buildReport, emptySave, makeCountRounds, mergeSync, moveOnIsland, newChild, newProfile, parseEvent, parseSave, skillReport, secondsLeft, upgradeV1,
  type AgeGroup, type Catalog, type GameEvent, type Profile, type QuestDef,
} from './index.ts';

const quest: QuestDef = {
  id: 'q', npcId: 'n', title: { id: '', en: '' }, item: 'carrot', miniGame: { code: 'count' },
  spots: [{ x: 0, z: 0 }, { x: 1, z: 0 }], reward: { coins: 5, sticker: 'carrot', animal: 'cow' },
  lines: { intro: [], reminder: [], found: [], thanks: [] },
};
const catalog: Catalog = {
  quests: new Map([['q', quest], ['talk', { ...quest, id: 'talk', spots: [] }]]), prices: new Map([['bow', 5]]), games: new Set(['count', 'other']), avatars: new Set(['kiko', 'bobo']),
};
let ids = 0;
const uuid = () => `00000000-0000-4000-8000-${String(ids++).padStart(12, '0')}`;
const ev = (e: Record<string, unknown>, at = 1) => ({ id: uuid(), at, ...e }) as GameEvent;
const start = (q = 'q') => ev({ type: 'quest-started', quest: q });
const find = (spot: number) => ev({ type: 'item-found', quest: 'q', spot });
const finish = (score = 3, q: string | undefined = 'q', game = 'count') => ev({ type: 'game-finished', quest: q, session: { game, startedAt: 0, seconds: 9, score, rounds: 3 } });
const fresh = () => newProfile('3-4', 'kiko', 'id');
const run = (p: Profile, ...events: GameEvent[]) => events.reduce((x, e) => applyEvent(x, e, catalog), p);

describe('progress', () => {
  it('runs a quest from start to reward', () => {
    let p = run(fresh(), start(), find(0));
    expect(p.quests.q!.status).toBe('collecting');
    p = run(p, find(1));
    expect(p.quests.q!.status).toBe('returning');
    p = run(p, finish());
    expect(p).toMatchObject({ stars: 3, coins: 5, stickers: ['carrot'], animals: ['cow'] });
    expect(p.quests.q!.status).toBe('completed');
  });
  it('ignores repeats, unknown ids and items found before the quest starts', () => {
    expect(run(fresh(), find(0), start('nope')).quests).toEqual({});
    const p = run(fresh(), start(), find(0));
    for (const e of [start(), find(0), find(7), finish(3, undefined, 'nope')]) expect(run(p, e)).toBe(p);
  });
  it('counts one finished game once, even when the event arrives twice', () => {
    const e = finish(3, undefined);
    expect(run(fresh(), e, e).stars).toBe(3);
  });
  it('gives the quest reward once and only for its own game', () => {
    const ready = run(fresh(), start(), find(0), find(1));
    expect(run(ready, finish(3, 'q', 'other')).coins).toBe(0);
    expect(run(ready, finish(), finish())).toMatchObject({ stars: 6, coins: 5 });
  });
  it('never gives fewer stars for wrong answers', () => expect(run(fresh(), finish(0, undefined)).stars).toBe(3));
  it('goes straight to playing when there is nothing to find', () => expect(run(fresh(), start('talk')).quests.talk!.status).toBe('returning'));
  it('sells an accessory once and never on credit', () => {
    const buy = () => ev({ type: 'accessory-bought', accessory: 'bow' });
    expect(run(fresh(), buy()).accessories).toEqual([]);
    expect(run({ ...fresh(), coins: 12 }, buy(), buy())).toMatchObject({ coins: 7, accessories: ['bow'] });
  });
  it('keeps the newest choice per setting, whatever the order', () => {
    const a = ev({ type: 'settings', changes: { lang: 'en', sound: false } }, 10);
    const b = ev({ type: 'settings', changes: { lang: 'id' } }, 20);
    for (const p of [run(fresh(), a, b), run(fresh(), b, a)]) expect(p).toMatchObject({ lang: 'id', sound: false });
    expect(run(fresh(), ev({ type: 'settings', changes: { wearing: 'bow', avatarId: 'ghost' } }))).toMatchObject({ wearing: null, avatarId: 'kiko' });
  });
});

describe('events from outside', () => {
  it('accepts real events and drops unknown fields', () => {
    for (const e of [start(), find(1), finish(), ev({ type: 'time-played', day: '2026-12-30', seconds: 60 })]) expect(parseEvent(JSON.parse(JSON.stringify(e)))).toMatchObject(JSON.parse(JSON.stringify(e)));
    expect(parseEvent({ ...ev({ type: 'settings', changes: { lang: 'en', stars: 999 } }) })).toMatchObject({ changes: { lang: 'en' } });
    expect(parseEvent({ ...ev({ type: 'settings', changes: { lang: 'en', stars: 999 } }) })).not.toHaveProperty('changes.stars');
  });
  it('rejects bad ones', () => {
    const bad: unknown[] = [null, 'x', {}, { ...start(), id: '1' }, { ...start(), type: 'free-coins' }, { ...find(0), spot: -1 }, ev({ type: 'settings', changes: { dailyMinutes: 1e9 } }),
      ...['2026-13-99', '2026-02-30', '0000-01-01'].map((day) => ev({ type: 'time-played', day, seconds: 5 })), ev({ type: 'game-finished', session: { game: 'count', startedAt: 0, seconds: 1, score: 5, rounds: 3 } })];
    for (const e of bad) expect(parseEvent(e), JSON.stringify(e)).toBeNull();
  });
});

describe('difficulty', () => {
  it('moves one step and stays in range', () => {
    expect(adaptLevel(1, { score: 3, rounds: 3 })).toBe(2);
    expect(adaptLevel(3, { score: 3, rounds: 3 })).toBe(3);
    expect(adaptLevel(2, { score: 1, rounds: 3 })).toBe(1);
    expect(adaptLevel(1, { score: 0, rounds: 3 })).toBe(1);
    expect(adaptLevel(2, { score: 2, rounds: 3 })).toBe(2);
  });
  it('always offers the answer, inside the age range', () => {
    const top = { '3-4': 5, '4-5': 10, '5-6': 20 };
    for (const age of ['3-4', '4-5', '5-6'] as const) for (const level of [1, 2, 3]) for (let i = 0; i < 300; i++) {
      const rounds = makeCountRounds(age, level, 3, 3);
      expect(rounds[0]!.target).toBe(3);
      rounds.forEach((r, n) => {
        expect(r.options).toContain(r.target);
        expect(new Set(r.options).size).toBe(3);
        expect(Math.min(...r.options)).toBeGreaterThanOrEqual(1);
        expect(Math.max(...r.options)).toBeLessThanOrEqual(top[age]);
        if (n) expect(r.target).not.toBe(rounds[n - 1]!.target);
      });
    }
  });
});

describe('movement', () => {
  it('walks around an obstacle that blocks the straight line', () => {
    const rock = { x: 0, z: 0, r: 2 };
    let pos = { x: 0, z: 5 };
    const goal = { x: 0, z: -5 };
    let steps = 0;
    while (Math.hypot(goal.x - pos.x, goal.z - pos.z) > 0.2 && steps++ < 400) {
      const d = Math.hypot(goal.x - pos.x, goal.z - pos.z);
      pos = moveOnIsland(pos, { x: (goal.x - pos.x) / d, z: (goal.z - pos.z) / d }, 0.08, [rock], 20);
      expect(Math.hypot(pos.x, pos.z)).toBeGreaterThanOrEqual(rock.r + BODY_RADIUS - 1e-6);
    }
    expect(steps).toBeLessThan(400);
  });
  it('stays on the island', () => {
    const p = moveOnIsland({ x: 19, z: 0 }, { x: 1, z: 0 }, 5, [], 19);
    expect(Math.hypot(p.x, p.z)).toBeCloseTo(19);
  });
});

describe('saved data', () => {
  const child = () => newChild(uuid(), [start(), find(0)], { ageGroup: '3-4', avatarId: 'kiko', lang: 'id' }, catalog);
  it('survives a round trip and rejects damaged data', () => {
    const save = { ...emptySave(), children: [child()] };
    const copy = JSON.parse(JSON.stringify(save));
    expect(parseSave(copy)).toEqual(copy);
    for (const bad of [undefined, null, 'x', {}, { ...save, version: 9 }, { ...save, children: [{ ...child(), profile: null }] }, { ...save, children: [{ ...child(), outbox: [{}] }] }])
      expect(parseSave(bad)).toBeNull();
  });
  it('carries progress over from the first release', () => {
    const v1 = { version: 1, ageGroup: '4-5', avatarId: 'bobo', lang: 'en', sound: false, stars: 6, coins: 5, stickers: ['carrot'], levels: {},
      quests: { q: { status: 'completed', found: [1, 0] } }, sessions: [0, 1].map((i) => ({ game: 'count', startedAt: i, seconds: 5, score: 3, rounds: 3 })) };
    const save = upgradeV1(v1, uuid, catalog)!;
    expect(save.children[0]!.profile).toMatchObject({ ageGroup: '4-5', avatarId: 'bobo', lang: 'en', sound: false, stars: 6, coins: 5, stickers: ['carrot'] });
    expect(save.activeId).toBe(save.children[0]!.id);
    expect(upgradeV1({ version: 1 }, uuid, catalog)).toBeNull();
  });
  it('keeps what happened while a sync was running', () => {
    const c = child();
    const sent = c.outbox;
    const later = find(1);
    const server = run(fresh(), ...sent);
    const merged = mergeSync({ ...c, outbox: [...sent, later] }, sent, server, catalog);
    expect(merged.outbox).toEqual([later]);
    expect(merged.profile.quests.q!.status).toBe('returning');
  });
});

describe('parents', () => {
  it('reports activity, not ability', () => {
    const r = buildReport([{ game: 'count' }, { game: 'count' }], { count: 'mathematics', other: 'language' });
    expect(r).toEqual([{ category: 'mathematics', count: 2, activity: 'started' }, { category: 'language', count: 0, activity: 'new' }]);
  });
  it('tracks screen time per day', () => {
    const p = { ...run(fresh(), ev({ type: 'time-played', day: '2026-12-30', seconds: 1000 })), dailyMinutes: 15 };
    expect(secondsLeft(p, '2026-12-30')).toBe(0);
    expect(secondsLeft(p, '2026-12-30', 15)).toBe(800);
    expect(secondsLeft(p, '2026-12-31')).toBe(900);
    expect(secondsLeft(fresh())).toBe(Infinity);
  });
});

it('tells parents about each kind of brain teaser, but only after enough plays', () => {
  const play = (...missed: string[]) => ({ game: 'brain-teasers', rounds: 6, missed });
  const old = { game: 'brain-teasers', rounds: 5 };
  expect(new Set(skillReport([old, old, old, play(), play()]).map((x) => x.strength))).toEqual(new Set(['few']));
  const r = Object.fromEntries(skillReport([play('memory', 'logic'), play('memory'), play('memory', 'logic'), { ...play('space'), game: 'english' }, play()]).map((x) => [x.skill, x.strength]));
  expect(r).toEqual({ pattern: 'strong', numbers: 'strong', words: 'strong', space: 'strong', logic: 'steady', memory: 'practice' });
  expect(skillReport([...Array(10).fill(play('memory')), ...Array(10).fill(play())]).every((x) => x.strength === 'strong')).toBe(true); // progress shows
});
