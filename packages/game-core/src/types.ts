export type Lang = 'id' | 'en';
export type Text = Record<Lang, string>;
/** `english` is read by an English voice after the sentence itself. */
export interface Spoken extends Text { english?: string }
export type YoungAge = '3-4' | '4-5' | '5-6';
export type OlderAge = '7-9' | '10-12' | '13-15';
export type AgeGroup = YoungAge | OlderAge;
export const AGES: readonly AgeGroup[] = ['3-4', '4-5', '5-6', '7-9', '10-12', '13-15'];
/** From 7 the games ask for reading, calculating and remembering, so they follow their own rules. */
export const isOlder = (age: AgeGroup): age is OlderAge => age === '7-9' || age === '10-12' || age === '13-15';
export interface Vec2 { x: number; z: number }

export interface MiniGameRef {
  code: string;
  /** Which content the game uses, e.g. the object to count or the picture to puzzle. */
  theme?: string;
}

export interface QuestDef {
  id: string;
  npcId: string;
  title: Text;
  /** Id of the thing to find. */
  item: string;
  /** One entry per object to find. Empty when the friend only wants to play. */
  spots: Vec2[];
  miniGame: MiniGameRef;
  reward: { coins: number; sticker: string; animal?: string };
  lines: { intro: Spoken[]; reminder: Text[]; found: Text[]; thanks: Text[] };
}

export interface QuestProgress {
  status: 'collecting' | 'returning' | 'completed';
  /** Indexes into QuestDef.spots. */
  found: number[];
}

export interface GameSession {
  id: string;
  game: string;
  startedAt: number;
  seconds: number;
  /** Rounds solved on the first try. Used for difficulty and parent reports, never shown to the child. */
  score: number;
  rounds: number;
  /** What did not go well: English words and rules that come back in the next play, or kinds of brain teasers for the parent report. */
  missed?: string[];
}

/** Everything a child or parent can choose. The newest choice wins, per field. */
export interface Settings {
  ageGroup: AgeGroup;
  avatarId: string;
  lang: Lang;
  sound: boolean;
  music: boolean;
  /** Accessory being worn. */
  wearing: string | null;
  /** Screen time per day in minutes; null means no limit. */
  dailyMinutes: number | null;
}

export interface Profile extends Settings {
  version: 2;
  settingsAt: Partial<Record<keyof Settings, number>>;
  stars: number;
  coins: number;
  stickers: string[];
  animals: string[];
  accessories: string[];
  quests: Record<string, QuestProgress>;
  levels: Record<string, number>;
  sessions: GameSession[];
  /** Seconds played per local day, keyed YYYY-MM-DD. */
  playDays: Record<string, number>;
}

/**
 * Progress is a list of small facts. The same facts update the device and, later, the server;
 * each has its own id, so sending one twice changes nothing.
 */
export type GameEvent = { id: string; at: number } & (
  | { type: 'quest-started'; quest: string }
  | { type: 'item-found'; quest: string; spot: number }
  | { type: 'game-finished'; session: Omit<GameSession, 'id'>; quest?: string }
  | { type: 'accessory-bought'; accessory: string }
  | { type: 'settings'; changes: Partial<Settings> }
  | { type: 'time-played'; day: string; seconds: number }
);

/** What the rules need to know about the content. */
export interface Catalog {
  quests: Map<string, QuestDef>;
  /** Accessory id to price in coins. */
  prices: Map<string, number>;
  games: Set<string>;
  avatars: Set<string>;
}
