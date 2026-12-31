import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { avatars, isUnlocked, worlds } from '@pelangi/content';
import { AGES, parseEvent, type AgeGroup, type GameEvent, type Lang, type Profile } from '@pelangi/game-core';
import { Transform } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { AllowDevice, ParentId } from './auth.guard.ts';
import { ContentService } from './content.service.ts';
import { ApiError, notFound, TEXT, tooMany } from './http.ts';
import { PrismaService } from './prisma.service.ts';
import { DAY, ProgressService } from './progress.service.ts';

const MAX_OPEN_SESSIONS = 200; // per child in a day
const AVATARS = avatars.map((a) => a.id);
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

class NewChildDto {
  /** The id the device already uses, so its history can follow. */
  @IsOptional() @IsUUID() id?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(50) @Matches(TEXT) nickname?: string | null;
  @IsIn(AGES) ageGroup: AgeGroup;
  @IsIn(AVATARS) avatarId: string;
  @IsIn(['id', 'en']) lang: Lang;
}
class ChangeChildDto {
  @ValidateIf((_, v) => v !== undefined && v !== null) @Transform(trim) @IsString() @MaxLength(50) @Matches(TEXT) nickname?: string | null;
  @ValidateIf((_, v) => v !== undefined) @IsIn(AGES) ageGroup?: AgeGroup;
  @ValidateIf((_, v) => v !== undefined) @IsIn(AVATARS) avatarId?: string;
  @ValidateIf((_, v) => v !== undefined) @IsIn(['id', 'en']) lang?: Lang;
  @ValidateIf((_, v) => v !== undefined) @IsBoolean() sound?: boolean;
  @ValidateIf((_, v) => v !== undefined) @IsBoolean() music?: boolean;
}
class SyncDto { @IsArray() @ArrayMaxSize(500) events: unknown[]; }
class StartSessionDto {
  @IsUUID() childId: string;
  @Matches(/^[a-z0-9-]{1,50}$/) game: string;
  @IsOptional() @Matches(/^[a-z0-9-]{1,50}$/) quest?: string;
}
class SessionDto {
  @IsInt() @Min(0) @Max(86_400) seconds: number;
  @IsInt() @Min(0) @Max(20) score: number;
  @IsInt() @Min(1) @Max(20) rounds: number;
}

@Controller('children')
export class ChildrenController {
  constructor(private readonly prisma: PrismaService, private readonly progress: ProgressService) {}

  private async view(c: { id: string; nickname: string | null; createdAt: Date }, profile?: Profile) {
    return { id: c.id, nickname: c.nickname, createdAt: c.createdAt, profile: profile ?? await this.progress.load(c.id) };
  }

  @Get()
  async list(@ParentId() parentId: string) {
    const children = await this.prisma.db.child.findMany({ where: { parentId }, orderBy: { createdAt: 'asc' } });
    return Promise.all(children.map((c) => this.view(c)));
  }

  @Post()
  async create(@ParentId() parentId: string, @Body() dto: NewChildDto) {
    const { db } = this.prisma;
    const old = dto.id && await db.child.findUnique({ where: { id: dto.id } });
    if (old) {
      if (old.parentId !== parentId) throw new ApiError(409, 'child_exists', 'This profile id is in use');
      return this.view(old); // sent twice because the first answer got lost
    }
    return this.view(await this.progress.create(parentId, dto));
  }

  @Get(':id')
  async one(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string) { return this.view(await this.progress.own(parentId, id)); }

  @Patch(':id')
  async change(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string, @Body() { nickname, ...changes }: ChangeChildDto) {
    await this.progress.own(parentId, id);
    if (nickname !== undefined) await this.prisma.db.child.update({ where: { id }, data: { nickname: nickname || null } });
    const given = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    if (Object.keys(given).length) await this.progress.settings(parentId, id, randomUUID(), given);
    return this.one(parentId, id);
  }

  @Delete(':id')
  async remove(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string) {
    const { count } = await this.prisma.db.child.deleteMany({ where: { id, parentId } });
    if (!count) throw notFound();
  }

  /** The device sends facts and gets the child's full state back. Damaged facts are counted, not refused, or they would block all later ones. */
  @AllowDevice() @HttpCode(200) @Post(':id/sync')
  async sync(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SyncDto) {
    const events = dto.events.map(parseEvent).filter((e): e is GameEvent => e !== null);
    const profile = await this.progress.apply(parentId, id, events);
    return { ...await this.view(await this.progress.own(parentId, id), profile), ignored: dto.events.length - events.length };
  }
}

