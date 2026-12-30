import { catalog } from '@pelangi/content';
import { applyEvent, emptySave, newChild, parseSave, upgradeV1, type AgeGroup, type ChildSave, type GameEvent, type Lang, type Profile, type SaveFile } from '@pelangi/game-core';
import { del, get, set as put } from 'idb-keyval';
import { useEffect } from 'react';
import { create } from 'zustand';

const KEY = 'pelangi:save';
const OLD_KEY = 'pelangi:guest';

/** randomUUID only exists on https and localhost; a phone on the home network opens the game over http. */
export const newId = (): string => crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))]
  .map((b, i) => (i === 6 ? (b & 15) | 64 : i === 8 ? (b & 63) | 128 : b).toString(16).padStart(2, '0')).join('').replace(/(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');

type Fact = GameEvent extends infer E ? (E extends GameEvent ? Omit<E, 'id' | 'at'> : never) : never;

interface Store {
  ready: boolean;
  /** False when the browser refuses storage, e.g. some private windows. */
  canSave: boolean;
  save: SaveFile;
  /** How many things are open that must not be interrupted by the rest screen. */
  busy: number;
  load: () => Promise<void>;
  write: (save: SaveFile) => void;
  /** Records something that happened to a child, the active one unless named. */
  dispatch: (fact: Fact, childId?: string) => void;
  addChild: (base: { ageGroup: AgeGroup; avatarId: string; lang: Lang; nickname?: string | null }) => void;
  select: (childId: string) => void;
  changeChild: (childId: string, change: (c: ChildSave) => ChildSave) => void;
  /** For deletions: storage first, then the screen, so nothing comes back when the game is closed right after. */
  erase: (change: (save: SaveFile) => SaveFile) => Promise<void>;
  removeChild: (childId: string) => Promise<void>;
}

export const useStore = create<Store>()((set, state) => ({
  ready: false,
  canSave: true,
  save: emptySave(),
  busy: 0,
  load: async () => {
    if (state().ready) return;
    try {
      const raw = await get(KEY);
      let save = parseSave(raw);
      if (raw && !save) await put(`${KEY}:unreadable`, raw); // keep it, the next save would overwrite it
      if (!save) {
        save = upgradeV1(await get(OLD_KEY), newId, catalog); // the old copy stays where it is
        if (save) await put(KEY, save);
      }
      set({ save: save ?? emptySave(), ready: true });
    } catch {
      set({ ready: true, canSave: false });
    }
  },
  write: (save) => {
    set({ save });
    put(KEY, save).catch(() => set({ canSave: false }));
  },
  dispatch: (fact, childId) => {
    const event = { ...fact, id: newId(), at: Date.now() } as GameEvent;
    state().changeChild(childId ?? state().save.activeId ?? '', (c) => {
      const profile = applyEvent(c.profile, event, catalog);
      if (profile === c.profile) return c;
      const last = c.outbox.at(-1);
      // Guests keep their whole history, so their minutes are added up instead of listed. Linked children may be sending `last` right now.
      if (!c.linked && event.type === 'time-played' && last?.type === 'time-played' && last.day === event.day && last.seconds + event.seconds <= 3600) {
        return { ...c, profile, outbox: [...c.outbox.slice(0, -1), { ...last, seconds: last.seconds + event.seconds }] };
      }
      return { ...c, profile, outbox: [...c.outbox, event] };
    });
  },
  addChild: ({ nickname = null, ...base }) => {
    const first: GameEvent = { id: newId(), at: Date.now(), type: 'settings', changes: base };
    const child = { ...newChild(newId(), [first], base, catalog), nickname };
    const { save } = state();
    state().write({ ...save, children: [...save.children, child], activeId: child.id });
  },
  select: (activeId) => state().write({ ...state().save, activeId }),
  changeChild: (childId, change) => {
    const { save } = state();
    const children = save.children.map((c) => (c.id === childId ? change(c) : c));
    if (children.some((c, i) => c !== save.children[i])) state().write({ ...save, children });
  },
  erase: async (change) => {
    await put(KEY, change(state().save)).catch(() => set({ canSave: false }));
    state().write(change(state().save)); // again, because the game may have saved something meanwhile
  },
  removeChild: async (childId) => {
    await del(OLD_KEY).then(() => del(`${KEY}:unreadable`)).catch(() => {}); // deleting must not leave old copies behind
    await state().erase((save) => {
      const children = save.children.filter((c) => c.id !== childId);
      return { ...save, children, activeId: save.activeId === childId ? children[0]?.id ?? null : save.activeId };
    });
  },
}));

/** While mounted, the rest screen waits. */
export function useBusy() {
  useEffect(() => {
    useStore.setState((s) => ({ busy: s.busy + 1 }));
    return () => useStore.setState((s) => ({ busy: s.busy - 1 }));
  }, []);
}

export const activeChild = (save: SaveFile) => save.children.find((c) => c.id === save.activeId) ?? null;
export type { Profile };
