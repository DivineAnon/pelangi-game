import { accessories, allQuests, animals, avatars, badges, games, QUESTS_TO_UNLOCK, things, worlds } from '@pelangi/content';
import type { Prisma } from './generated/client.ts';
import type { RewardType } from './generated/enums.ts';
import { connect } from './prisma.service.ts';

/** Copies the game content into the database. Safe to run again: rows are matched by code and keep their ids. */
if (!process.env.DATABASE_URL) process.loadEnvFile('.env');
const db = connect();
const json = (v: unknown) => JSON.parse(JSON.stringify(v)) as Prisma.InputJsonObject;

await db.$transaction(async (tx) => {
  for (const a of avatars) {
    const row = { name: a.name, look: json(a.look) };
    await tx.avatar.upsert({ where: { code: a.id }, create: { code: a.id, ...row }, update: row });
  }
  const gameId = new Map<string, string>();
  for (const g of games) {
    const row = { title: g.name, category: g.category, configuration: { themes: g.themes, icon: g.icon } };
    gameId.set(g.code, (await tx.miniGame.upsert({ where: { code: g.code }, create: { code: g.code, ...row }, update: row })).id);
  }
  const rewardId = new Map<string, string>();
  const reward = async (type: RewardType, code: string, name: Prisma.InputJsonObject, price: number | null = null) => {
    rewardId.set(`${type}:${code}`, (await tx.reward.upsert({ where: { type_code: { type, code } }, create: { type, code, name, price }, update: { name, price } })).id);
  };
  for (const code of new Set(allQuests.map((q) => q.reward.sticker))) await reward('sticker', code, things[code]!);
  for (const a of animals) await reward('animal', a.id, a.name);
  for (const a of accessories) await reward('accessory', a.id, a.name, a.price);
  for (const b of badges) await tx.achievement.upsert({ where: { code: b.id }, create: { code: b.id, name: b.name, icon: b.icon }, update: { name: b.name, icon: b.icon } });

  for (const [i, w] of worlds.entries()) {
    const row = { name: w.name, sortOrder: i };
    const { id: worldId } = await tx.gameWorld.upsert({ where: { code: w.id }, create: { code: w.id, ...row }, update: row });
    const levels: string[] = [];
    for (const level of [1, 2]) levels.push((await tx.worldLevel.upsert({ where: { worldId_level: { worldId, level } }, create: { worldId, level }, update: {} })).id);
    const npcId = new Map<string, string>();
    for (const n of w.npcs) {
      const npc = { worldId, name: n.name, look: json(n.look) };
      npcId.set(n.id, (await tx.character.upsert({ where: { code: n.id }, create: { code: n.id, ...npc }, update: npc })).id);
    }
    for (const [sortOrder, q] of w.quests.entries()) {
      const quest = {
        worldId, sortOrder, levelId: levels[sortOrder < QUESTS_TO_UNLOCK ? 0 : 1]!, characterId: npcId.get(q.npcId)!, miniGameId: gameId.get(q.miniGame.code)!,
        title: q.title, content: json({ item: q.item, spots: q.spots, theme: q.miniGame.theme, lines: q.lines }), coins: q.reward.coins,
        stickerId: rewardId.get(`sticker:${q.reward.sticker}`)!, animalId: q.reward.animal ? rewardId.get(`animal:${q.reward.animal}`)! : null,
      };
      await tx.quest.upsert({ where: { code: q.id }, create: { code: q.id, ...quest }, update: quest });
    }
  }
  const assets = [
    ...Object.keys(things).map((id) => [`thing:${id}`, 'illustration']), ...animals.map((a) => [`animal:${a.id}`, 'illustration']),
    ...avatars.map((a) => [`avatar:${a.id}`, 'model']), ...worlds.flatMap((w) => [[`world:${w.id}`, 'model'], ...w.npcs.map((n) => [`character:${n.id}`, 'model'])]),
    ['music:theme', 'sound'], ['voice:id', 'voice'], ['voice:en', 'voice'],
  ] as [string, string][];
  await tx.contentAsset.createMany({ data: assets.map(([key, kind]) => ({ key, kind })), skipDuplicates: true });
}, { timeout: 60_000 });
console.log(`Content ready: ${worlds.length} worlds, ${allQuests.length} quests, ${games.length} mini-games`);
await db.$disconnect();
