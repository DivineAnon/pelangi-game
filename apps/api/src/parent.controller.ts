import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { categoryNames, categoryOf, POLICY_VERSION } from '@pelangi/content';
import { buildReport } from '@pelangi/game-core';
import { Transform, Type } from 'class-transformer';
import { Equals, IsEmail, IsInt, IsOptional, IsString, Length, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { AllowDevice, ParentId, Public, SessionId, type Claims } from './auth.guard.ts';
import { ContentService } from './content.service.ts';
import { ApiError, TEXT } from './http.ts';
import { checkPassword, hashPassword } from './passwords.ts';
import { PrismaService } from './prisma.service.ts';
import { ProgressService } from './progress.service.ts';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

class LoginDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)) @IsEmail() @MaxLength(255) email: string;
  @IsString() @Length(1, 200) password: string;
}
class RegisterDto extends LoginDto {
  @IsString() @Length(10, 200) declare password: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(100) @Matches(TEXT) displayName?: string;
  /** The parent agreed to the processing of their child's data. */
  @Equals(true) consent: true;
  @IsString() @Length(1, 20) @Matches(TEXT) consentVersion: string;
}
class ParentDto { @ValidateIf((_, v) => v !== null) @Transform(trim) @IsString() @MaxLength(100) @Matches(TEXT) displayName: string | null; }
class PasswordDto { @IsString() @Length(1, 200) password: string; }
class NewPasswordDto extends PasswordDto { @IsString() @Length(10, 200) newPassword: string; }
class ControlsDto { @ValidateIf((_, v) => v !== null) @IsInt() @Min(5) @Max(600) dailyMinutes: number | null; }
class ReportDto { @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(366) days = 30; }

const slow = Throttle({ default: { limit: Number(process.env.LOGIN_LIMIT ?? 10), ttl: 60_000 } });
const DEVICE_SECONDS = 365 * 24 * 3600;
const unknownParent = hashPassword(randomUUID()); // checked for unknown emails, so both answers take equally long

