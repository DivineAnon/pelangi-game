import { Injectable } from '@nestjs/common';
import { allQuests, catalog, earnedBadges, isUnlocked, worldDone, worlds } from '@pelangi/content';
import { applyEvent, newProfile, STARS_PER_GAME, type AgeGroup, type GameEvent, type Lang, type Profile, type Settings } from '@pelangi/game-core';
import { ContentService } from './content.service.ts';
import { AgeGroup as DbAge } from './generated/enums.ts';
import { ApiError, notFound, tooMany } from './http.ts';
import { PrismaService, type Tx } from './prisma.service.ts';

const ages = { '3-4': DbAge.AGE_3_4, '4-5': DbAge.AGE_4_5, '5-6': DbAge.AGE_5_6, '7-9': DbAge.AGE_7_9, '10-12': DbAge.AGE_10_12, '13-15': DbAge.AGE_13_15 } as const;
export const toDbAge = (a: AgeGroup) => ages[a];
export const fromDbAge = (a: DbAge) => (Object.keys(ages) as AgeGroup[]).find((k) => ages[k] === a)!;

const MAX_CHILDREN = 10;
export const DAY = 86_400_000;
const MAX_EVENTS = 20_000; // per child in a day, far above real play; the device keeps the rest and sends it later
const RECENT = 200; // the same number of sessions the device keeps
const toDay = (day: string) => new Date(`${day}T00:00:00Z`);

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService, private readonly content: ContentService) {}

  /** Refuses children of other parents with the same answer as children that do not exist. */
  async own(parentId: string, childId: string, db: Tx = this.prisma.db) {
    const child = await db.child.findFirst({ where: { id: childId, parentId } });
    if (!child) throw notFound();
    return child;
  }

  async load(childId: string, db: Tx = this.prisma.db): Promise<Profile> {
    const c = await db.child.findUniqueOrThrow({
      where: { id: childId },
      include: {
        settings: true, controls: true, quests: true, levels: true,
        rewards: { orderBy: { createdAt: 'asc' } },
        playDays: { orderBy: { day: 'desc' }, take: 60 },
        sessions: { where: { completed: true }, orderBy: { completedAt: 'desc' }, take: RECENT },
      },
    });
    const { content } = this;
    const own = (type: string) => c.rewards.map((r) => content.rewards.code.get(r.rewardId)!.split(':')).filter(([t]) => t === type).map(([, code]) => code!);
    return {
      ...newProfile(fromDbAge(c.ageGroup), content.avatars.code.get(c.avatarId)!, (c.settings?.lang ?? 'id') as Lang),
      sound: c.settings?.sound ?? true, music: c.settings?.music ?? true, wearing: c.settings?.wearing ?? null,
      settingsAt: (c.settings?.changedAt ?? {}) as Profile['settingsAt'],
      dailyMinutes: c.controls?.dailyMinutes ?? null,
      stars: c.stars, coins: c.coins, stickers: own('sticker'), animals: own('animal'), accessories: own('accessory'),
      quests: Object.fromEntries(c.quests.map((q) => [content.quests.code.get(q.questId)!, { status: q.status, found: q.found }])),
      levels: Object.fromEntries(c.levels.map((l) => [content.games.code.get(l.miniGameId)!, l.level])),
      sessions: c.sessions.reverse().map((s) => ({
        id: s.eventId, game: content.games.code.get(s.miniGameId)!, startedAt: s.startedAt.getTime(), seconds: s.durationSeconds, score: s.score, rounds: s.rounds, ...(s.missed.length ? { missed: s.missed } : {}),
      })),
      playDays: Object.fromEntries(c.playDays.map((d) => [d.day.toISOString().slice(0, 10), d.seconds])),
    };
  }

  /** Applies facts with the same rules as the device. Facts seen before change nothing, so a device may always send again. */
  apply(parentId: string, childId: string, incoming: GameEvent[]): Promise<Profile> {
    return this.prisma.db.$transaction(async (tx) => {
      // The lock makes two devices of one child wait for each other.
      const mine = await tx.$queryRaw<unknown[]>`SELECT id FROM children WHERE id = ${childId}::uuid AND parent_id = ${parentId}::uuid FOR UPDATE`;
      if (!mine.length) throw notFound();
      const before = await this.load(childId, tx);
      const seen = new Set((await tx.syncEvent.findMany({ where: { childId, eventId: { in: incoming.map((e) => e.id) } }, select: { eventId: true } })).map((e) => e.eventId));
      const now = Date.now();
      const events = incoming
        .filter((e) => !seen.has(e.id) && seen.add(e.id))
        .map((e) => ({ ...e, at: Math.min(e.at, now) })); // a clock set to the future must not win forever
      if (!events.length) return before;
      if (await tx.syncEvent.count({ where: { childId, createdAt: { gte: new Date(now - DAY) } } }) + events.length > MAX_EVENTS) throw tooMany();

      let after = before;
      const played: { event: Extract<GameEvent, { type: 'game-finished' }>; questId: string | null; worldId: string | null }[] = [];
      for (const event of events) {
        const next = applyEvent(after, event, catalog);
        if (next !== after && event.type === 'game-finished') {
          const quest = event.quest ? catalog.quests.get(event.quest) : undefined;
          const fits = quest?.miniGame.code === event.session.game ? quest : undefined;
          played.push({
            event, questId: fits ? this.content.quests.id.get(fits.id)! : null,
            worldId: fits ? worlds.find((w) => w.quests.includes(allQuests.find((q) => q.id === fits.id)!))!.id : null,
          });
        }
        after = next;
      }
      await tx.syncEvent.createMany({ data: events.map((e) => ({ childId, eventId: e.id, type: e.type, happenedAt: new Date(e.at) })) });
      await this.store(tx, childId, before, after, played);
      return this.load(childId, tx);
    }, { timeout: 15_000 });
  }

  /** Writes only what differs. */
  private async store(tx: Tx, childId: string, before: Profile, after: Profile, played: { event: Extract<GameEvent, { type: 'game-finished' }>; questId: string | null; worldId: string | null }[]) {
    const { content } = this;
    await tx.child.update({
      where: { id: childId },
      data: { stars: after.stars, coins: after.coins, ageGroup: toDbAge(after.ageGroup), avatarId: content.avatars.id.get(after.avatarId)! },
    });
    if (after.settingsAt !== before.settingsAt) {
      const { lang, sound, music, wearing } = after;
      const settings = { lang, sound, music, wearing, changedAt: after.settingsAt };
      await tx.childSettings.upsert({ where: { childId }, create: { childId, ...settings }, update: settings });
    }
    if (after.dailyMinutes !== before.dailyMinutes) {
      await tx.parentControls.upsert({ where: { childId }, create: { childId, dailyMinutes: after.dailyMinutes }, update: { dailyMinutes: after.dailyMinutes } });
    }
    for (const { event: { id: eventId, session: s, at }, questId } of played) {
      const data = {
        miniGameId: content.games.id.get(s.game)!, questId, score: s.score, rounds: s.rounds, missed: s.missed ?? [], durationSeconds: s.seconds,
        completed: true, startedAt: new Date(s.startedAt), completedAt: new Date(at),
      };
      await tx.gameSession.upsert({ where: { childId_eventId: { childId, eventId } }, create: { childId, eventId, ...data }, update: data });
    }
    for (const [code, q] of Object.entries(after.quests)) {
      if (q === before.quests[code]) continue;
      const questId = content.quests.id.get(code)!;
      await tx.questProgress.upsert({ where: { childId_questId: { childId, questId } }, create: { childId, questId, ...q }, update: q });
    }
    for (const [code, level] of Object.entries(after.levels)) {
      if (level === before.levels[code]) continue;
      const miniGameId = content.games.id.get(code)!;
      await tx.childGameLevel.upsert({ where: { childId_miniGameId: { childId, miniGameId } }, create: { childId, miniGameId, level }, update: { level } });
    }
    for (const [key, seconds] of Object.entries(after.playDays)) {
      if (seconds === before.playDays[key]) continue;
      const day = toDay(key);
      // `load` leaves out days older than its window, so the stored total is read here.
      const old = before.playDays[key] ?? (await tx.childPlayDay.findUnique({ where: { childId_day: { childId, day } } }))?.seconds ?? 0;
      const total = Math.min(86_400, old + seconds - (before.playDays[key] ?? 0));
      await tx.childPlayDay.upsert({ where: { childId_day: { childId, day } }, create: { childId, day, seconds: total }, update: { seconds: total } });
    }
    const gained = ([['sticker', 'stickers'], ['animal', 'animals'], ['accessory', 'accessories']] as const)
      .flatMap(([type, list]) => after[list].filter((code) => !before[list].includes(code)).map((code) => ({ childId, rewardId: content.rewards.id.get(`${type}:${code}`)! })));
    if (gained.length) await tx.childReward.createMany({ data: gained });
    const had = earnedBadges(before);
    const badges = earnedBadges(after).filter((b) => !had.includes(b)).map((b) => ({ childId, achievementId: content.achievements.id.get(b)! }));
    if (badges.length) await tx.childAchievement.createMany({ data: badges, skipDuplicates: true });
    for (const [i, world] of worlds.entries()) {
      const stars = played.filter((p) => p.worldId === world.id).length * STARS_PER_GAME;
      const [completedQuests, unlocked] = [worldDone(after, world.id), isUnlocked(after, i)];
      if (!stars && completedQuests === worldDone(before, world.id) && unlocked === isUnlocked(before, i)) continue;
      const worldId = content.worlds.id.get(world.id)!;
      await tx.childProgress.upsert({
        where: { childId_worldId: { childId, worldId } },
        create: { childId, worldId, completedQuests, unlocked, totalStars: stars }, update: { completedQuests, unlocked, totalStars: { increment: stars } },
      });
    }
  }

  async create(parentId: string, c: { id?: string; nickname?: string | null; ageGroup: AgeGroup; avatarId: string; lang: Lang }) {
    return this.prisma.db.$transaction(async (tx) => {
      // The lock makes simultaneous requests wait, so together they cannot pass the limit.
      await tx.$queryRaw`SELECT id FROM parents WHERE id = ${parentId}::uuid FOR UPDATE`;
      if (await tx.child.count({ where: { parentId } }) >= MAX_CHILDREN) throw new ApiError(409, 'too_many_children', `At most ${MAX_CHILDREN} children`);
      return tx.child.create({
        data: {
          id: c.id, parentId, nickname: c.nickname || null, ageGroup: toDbAge(c.ageGroup), avatarId: this.content.avatars.id.get(c.avatarId)!,
          settings: { create: { lang: c.lang } }, controls: { create: {} },
          progress: { create: worlds.map((w, i) => ({ worldId: this.content.worlds.id.get(w.id)!, unlocked: i === 0 })) },
        },
      });
    });
  }

  settings(parentId: string, childId: string, id: string, changes: Partial<Settings>) {
    return this.apply(parentId, childId, [{ id, at: Date.now(), type: 'settings', changes }]);
  }
}