/** For clients that play online. The game itself works offline and sends finished sessions with sync. */
@Controller('game-sessions')
export class SessionsController {
  constructor(private readonly prisma: PrismaService, private readonly progress: ProgressService, private readonly content: ContentService) {}

  private async open(parentId: string, id: string) {
    const s = await this.prisma.db.gameSession.findFirst({ where: { id, child: { parentId } } });
    if (!s) throw notFound();
    if (s.completed) throw new ApiError(409, 'already_completed', 'This session is finished');
    return s;
  }

  @Post()
  async start(@ParentId() parentId: string, @Body() dto: StartSessionDto) {
    await this.progress.own(parentId, dto.childId);
    const miniGameId = this.content.games.id.get(dto.game);
    const questId = dto.quest === undefined ? null : this.content.quests.id.get(dto.quest);
    if (!miniGameId || questId === undefined) throw notFound();
    const open = await this.prisma.db.gameSession.count({ where: { childId: dto.childId, completed: false, startedAt: { gte: new Date(Date.now() - DAY) } } });
    if (open >= MAX_OPEN_SESSIONS) throw tooMany();
    const { id, startedAt } = await this.prisma.db.gameSession.create({ data: { childId: dto.childId, eventId: randomUUID(), miniGameId, questId } });
    return { id, startedAt };
  }

  @Patch(':id')
  async update(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SessionDto) {
    await this.open(parentId, id);
    const { count } = await this.prisma.db.gameSession.updateMany({ where: { id, completed: false }, data: { durationSeconds: dto.seconds, score: Math.min(dto.score, dto.rounds), rounds: dto.rounds } });
    return { updated: count === 1 };
  }

  @HttpCode(200) @Post(':id/complete')
  async complete(@ParentId() parentId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: SessionDto) {
    const s = await this.open(parentId, id);
    const profile = await this.progress.apply(parentId, s.childId, [{
      id: s.eventId, at: Date.now(), type: 'game-finished', quest: s.questId ? this.content.quests.code.get(s.questId) : undefined,
      session: { game: this.content.games.code.get(s.miniGameId)!, startedAt: s.startedAt.getTime(), seconds: dto.seconds, score: Math.min(dto.score, dto.rounds), rounds: dto.rounds },
    }]);
    return { stars: profile.stars, coins: profile.coins, stickers: profile.stickers, animals: profile.animals };
  }
}

@Controller()
export class ChildDataController {
  constructor(private readonly prisma: PrismaService, private readonly progress: ProgressService, private readonly content: ContentService) {}

  @Get('progress/:childId')
  async worlds(@ParentId() parentId: string, @Param('childId', ParseUUIDPipe) childId: string) {
    const child = await this.progress.own(parentId, childId);
    const rows = await this.prisma.db.childProgress.findMany({ where: { childId } });
    const profile = await this.progress.load(childId);
    const { quests, levels } = profile;
    return {
      stars: child.stars, coins: child.coins, quests, levels,
      worlds: worlds.map((w, i) => {
        const row = rows.find((r) => this.content.worlds.code.get(r.worldId) === w.id);
        return { id: w.id, name: w.name, totalStars: row?.totalStars ?? 0, completedQuests: row?.completedQuests ?? 0, quests: w.quests.length, unlocked: isUnlocked(profile, i) };
      }),
    };
  }

  @Get('rewards/:childId')
  async rewards(@ParentId() parentId: string, @Param('childId', ParseUUIDPipe) childId: string) {
    await this.progress.own(parentId, childId);
    const { stars, coins, stickers, animals, accessories } = await this.progress.load(childId);
    return { stars, coins, stickers, animals, accessories };
  }

  @Get('achievements/:childId')
  async achievements(@ParentId() parentId: string, @Param('childId', ParseUUIDPipe) childId: string) {
    await this.progress.own(parentId, childId);
    const rows = await this.prisma.db.childAchievement.findMany({ where: { childId }, include: { achievement: true }, orderBy: { createdAt: 'asc' } });
    return rows.map(({ achievement: a, createdAt }) => ({ code: a.code, name: a.name, icon: a.icon, earnedAt: createdAt }));
  }
}