@Controller('parent')
export class ParentController {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService, private readonly progress: ProgressService, private readonly content: ContentService) {}

  private async session(p: { id: string; email: string; displayName: string | null; tokenVersion: number }) {
    const sid = randomUUID();
    const sign = (scope: Claims['scope'], expiresIn: number) => this.jwt.signAsync({ sub: p.id, scope, v: p.tokenVersion, sid } satisfies Claims, { expiresIn });
    return {
      parent: { id: p.id, email: p.email, displayName: p.displayName },
      token: await sign('parent', 30 * 60), deviceToken: await sign('device', DEVICE_SECONDS),
    };
  }

  private async verified(id: string, password: string) {
    const parent = await this.prisma.db.parent.findUniqueOrThrow({ where: { id } });
    if (!(await checkPassword(password, parent.passwordHash))) throw new ApiError(403, 'wrong_password', 'Wrong password');
    return parent;
  }

  @Public() @slow @Post('register')
  async register(@Body() dto: RegisterDto) {
    // An older copy of the game shows an older policy, and the parent agrees to what they read.
    if (dto.consentVersion !== POLICY_VERSION) throw new ApiError(409, 'policy_changed', 'The privacy policy has changed');
    const { db } = this.prisma;
    const taken = () => new ApiError(409, 'email_taken', 'This email already has an account');
    if (await db.parent.findUnique({ where: { email: dto.email }, select: { id: true } })) throw taken();
    const data = { email: dto.email, passwordHash: await hashPassword(dto.password), displayName: dto.displayName || null, consentVersion: dto.consentVersion, consentAt: new Date() };
    const parent = await db.parent.create({ data }).catch((e) => { throw e.code === 'P2002' ? taken() : e; });
    return this.session(parent);
  }

  @Public() @slow @HttpCode(200) @Post('login')
  async login(@Body() dto: LoginDto) {
    const parent = await this.prisma.db.parent.findUnique({ where: { email: dto.email } });
    const ok = await checkPassword(dto.password, parent?.passwordHash ?? await unknownParent);
    if (!parent || !ok) throw new ApiError(401, 'wrong_login', 'Wrong email or password');
    return this.session(parent);
  }

  /** Ends this sign-in only. The device token is enough, because the parent token is usually gone by then. */
  @AllowDevice() @HttpCode(200) @Post('logout')
  async logout(@ParentId() parentId: string, @SessionId() id: string) {
    const { endedSession } = this.prisma.db;
    await endedSession.createMany({ data: [{ id, parentId }], skipDuplicates: true });
    await endedSession.deleteMany({ where: { parentId, createdAt: { lt: new Date(Date.now() - DEVICE_SECONDS * 1000) } } }); // expired by themselves
  }

  @Get('me')
  me(@ParentId() id: string) {
    return this.prisma.db.parent.findUnique({ where: { id }, select: { id: true, email: true, displayName: true, consentVersion: true, consentAt: true, createdAt: true } });
  }

  @Patch('me')
  update(@ParentId() id: string, @Body() dto: ParentDto) {
    return this.prisma.db.parent.update({ where: { id }, data: { displayName: dto.displayName || null }, select: { id: true, email: true, displayName: true } });
  }

  /** Signs out every device, including this one, which gets new tokens. */
  @slow @HttpCode(200) @Post('password')
  async password(@ParentId() id: string, @Body() dto: NewPasswordDto) {
    await this.verified(id, dto.password);
    return this.session(await this.prisma.db.parent.update({ where: { id }, data: { passwordHash: await hashPassword(dto.newPassword), tokenVersion: { increment: 1 } } }));
  }

  /** Removes the account and, through the foreign keys, everything about its children. */
  @slow @Delete('me')
  async remove(@ParentId() id: string, @Body() dto: PasswordDto) {
    await this.verified(id, dto.password);
    await this.prisma.db.parent.delete({ where: { id } });
  }

  /** Everything stored about this family, in a readable form. */
  @Get('export')
  async export(@ParentId() id: string) {
    const parent = await this.me(id);
    const children = await this.prisma.db.child.findMany({ where: { parentId: id }, orderBy: { createdAt: 'asc' } });
    return {
      exportedAt: new Date(), parent,
      children: await Promise.all(children.map(async (c) => ({
        id: c.id, nickname: c.nickname, createdAt: c.createdAt, profile: await this.progress.load(c.id),
        sessions: (await this.prisma.db.gameSession.findMany({ where: { childId: c.id }, orderBy: { startedAt: 'asc' } }))
          .map((s) => ({ game: this.content.games.code.get(s.miniGameId), quest: s.questId && this.content.quests.code.get(s.questId), startedAt: s.startedAt, seconds: s.durationSeconds, score: s.score, rounds: s.rounds, completed: s.completed })),
        playDays: (await this.prisma.db.childPlayDay.findMany({ where: { childId: c.id }, orderBy: { day: 'asc' } })).map((d) => ({ day: d.day.toISOString().slice(0, 10), seconds: d.seconds })),
        achievements: (await this.prisma.db.childAchievement.findMany({ where: { childId: c.id }, include: { achievement: true } })).map((a) => ({ code: a.achievement.code, earnedAt: a.createdAt })),
      }))),
    };
  }

  @Get('reports/:childId')
  async report(@ParentId() id: string, @Param('childId', ParseUUIDPipe) childId: string, @Query() { days }: ReportDto) {
    await this.progress.own(id, childId);
    const { db } = this.prisma;
    const since = new Date(Date.now() - days * 86_400_000);
    const [sessions, playDays, quests] = await Promise.all([
      db.gameSession.findMany({ where: { childId, completed: true, startedAt: { gte: since } }, orderBy: { startedAt: 'desc' }, select: { eventId: true, miniGameId: true, questId: true, startedAt: true, durationSeconds: true } }),
      db.childPlayDay.findMany({ where: { childId, day: { gte: since } }, orderBy: { day: 'asc' } }),
      db.questProgress.count({ where: { childId, status: 'completed' } }),
    ]);
    const game = (s: { miniGameId: string }) => this.content.games.code.get(s.miniGameId)!;
    return {
      days, questsCompleted: quests,
      // Says how much a child explored, never how well.
      categories: buildReport(sessions.map((s) => ({ game: game(s) })), categoryOf).map((c) => ({ ...c, name: categoryNames[c.category] })),
      playDays: playDays.map((d) => ({ day: d.day.toISOString().slice(0, 10), seconds: d.seconds })),
      history: sessions.slice(0, 50).map((s) => ({ id: s.eventId, game: game(s), quest: s.questId && this.content.quests.code.get(s.questId), startedAt: s.startedAt, seconds: s.durationSeconds })),
    };
  }

  @Get('controls/:childId')
  async controls(@ParentId() id: string, @Param('childId', ParseUUIDPipe) childId: string) {
    await this.progress.own(id, childId);
    return { dailyMinutes: (await this.prisma.db.parentControls.findUnique({ where: { childId } }))?.dailyMinutes ?? null };
  }

  @Put('controls/:childId')
  async setControls(@ParentId() id: string, @Param('childId', ParseUUIDPipe) childId: string, @Body() dto: ControlsDto) {
    return { dailyMinutes: (await this.progress.settings(id, childId, randomUUID(), { dailyMinutes: dto.dailyMinutes })).dailyMinutes };
  }
}
