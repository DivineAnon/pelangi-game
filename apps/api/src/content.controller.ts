import { Controller, Get, Param } from '@nestjs/common';
import { Public } from './auth.guard.ts';
import { notFound } from './http.ts';
import { PrismaService } from './prisma.service.ts';

/** Game content, the same for everyone. It changes with a release (npm run db), not through the API. */
@Public()
@Controller()
export class ContentController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health') health() { return { ok: true }; }

  @Get('worlds')
  worlds() {
    return this.prisma.db.gameWorld.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { code: true, name: true, sortOrder: true, _count: { select: { quests: true, characters: true } } } });
  }

  @Get('worlds/:code')
  async world(@Param('code') code: string) {
    const world = await this.prisma.db.gameWorld.findFirst({
      where: { code, isActive: true },
      select: {
        code: true, name: true, sortOrder: true, characters: { select: { code: true, name: true, look: true } },
        levels: { orderBy: { level: 'asc' }, select: { level: true, quests: { orderBy: { sortOrder: 'asc' }, select: { code: true, title: true, coins: true, miniGame: { select: { code: true } }, character: { select: { code: true } } } } } },
      },
    });
    if (!world) throw notFound();
    return world;
  }

  @Get('quests')
  quests() {
    return this.prisma.db.quest.findMany({
      orderBy: [{ world: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
      select: { code: true, title: true, content: true, coins: true, world: { select: { code: true } }, character: { select: { code: true } }, miniGame: { select: { code: true } }, sticker: { select: { code: true } }, animal: { select: { code: true } } },
    });
  }

  @Get('mini-games')
  games() { return this.prisma.db.miniGame.findMany({ where: { isActive: true }, select: { code: true, title: true, category: true, minAge: true, maxAge: true, configuration: true } }); }

  @Get('avatars')
  avatars() { return this.prisma.db.avatar.findMany({ where: { isActive: true }, select: { code: true, name: true, look: true } }); }

  @Get('achievements')
  achievements() { return this.prisma.db.achievement.findMany({ select: { code: true, name: true, icon: true } }); }
}
