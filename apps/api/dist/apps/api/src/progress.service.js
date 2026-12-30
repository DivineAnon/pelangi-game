var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { allQuests, catalog, earnedBadges, isUnlocked, worldDone, worlds } from '@pelangi/content';
import { applyEvent, newProfile, STARS_PER_GAME } from '@pelangi/game-core';
import { ContentService } from "./content.service.js";
import { AgeGroup as DbAge } from "./generated/enums.js";
import { notFound } from "./http.js";
import { PrismaService } from "./prisma.service.js";
const ages = { '3-4': DbAge.AGE_3_4, '4-5': DbAge.AGE_4_5, '5-6': DbAge.AGE_5_6 };
export const toDbAge = (a) => ages[a];
export const fromDbAge = (a) => Object.keys(ages).find((k) => ages[k] === a);
const RECENT = 200; // the same number of sessions the device keeps
const toDay = (day) => new Date(`${day}T00:00:00Z`);
let ProgressService = class ProgressService {
    prisma;
    content;
    constructor(prisma, content) {
        this.prisma = prisma;
        this.content = content;
    }
    /** Refuses children of other parents with the same answer as children that do not exist. */
    async own(parentId, childId, db = this.prisma.db) {
        const child = await db.child.findFirst({ where: { id: childId, parentId } });
        if (!child)
            throw notFound();
        return child;
    }
    async load(childId, db = this.prisma.db) {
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
        const own = (type) => c.rewards.map((r) => content.rewards.code.get(r.rewardId).split(':')).filter(([t]) => t === type).map(([, code]) => code);
        return {
            ...newProfile(fromDbAge(c.ageGroup), content.avatars.code.get(c.avatarId), (c.settings?.lang ?? 'id')),
            sound: c.settings?.sound ?? true, music: c.settings?.music ?? true, wearing: c.settings?.wearing ?? null,
            settingsAt: (c.settings?.changedAt ?? {}),
            dailyMinutes: c.controls?.dailyMinutes ?? null,
            stars: c.stars, coins: c.coins, stickers: own('sticker'), animals: own('animal'), accessories: own('accessory'),
            quests: Object.fromEntries(c.quests.map((q) => [content.quests.code.get(q.questId), { status: q.status, found: q.found }])),
            levels: Object.fromEntries(c.levels.map((l) => [content.games.code.get(l.miniGameId), l.level])),
            sessions: c.sessions.reverse().map((s) => ({
                id: s.eventId, game: content.games.code.get(s.miniGameId), startedAt: s.startedAt.getTime(), seconds: s.durationSeconds, score: s.score, rounds: s.rounds,
            })),
            playDays: Object.fromEntries(c.playDays.map((d) => [d.day.toISOString().slice(0, 10), d.seconds])),
        };
    }
    /** Applies facts with the same rules as the device. Facts seen before change nothing, so a device may always send again. */
    apply(parentId, childId, incoming) {
        return this.prisma.db.$transaction(async (tx) => {
            // The lock makes two devices of one child wait for each other.
            const mine = await tx.$queryRaw `SELECT id FROM children WHERE id = ${childId}::uuid AND parent_id = ${parentId}::uuid FOR UPDATE`;
            if (!mine.length)
                throw notFound();
            const before = await this.load(childId, tx);
            const seen = new Set((await tx.syncEvent.findMany({ where: { childId, eventId: { in: incoming.map((e) => e.id) } }, select: { eventId: true } })).map((e) => e.eventId));
            const now = Date.now();
            const events = incoming
                .filter((e) => !seen.has(e.id) && seen.add(e.id))
                .map((e) => ({ ...e, at: Math.min(e.at, now) })); // a clock set to the future must not win forever
            if (!events.length)
                return before;
            let after = before;
            const played = [];
            for (const event of events) {
                const next = applyEvent(after, event, catalog);
                if (next !== after && event.type === 'game-finished') {
                    const quest = event.quest ? catalog.quests.get(event.quest) : undefined;
                    const fits = quest?.miniGame.code === event.session.game ? quest : undefined;
                    played.push({
                        event, questId: fits ? this.content.quests.id.get(fits.id) : null,
                        worldId: fits ? worlds.find((w) => w.quests.includes(allQuests.find((q) => q.id === fits.id))).id : null,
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
    async store(tx, childId, before, after, played) {
        const { content } = this;
        await tx.child.update({
            where: { id: childId },
            data: { stars: after.stars, coins: after.coins, ageGroup: toDbAge(after.ageGroup), avatarId: content.avatars.id.get(after.avatarId) },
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
                miniGameId: content.games.id.get(s.game), questId, score: s.score, rounds: s.rounds, durationSeconds: s.seconds,
                completed: true, startedAt: new Date(s.startedAt), completedAt: new Date(at),
            };
            await tx.gameSession.upsert({ where: { childId_eventId: { childId, eventId } }, create: { childId, eventId, ...data }, update: data });
        }
        for (const [code, q] of Object.entries(after.quests)) {
            if (q === before.quests[code])
                continue;
            const questId = content.quests.id.get(code);
            await tx.questProgress.upsert({ where: { childId_questId: { childId, questId } }, create: { childId, questId, ...q }, update: q });
        }
        for (const [code, level] of Object.entries(after.levels)) {
            if (level === before.levels[code])
                continue;
            const miniGameId = content.games.id.get(code);
            await tx.childGameLevel.upsert({ where: { childId_miniGameId: { childId, miniGameId } }, create: { childId, miniGameId, level }, update: { level } });
        }
        for (const [key, seconds] of Object.entries(after.playDays)) {
            if (seconds === before.playDays[key])
                continue;
            const day = toDay(key);
            // `load` leaves out days older than its window, so the stored total is read here.
            const old = before.playDays[key] ?? (await tx.childPlayDay.findUnique({ where: { childId_day: { childId, day } } }))?.seconds ?? 0;
            const total = Math.min(86_400, old + seconds - (before.playDays[key] ?? 0));
            await tx.childPlayDay.upsert({ where: { childId_day: { childId, day } }, create: { childId, day, seconds: total }, update: { seconds: total } });
        }
        const gained = [['sticker', 'stickers'], ['animal', 'animals'], ['accessory', 'accessories']]
            .flatMap(([type, list]) => after[list].filter((code) => !before[list].includes(code)).map((code) => ({ childId, rewardId: content.rewards.id.get(`${type}:${code}`) })));
        if (gained.length)
            await tx.childReward.createMany({ data: gained });
        const had = earnedBadges(before);
        const badges = earnedBadges(after).filter((b) => !had.includes(b)).map((b) => ({ childId, achievementId: content.achievements.id.get(b) }));
        if (badges.length)
            await tx.childAchievement.createMany({ data: badges, skipDuplicates: true });
        for (const [i, world] of worlds.entries()) {
            const stars = played.filter((p) => p.worldId === world.id).length * STARS_PER_GAME;
            const [completedQuests, unlocked] = [worldDone(after, world.id), isUnlocked(after, i)];
            if (!stars && completedQuests === worldDone(before, world.id) && unlocked === isUnlocked(before, i))
                continue;
            const worldId = content.worlds.id.get(world.id);
            await tx.childProgress.upsert({
                where: { childId_worldId: { childId, worldId } },
                create: { childId, worldId, completedQuests, unlocked, totalStars: stars }, update: { completedQuests, unlocked, totalStars: { increment: stars } },
            });
        }
    }
    async create(parentId, c) {
        return this.prisma.db.child.create({
            data: {
                id: c.id, parentId, nickname: c.nickname || null, ageGroup: toDbAge(c.ageGroup), avatarId: this.content.avatars.id.get(c.avatarId),
                settings: { create: { lang: c.lang } }, controls: { create: {} },
                progress: { create: worlds.map((w, i) => ({ worldId: this.content.worlds.id.get(w.id), unlocked: i === 0 })) },
            },
        });
    }
    settings(parentId, childId, id, changes) {
        return this.apply(parentId, childId, [{ id, at: Date.now(), type: 'settings', changes }]);
    }
};
ProgressService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService, ContentService])
], ProgressService);
export { ProgressService };
//# sourceMappingURL=progress.service.js.map