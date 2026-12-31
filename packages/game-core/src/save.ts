import { applyEvent, newProfile, parseEvent } from './progress.ts';
import { AGES, type AgeGroup, type Catalog, type GameEvent, type Lang, type Profile } from './types.ts';

export interface ChildSave {
  id: string;
  nickname: string | null;
  profile: Profile;
  /** Facts the server has not confirmed yet. Guests keep all of them, so an account can take over the full history. */
  outbox: GameEvent[];
  /** True once the child belongs to the parent account on this device. */
  linked: boolean;
}

export interface SaveFile {
  version: 2;
  children: ChildSave[];
  activeId: string | null;
  /** `token` only allows syncing progress; parent actions always need the password. Null once the server refused it. */
  account: { email: string; token: string | null } | null;
}

export const emptySave = (): SaveFile => ({ version: 2, children: [], activeId: null, account: null });

export function newChild(id: string, events: GameEvent[], base: { ageGroup: AgeGroup; avatarId: string; lang: Lang }, catalog: Catalog): ChildSave {
  const profile = events.reduce((p, e) => applyEvent(p, e, catalog), newProfile(base.ageGroup, base.avatarId, base.lang));
  return { id, nickname: null, profile, outbox: events, linked: false };
}

/** Stored data can be missing, damaged or from another version: only accept a shape the game can run on. */
export function parseSave(raw: unknown): SaveFile | null {
  const s = raw as SaveFile | null | undefined;
  if (typeof s !== 'object' || s === null || s.version !== 2 || !Array.isArray(s.children)) return null;
  const okChild = (c: ChildSave) => {
    const p = c?.profile;
    return typeof c?.id === 'string' && Array.isArray(c.outbox) && c.outbox.every((e) => parseEvent(e))
      && p?.version === 2 && AGES.includes(p.ageGroup) && ['id', 'en'].includes(p.lang)
      && Number.isFinite(p.stars) && Number.isFinite(p.coins)
      && [p.stickers, p.animals, p.accessories, p.sessions].every(Array.isArray)
      && [p.quests, p.levels, p.playDays, p.settingsAt].every((o) => typeof o === 'object' && o !== null);
  };
  return s.children.every(okChild) ? s : null;
}

/** The first release stored one guest without history. Rebuild the facts from its totals so nothing is lost. */
export function upgradeV1(raw: unknown, newId: () => string, catalog: Catalog): SaveFile | null {
  const old = raw as { version: number; ageGroup: AgeGroup; avatarId: string; lang: Lang; sound: boolean; quests: Profile['quests']; sessions: Omit<Profile['sessions'][number], 'id'>[] } | null;
  if (typeof old !== 'object' || old === null || old.version !== 1 || !Array.isArray(old.sessions) || typeof old.quests !== 'object' || old.quests === null) return null;
  const { ageGroup, avatarId, lang, sound } = old;
  const events: GameEvent[] = [{ id: newId(), at: 0, type: 'settings', changes: { ageGroup, avatarId, lang, sound } }];
  const done: string[] = [];
  for (const [quest, q] of Object.entries(old.quests)) {
    events.push({ id: newId(), at: 0, type: 'quest-started', quest });
    q.found.forEach((spot) => events.push({ id: newId(), at: 0, type: 'item-found', quest, spot }));
    if (q.status === 'completed') done.push(quest);
  }
  for (const s of old.sessions) {
    const at = done.findIndex((q) => catalog.quests.get(q)?.miniGame.code === s.game);
    const quest = at >= 0 ? done.splice(at, 1)[0] : undefined;
    events.push({ id: newId(), at: s.startedAt, type: 'game-finished', session: { game: s.game, startedAt: s.startedAt, seconds: s.seconds, score: s.score, rounds: s.rounds }, quest });
  }
  if (!events.every((e) => parseEvent(JSON.parse(JSON.stringify(e))))) return null;
  const child = newChild(newId(), events, { ageGroup, avatarId, lang }, catalog);
  return { ...emptySave(), children: [child], activeId: child.id };
}

/** After a sync the server's answer is the truth; facts made while waiting are applied on top. */
export function mergeSync(child: ChildSave, sent: GameEvent[], server: Profile, catalog: Catalog): ChildSave {
  const confirmed = new Set(sent.map((e) => e.id));
  const outbox = child.outbox.filter((e) => !confirmed.has(e.id));
  return { ...child, outbox, linked: true, profile: outbox.reduce((p, e) => applyEvent(p, e, catalog), server) };
}
