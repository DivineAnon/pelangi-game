import { adaptLevel } from './difficulty.ts';
import { AGES, type AgeGroup, type Catalog, type GameEvent, type GameSession, type Lang, type Profile, type Settings } from './types.ts';

const MAX_SESSIONS = 200; // shortcut: a profile carries only the newest sessions; the server keeps all of them
export const STARS_PER_GAME = 3;

export function newProfile(ageGroup: AgeGroup, avatarId: string, lang: Lang): Profile {
  return {
    version: 2, ageGroup, avatarId, lang, sound: true, music: true, wearing: null, dailyMinutes: null, settingsAt: {},
    stars: 0, coins: 0, stickers: [], animals: [], accessories: [], quests: {}, levels: {}, sessions: [], playDays: {},
  };
}

const add = (list: string[], item?: string) => (!item || list.includes(item) ? list : [...list, item]);

/** The one place where progress changes, on the device and on the server. Impossible events change nothing. */
export function applyEvent(p: Profile, e: GameEvent, catalog: Catalog): Profile {
  switch (e.type) {
    case 'quest-started': {
      const quest = catalog.quests.get(e.quest);
      if (!quest || p.quests[e.quest]) return p;
      return { ...p, quests: { ...p.quests, [e.quest]: { status: quest.spots.length ? 'collecting' : 'returning', found: [] } } };
    }
    case 'item-found': {
      const quest = catalog.quests.get(e.quest);
      const cur = p.quests[e.quest];
      if (!quest?.spots[e.spot] || cur?.status !== 'collecting' || cur.found.includes(e.spot)) return p;
      const found = [...cur.found, e.spot];
      return { ...p, quests: { ...p.quests, [e.quest]: { found, status: found.length === quest.spots.length ? 'returning' : 'collecting' } } };
    }
    case 'game-finished': {
      const { session } = e;
      if (!catalog.games.has(session.game) || p.sessions.some((s) => s.id === e.id)) return p;
      const next: Profile = {
        ...p,
        // Finishing earns the stars, right or wrong.
        stars: p.stars + STARS_PER_GAME,
        levels: { ...p.levels, [session.game]: adaptLevel(p.levels[session.game] ?? 1, session) },
        sessions: [...p.sessions, { ...session, id: e.id }].slice(-MAX_SESSIONS),
      };
      const quest = e.quest ? catalog.quests.get(e.quest) : undefined;
      const cur = quest && p.quests[quest.id];
      if (!quest || cur?.status !== 'returning' || quest.miniGame.code !== session.game) return next;
      return {
        ...next,
        coins: next.coins + quest.reward.coins,
        stickers: add(next.stickers, quest.reward.sticker),
        animals: add(next.animals, quest.reward.animal),
        quests: { ...next.quests, [quest.id]: { ...cur, status: 'completed' } },
      };
    }
    case 'accessory-bought': {
      const price = catalog.prices.get(e.accessory);
      if (price === undefined || p.accessories.includes(e.accessory) || p.coins < price) return p;
      return { ...p, coins: p.coins - price, accessories: [...p.accessories, e.accessory] };
    }
    case 'settings': {
      const next = { ...p, settingsAt: { ...p.settingsAt } };
      let changed = false;
      for (const key of Object.keys(e.changes) as (keyof Settings)[]) {
        const value = e.changes[key];
        if (value === undefined || e.at < (p.settingsAt[key] ?? 0)) continue;
        if (key === 'avatarId' && !catalog.avatars.has(value as string)) continue;
        if (key === 'wearing' && value !== null && !p.accessories.includes(value as string)) continue;
        Object.assign(next, { [key]: value });
        next.settingsAt[key] = e.at;
        changed = true;
      }
      return changed ? next : p;
    }
    case 'time-played':
      return { ...p, playDays: { ...p.playDays, [e.day]: Math.min(86_400, (p.playDays[e.day] ?? 0) + e.seconds) } };
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const isName = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,50}$/.test(v);
export const MAX_MISSED = 20;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const settingRules: Record<keyof Settings, (v: unknown) => boolean> = {
  ageGroup: (v) => AGES.includes(v as AgeGroup),
  avatarId: isName,
  lang: (v) => v === 'id' || v === 'en',
  sound: (v) => typeof v === 'boolean',
  music: (v) => typeof v === 'boolean',
  wearing: (v) => v === null || isName(v),
  dailyMinutes: (v) => v === null || isInt(v, 5, 600),
};

/** Date.parse alone lets 30 February through, and the database has no year 0. */
const isDay = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '0001') return false;
  const day = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(v);
};

/** Events reach the server from devices, so every field is checked and unknown fields are dropped. */
export function parseEvent(raw: unknown): GameEvent | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || !UUID.test(raw.id) || !isInt(raw.at, 0, 8.64e15)) return null;
  const base = { id: raw.id, at: raw.at };
  switch (raw.type) {
    case 'quest-started': return isName(raw.quest) ? { ...base, type: raw.type, quest: raw.quest } : null;
    case 'item-found': return isName(raw.quest) && isInt(raw.spot, 0, 99) ? { ...base, type: raw.type, quest: raw.quest, spot: raw.spot } : null;
    case 'game-finished': {
      const s = raw.session;
      if (!isObject(s) || !isName(s.game) || !isInt(s.startedAt, 0, 8.64e15) || !isInt(s.seconds, 0, 86_400)
        || !isInt(s.rounds, 1, 20) || !isInt(s.score, 0, s.rounds)
        || (s.missed !== undefined && !(Array.isArray(s.missed) && s.missed.length <= MAX_MISSED && s.missed.every(isName))) || (raw.quest !== undefined && !isName(raw.quest))) return null;
      return { ...base, type: raw.type, quest: raw.quest, session: { game: s.game, startedAt: s.startedAt, seconds: s.seconds, score: s.score, rounds: s.rounds, ...(s.missed ? { missed: s.missed as string[] } : {}) } };
    }
    case 'accessory-bought': return isName(raw.accessory) ? { ...base, type: raw.type, accessory: raw.accessory } : null;
    case 'settings': {
      if (!isObject(raw.changes)) return null;
      const changes: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(raw.changes)) {
        if (!Object.hasOwn(settingRules, key)) continue;
        if (!settingRules[key as keyof Settings](value)) return null;
        changes[key] = value;
      }
      return { ...base, type: raw.type, changes };
    }
    case 'time-played':
      return isDay(raw.day) && isInt(raw.seconds, 1, 3600) ? { ...base, type: raw.type, day: raw.day, seconds: raw.seconds } : null;
    default: return null;
  }
}
