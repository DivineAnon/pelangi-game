import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { allQuests, worlds } from '@pelangi/content';
import { PrismaService } from './prisma.service.ts';

const codeMaps = (rows: { id: string; code: string }[]) => ({ id: new Map(rows.map((r) => [r.code, r.id])), code: new Map(rows.map((r) => [r.id, r.code])) });

/** Content changes only with a release, so the codes used by the rules are matched to database ids once. */
@Injectable()
export class ContentService implements OnApplicationBootstrap {
  avatars = codeMaps([]);
  worlds = codeMaps([]);
  games = codeMaps([]);
  quests = codeMaps([]);
  achievements = codeMaps([]);
  /** Keyed `type:code`. */
  rewards = codeMaps([]);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap() {
    const { db } = this.prisma;
    const select = { id: true, code: true } as const;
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
}
