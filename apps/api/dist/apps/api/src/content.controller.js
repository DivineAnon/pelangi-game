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
import { Controller, Get, Param } from '@nestjs/common';
import { Public } from "./auth.guard.js";
import { notFound } from "./http.js";
import { PrismaService } from "./prisma.service.js";
/** Game content, the same for everyone. It changes with a release (npm run db), not through the API. */
let ContentController = class ContentController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    health() { return { ok: true }; }
    worlds() {
        return this.prisma.db.gameWorld.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { code: true, name: true, sortOrder: true, _count: { select: { quests: true, characters: true } } } });
    }
    async world(code) {
        const world = await this.prisma.db.gameWorld.findFirst({
            where: { code, isActive: true },
            select: {
                code: true, name: true, sortOrder: true, characters: { select: { code: true, name: true, look: true } },
                levels: { orderBy: { level: 'asc' }, select: { level: true, quests: { orderBy: { sortOrder: 'asc' }, select: { code: true, title: true, coins: true, miniGame: { select: { code: true } }, character: { select: { code: true } } } } } },
            },
        });
        if (!world)
            throw notFound();
        return world;
    }
    quests() {
        return this.prisma.db.quest.findMany({
            orderBy: [{ world: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
            select: { code: true, title: true, content: true, coins: true, world: { select: { code: true } }, character: { select: { code: true } }, miniGame: { select: { code: true } }, sticker: { select: { code: true } }, animal: { select: { code: true } } },
        });
    }
    games() { return this.prisma.db.miniGame.findMany({ where: { isActive: true }, select: { code: true, title: true, category: true, minAge: true, maxAge: true, configuration: true } }); }
    avatars() { return this.prisma.db.avatar.findMany({ where: { isActive: true }, select: { code: true, name: true, look: true } }); }
    achievements() { return this.prisma.db.achievement.findMany({ select: { code: true, name: true, icon: true } }); }
};
__decorate([
    Get('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "health", null);
__decorate([
    Get('worlds'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "worlds", null);
__decorate([
    Get('worlds/:code'),
    __param(0, Param('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ContentController.prototype, "world", null);
__decorate([
    Get('quests'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "quests", null);
__decorate([
    Get('mini-games'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "games", null);
__decorate([
    Get('avatars'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "avatars", null);
__decorate([
    Get('achievements'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ContentController.prototype, "achievements", null);
ContentController = __decorate([
    Public(),
    Controller(),
    __metadata("design:paramtypes", [PrismaService])
], ContentController);
export { ContentController };
//# sourceMappingURL=content.controller.js.map