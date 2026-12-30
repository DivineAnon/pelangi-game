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
import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle } from '@nestjs/throttler';
import { categoryNames, categoryOf } from '@pelangi/content';
import { buildReport } from '@pelangi/game-core';
import { Transform, Type } from 'class-transformer';
import { Equals, IsEmail, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { randomUUID } from 'node:crypto';
import { ParentId, Public } from "./auth.guard.js";
import { ContentService } from "./content.service.js";
import { ApiError } from "./http.js";
import { checkPassword, hashPassword } from "./passwords.js";
import { PrismaService } from "./prisma.service.js";
import { ProgressService } from "./progress.service.js";
const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
class LoginDto {
    email;
    password;
}
__decorate([
    Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)),
    IsEmail(),
    MaxLength(255),
    __metadata("design:type", String)
], LoginDto.prototype, "email", void 0);
__decorate([
    IsString(),
    Length(1, 200),
    __metadata("design:type", String)
], LoginDto.prototype, "password", void 0);
class RegisterDto extends LoginDto {
    displayName;
    /** The parent agreed to the processing of their child's data. */
    consent;
    consentVersion;
}
__decorate([
    IsString(),
    Length(10, 200),
    __metadata("design:type", String)
], RegisterDto.prototype, "password", void 0);
__decorate([
    IsOptional(),
    Transform(trim),
    IsString(),
    MaxLength(100),
    __metadata("design:type", String)
], RegisterDto.prototype, "displayName", void 0);
__decorate([
    Equals(true),
    __metadata("design:type", Boolean)
], RegisterDto.prototype, "consent", void 0);
__decorate([
    IsString(),
    Length(1, 20),
    __metadata("design:type", String)
], RegisterDto.prototype, "consentVersion", void 0);
class ParentDto {
    displayName;
}
__decorate([
    ValidateIf((_, v) => v !== null),
    Transform(trim),
    IsString(),
    MaxLength(100),
    __metadata("design:type", Object)
], ParentDto.prototype, "displayName", void 0);
class PasswordDto {
    password;
}
__decorate([
    IsString(),
    Length(1, 200),
    __metadata("design:type", String)
], PasswordDto.prototype, "password", void 0);
class NewPasswordDto extends PasswordDto {
    newPassword;
}
__decorate([
    IsString(),
    Length(10, 200),
    __metadata("design:type", String)
], NewPasswordDto.prototype, "newPassword", void 0);
class ControlsDto {
    dailyMinutes;
}
__decorate([
    ValidateIf((_, v) => v !== null),
    IsInt(),
    Min(5),
    Max(600),
    __metadata("design:type", Object)
], ControlsDto.prototype, "dailyMinutes", void 0);
class ReportDto {
    days = 30;
}
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(366),
    __metadata("design:type", Object)
], ReportDto.prototype, "days", void 0);
const slow = Throttle({ default: { limit: Number(process.env.LOGIN_LIMIT ?? 10), ttl: 60_000 } });
const unknownParent = hashPassword(randomUUID()); // checked for unknown emails, so both answers take equally long
let ParentController = class ParentController {
    prisma;
    jwt;
    progress;
    content;
    constructor(prisma, jwt, progress, content) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.progress = progress;
        this.content = content;
    }
    async session(p) {
        const sign = (scope, expiresIn) => this.jwt.signAsync({ sub: p.id, scope, v: p.tokenVersion }, { expiresIn });
        return {
            parent: { id: p.id, email: p.email, displayName: p.displayName },
            token: await sign('parent', 30 * 60), deviceToken: await sign('device', 365 * 24 * 3600),
        };
    }
    async verified(id, password) {
        const parent = await this.prisma.db.parent.findUniqueOrThrow({ where: { id } });
        if (!(await checkPassword(password, parent.passwordHash)))
            throw new ApiError(403, 'wrong_password', 'Wrong password');
        return parent;
    }
    async register(dto) {
        const { db } = this.prisma;
        const taken = () => new ApiError(409, 'email_taken', 'This email already has an account');
        if (await db.parent.findUnique({ where: { email: dto.email }, select: { id: true } }))
            throw taken();
        const data = { email: dto.email, passwordHash: await hashPassword(dto.password), displayName: dto.displayName || null, consentVersion: dto.consentVersion, consentAt: new Date() };
        const parent = await db.parent.create({ data }).catch((e) => { throw e.code === 'P2002' ? taken() : e; });
        return this.session(parent);
    }
    async login(dto) {
        const parent = await this.prisma.db.parent.findUnique({ where: { email: dto.email } });
        const ok = await checkPassword(dto.password, parent?.passwordHash ?? await unknownParent);
        if (!parent || !ok)
            throw new ApiError(401, 'wrong_login', 'Wrong email or password');
        return this.session(parent);
    }
    me(id) {
        return this.prisma.db.parent.findUnique({ where: { id }, select: { id: true, email: true, displayName: true, consentVersion: true, consentAt: true, createdAt: true } });
    }
    update(id, dto) {
        return this.prisma.db.parent.update({ where: { id }, data: { displayName: dto.displayName || null }, select: { id: true, email: true, displayName: true } });
    }
    /** Signs out every device, including this one, which gets new tokens. */
    async password(id, dto) {
        await this.verified(id, dto.password);
        return this.session(await this.prisma.db.parent.update({ where: { id }, data: { passwordHash: await hashPassword(dto.newPassword), tokenVersion: { increment: 1 } } }));
    }
    /** Removes the account and, through the foreign keys, everything about its children. */
    async remove(id, dto) {
        await this.verified(id, dto.password);
        await this.prisma.db.parent.delete({ where: { id } });
    }
    /** Everything stored about this family, in a readable form. */
    async export(id) {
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
    async report(id, childId, { days }) {
        await this.progress.own(id, childId);
        const { db } = this.prisma;
        const since = new Date(Date.now() - days * 86_400_000);
        const [sessions, playDays, quests] = await Promise.all([
            db.gameSession.findMany({ where: { childId, completed: true, startedAt: { gte: since } }, orderBy: { startedAt: 'desc' }, select: { eventId: true, miniGameId: true, questId: true, startedAt: true, durationSeconds: true } }),
            db.childPlayDay.findMany({ where: { childId, day: { gte: since } }, orderBy: { day: 'asc' } }),
            db.questProgress.count({ where: { childId, status: 'completed' } }),
        ]);
        const game = (s) => this.content.games.code.get(s.miniGameId);
        return {
            days, questsCompleted: quests,
            // Says how much a child explored, never how well.
            categories: buildReport(sessions.map((s) => ({ game: game(s) })), categoryOf).map((c) => ({ ...c, name: categoryNames[c.category] })),
            playDays: playDays.map((d) => ({ day: d.day.toISOString().slice(0, 10), seconds: d.seconds })),
            history: sessions.slice(0, 50).map((s) => ({ id: s.eventId, game: game(s), quest: s.questId && this.content.quests.code.get(s.questId), startedAt: s.startedAt, seconds: s.durationSeconds })),
        };
    }
    async controls(id, childId) {
        await this.progress.own(id, childId);
        return { dailyMinutes: (await this.prisma.db.parentControls.findUnique({ where: { childId } }))?.dailyMinutes ?? null };
    }
    async setControls(id, childId, dto) {
        return { dailyMinutes: (await this.progress.settings(id, childId, randomUUID(), { dailyMinutes: dto.dailyMinutes })).dailyMinutes };
    }
};
__decorate([
    Public(),
    slow,
    Post('register'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "register", null);
__decorate([
    Public(),
    slow,
    HttpCode(200),
    Post('login'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "login", null);
__decorate([
    Get('me'),
    __param(0, ParentId()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ParentController.prototype, "me", null);
__decorate([
    Patch('me'),
    __param(0, ParentId()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ParentDto]),
    __metadata("design:returntype", void 0)
], ParentController.prototype, "update", null);
__decorate([
    slow,
    HttpCode(200),
    Post('password'),
    __param(0, ParentId()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, NewPasswordDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "password", null);
__decorate([
    slow,
    Delete('me'),
    __param(0, ParentId()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, PasswordDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "remove", null);
__decorate([
    Get('export'),
    __param(0, ParentId()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "export", null);
__decorate([
    Get('reports/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, ReportDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "report", null);
__decorate([
    Get('controls/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "controls", null);
__decorate([
    Put('controls/:childId'),
    __param(0, ParentId()),
    __param(1, Param('childId', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, ControlsDto]),
    __metadata("design:returntype", Promise)
], ParentController.prototype, "setControls", null);
ParentController = __decorate([
    Controller('parent'),
    __metadata("design:paramtypes", [PrismaService, JwtService, ProgressService, ContentService])
], ParentController);
export { ParentController };
//# sourceMappingURL=parent.controller.js.map