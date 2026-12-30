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
import { allQuests, worlds } from '@pelangi/content';
import { PrismaService } from "./prisma.service.js";
const codeMaps = (rows) => ({ id: new Map(rows.map((r) => [r.code, r.id])), code: new Map(rows.map((r) => [r.id, r.code])) });
/** Content changes only with a release, so the codes used by the rules are matched to database ids once. */
let ContentService = class ContentService {
    prisma;
    avatars = codeMaps([]);
    worlds = codeMaps([]);
    games = codeMaps([]);
    quests = codeMaps([]);
    achievements = codeMaps([]);
    /** Keyed `type:code`. */
    rewards = codeMaps([]);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onApplicationBootstrap() {
        const { db } = this.prisma;
        const select = { id: true, code: true };
        const [avatars, gameWorlds, games, quests, achievements, rewards] = await Promise.all([
            db.avatar.findMany({ select }), db.gameWorld.findMany({ select }), db.miniGame.findMany({ select }),
            db.quest.findMany({ select }), db.achievement.findMany({ select }), db.reward.findMany({ select: { ...select, type: true } }),
        ]);
        this.avatars = codeMaps(avatars);
        this.worlds = codeMaps(gameWorlds);
        this.games = codeMaps(games);
        this.quests = codeMaps(quests);
        this.achievements = codeMaps(achievements);
        this.rewards = codeMaps(rewards.map((r) => ({ id: r.id, code: `${r.type}:${r.code}` })));
        if (worlds.some((w) => !this.worlds.id.has(w.id)) || allQuests.some((q) => !this.quests.id.has(q.id))) {
            throw new Error('The database misses game content. Run: npm run db -w @pelangi/api');
        }
    }
};
ContentService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ContentService);
export { ContentService };
//# sourceMappingURL=content.service.js.map