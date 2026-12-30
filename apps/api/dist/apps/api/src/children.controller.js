var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { avatars, worlds } from '@pelangi/content';
import { parseEvent } from '@pelangi/game-core';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { AllowDevice, ParentId } from "./auth.guard.js";
import { ContentService } from "./content.service.js";
import { ApiError, notFound } from "./http.js";
import { PrismaService } from "./prisma.service.js";
import { ProgressService } from "./progress.service.js";
const MAX_CHILDREN = 10;
const AGES = ['3-4', '4-5', '5-6'];
const AVATARS = avatars.map((a) => a.id);
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
class NewChildDto {
    /** The id the device already uses, so its history can follow. */
    id;
    nickname;
    ageGroup;
    avatarId;
    lang;
}
__decorate([
    IsOptional(),
    IsUUID(),
    __metadata("design:type", String)
], NewChildDto.prototype, "id", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(50),
    __metadata("design:type", Object)
], NewChildDto.prototype, "nickname", void 0);
__decorate([
    IsIn(AGES),
    __metadata("design:type", String)
], NewChildDto.prototype, "ageGroup", void 0);
__decorate([
    IsIn(AVATARS),
    __metadata("design:type", String)
], NewChildDto.prototype, "avatarId", void 0);
__decorate([
    IsIn(['id', 'en']),
    __metadata("design:type", String)
], NewChildDto.prototype, "lang", void 0);
class ChangeChildDto {
    nickname;
    ageGroup;
    avatarId;
    lang;
    sound;
    music;
}
__decorate([
    ValidateIf((_, v) => v !== undefined && v !== null),
    Transform(trim),
    IsString(),
    MaxLength(50),
    __metadata("design:type", Object)
], ChangeChildDto.prototype, "nickname", void 0);
__decorate([
    ValidateIf((_, v) => v !== undefined),
    IsIn(AGES),
    __metadata("design:type", String)
], ChangeChildDto.prototype, "ageGroup", void 0);
__decorate([
    ValidateIf((_, v) => v !== undefined),
    IsIn(AVATARS),
    __metadata("design:type", String)
], ChangeChildDto.prototype, "avatarId", void 0);
__decorate([
    ValidateIf((_, v) => v !== undefined),
    IsIn(['id', 'en']),
    __metadata("design:type", String)
], ChangeChildDto.prototype, "lang", void 0);
__decorate([
    ValidateIf((_, v) => v !== undefined),
    IsBoolean(),
    __metadata("design:type", Boolean)
], ChangeChildDto.prototype, "sound", void 0);
__decorate([
    ValidateIf((_, v) => v !== undefined),
    IsBoolean(),
    __metadata("design:type", Boolean)
], ChangeChildDto.prototype, "music", void 0);
class SyncDto {
    events;
}
__decorate([
    IsArray(),
    ArrayMaxSize(500),
    __metadata("design:type", Array)
], SyncDto.prototype, "events", void 0);
class StartSessionDto {
    childId;
    game;
    quest;
}
__decorate([
    IsUUID(),
    __metadata("design:type", String)
], StartSessionDto.prototype, "childId", void 0);
__decorate([
    Matches(/^[a-z0-9-]{1,50}$/),
    __metadata("design:type", String)
], StartSessionDto.prototype, "game", void 0);
__decorate([
    IsOptional(),
    Matches(/^[a-z0-9-]{1,50}$/),
    __metadata("design:type", String)
], StartSessionDto.prototype, "quest", void 0);
class SessionDto {
    seconds;
    score;
    rounds;
}
__decorate([
    IsInt(),
    Min(0),
    Max(86_400),
    __metadata("design:type", Number)
], SessionDto.prototype, "seconds", void 0);
__decorate([
    IsInt(),
    Min(0),
    Max(20),
    __metadata("design:type", Number)
], SessionDto.prototype, "score", void 0);
__decorate([
    IsInt(),
    Min(1),
    Max(20),
    __metadata("design:type", Number)
], SessionDto.prototype, "rounds", void 0);
let ChildrenController = class ChildrenController {
    prisma;
    progress;
    constructor(prisma, progress) {
        this.prisma = prisma;
        this.progress = progress;
    }
    async view(c, profile) {
        return { id: c.id, nickname: c.nickname, createdAt: c.createdAt, profile: profile ?? await this.progress.load(c.id) };
    }
    async list(parentId) {
        const children = await this.prisma.db.child.findMany({ where: { parentId }, orderBy: { createdAt: 'asc' } });
        return Promise.all(children.map((c) => this.view(c)));
    }
    async create(parentId, dto) {
        const { db } = this.prisma;
        const old = dto.id && await db.child.findUnique({ where: { id: dto.id } });
        if (old) {
            if (old.parentId !== parentId)
                throw new ApiError(409, 'child_exists', 'This profile id is in use');
            return this.view(old); // sent twice because the first answer got lost
        }
        if (await db.child.count({ where: { parentId } }) >= MAX_CHILDREN)
            throw new ApiError(409, 'too_many_children', `At most ${MAX_CHILDREN} children`);
        return this.view(await this.progress.create(parentId, dto));
    }
    async one(parentId, id) { return this.view(await this.progress.own(parentId, id)); }
    async change(parentId, id, { nickname, ...changes }) {
        await this.progress.own(parentId, id);
        if (nickname !== undefined)
            await this.prisma.db.child.update({ where: { id }, data: { nickname: nickname || null } });
        const given = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
        if (Object.keys(given).length)
            await this.progress.settings(parentId, id, randomUUID(), given);
        return this.one(parentId, id);
    }
    async remove(parentId, id) {
        const { count } = await this.prisma.db.child.deleteMany({ where: { id, parentId } });
        if (!count)
            throw notFound();
    }
    /** The device sends facts and gets the child's full state back. Damaged facts are counted, not refused, or they would block all later ones. */
    async sync(parentId, id, dto) {
        const events = dto.events.map(parseEvent).filter((e) => e !== null);
        const profile = await this.progress.apply(parentId, id, events);
        return { ...await this.view(await this.progress.own(parentId, id), profile), ignored: dto.events.length - events.length };
    }
};
__decorate([
    Get(),
    __param(0, ParentId()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "list", null);
__decorate([
    Post(),
    __param(0, ParentId()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, NewChildDto]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "create", null);
__decorate([
    Get(':id'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "one", null);
__decorate([
    Patch(':id'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, ChangeChildDto]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "change", null);
__decorate([
    Delete(':id'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "remove", null);
__decorate([
    AllowDevice(),
    HttpCode(200),
    Post(':id/sync'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, SyncDto]),
    __metadata("design:returntype", Promise)
], ChildrenController.prototype, "sync", null);
ChildrenController = __decorate([
    Controller('children'),
    __metadata("design:paramtypes", [PrismaService, ProgressService])
], ChildrenController);
export { ChildrenController };
/** For clients that play online. The game itself works offline and sends finished sessions with sync. */
let SessionsController = class SessionsController {
    prisma;
    progress;
    content;
    constructor(prisma, progress, content) {
        this.prisma = prisma;
        this.progress = progress;
        this.content = content;
    }
    async open(parentId, id) {
        const s = await this.prisma.db.gameSession.findFirst({ where: { id, child: { parentId } } });
        if (!s)
            throw notFound();
        if (s.completed)
            throw new ApiError(409, 'already_completed', 'This session is finished');
        return s;
    }
    async start(parentId, dto) {
        await this.progress.own(parentId, dto.childId);
        const miniGameId = this.content.games.id.get(dto.game);
        const questId = dto.quest === undefined ? null : this.content.quests.id.get(dto.quest);
        if (!miniGameId || questId === undefined)
            throw notFound();
        const { id, startedAt } = await this.prisma.db.gameSession.create({ data: { childId: dto.childId, eventId: randomUUID(), miniGameId, questId } });
        return { id, startedAt };
    }
    async update(parentId, id, dto) {
        await this.open(parentId, id);
        const { count } = await this.prisma.db.gameSession.updateMany({ where: { id, completed: false }, data: { durationSeconds: dto.seconds, score: Math.min(dto.score, dto.rounds), rounds: dto.rounds } });
        return { updated: count === 1 };
    }
    async complete(parentId, id, dto) {
        const s = await this.open(parentId, id);
        const profile = await this.progress.apply(parentId, s.childId, [{
                id: s.eventId, at: Date.now(), type: 'game-finished', quest: s.questId ? this.content.quests.code.get(s.questId) : undefined,
                session: { game: this.content.games.code.get(s.miniGameId), startedAt: s.startedAt.getTime(), seconds: dto.seconds, score: Math.min(dto.score, dto.rounds), rounds: dto.rounds },
            }]);
        return { stars: profile.stars, coins: profile.coins, stickers: profile.stickers, animals: profile.animals };
    }
};
__decorate([
    Post(),
    __param(0, ParentId()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, StartSessionDto]),
    __metadata("design:returntype", Promise)
], SessionsController.prototype, "start", null);
__decorate([
    Patch(':id'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, SessionDto]),
    __metadata("design:returntype", Promise)
], SessionsController.prototype, "update", null);
__decorate([
    HttpCode(200),
    Post(':id/complete'),
    __param(0, ParentId()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, SessionDto]),
    __metadata("design:returntype", Promise)
], SessionsController.prototype, "complete", null);
SessionsController = __decorate([
    Controller('game-sessions'),
    __metadata("design:paramtypes", [PrismaService, ProgressService, ContentService])
], SessionsController);
export { SessionsController };
let ChildDataController = class ChildDataController {
    prisma;
    progress;
    content;
    constructor(prisma, progress, content) {
        this.prisma = prisma;
        this.progress = progress;
        this.content = content;
    }
    async worlds(parentId, childId) {
        const child = await this.progress.own(parentId, childId);
        const rows = await this.prisma.db.childProgress.findMany({ where: { childId } });
        const { quests, levels } = await this.progress.load(childId);
        return {
            stars: child.stars, coins: child.coins, quests, levels,
            worlds: worlds.map((w) => {
                const row = rows.find((r) => this.content.worlds.code.get(r.worldId) === w.id);
                return { id: w.id, name: w.name, totalStars: row?.totalStars ?? 0, completedQuests: row?.completedQuests ?? 0, quests: w.quests.length, unlocked: row?.unlocked ?? false };
            }),
        };
    }
    async rewards(parentId, childId) {
        await this.progress.own(parentId, childId);
        const { stars, coins, stickers, animals, accessories } = await this.progress.load(childId);
        return { stars, coins, stickers, animals, accessories };
    }
    async achievements(parentId, childId) {
        await this.progress.own(parentId, childId);
        const rows = await this.prisma.db.childAchievement.findMany({ where: { childId }, include: { achievement: true }, orderBy: { createdAt: 'asc' } });
        return rows.map(({ achievement: a, createdAt }) => ({ code: a.code, name: a.name, icon: a.icon, earnedAt: createdAt }));
    }
};
__decorate([
    Get('progress/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChildDataController.prototype, "worlds", null);
__decorate([
    Get('rewards/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChildDataController.prototype, "rewards", null);
__decorate([
    Get('achievements/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ChildDataController.prototype, "achievements", null);
ChildDataController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [PrismaService, ProgressService, ContentService])
], ChildDataController);
export { ChildDataController };
//# sourceMappingURL=children.controller.js.map