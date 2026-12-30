import { expect, test } from '@playwright/test';
import { avatars, worlds } from '../packages/content/src/index.ts';
import { finishTalk, playedWorlds, playGame, shot, store, walk, watchErrors } from './helpers';

for (const [i, world] of worlds.entries()) test(`world ${world.id}: help both friends`, async ({ page }) => {
  const small = test.info().project.name !== 'desktop';
  const errors = watchErrors(page);
  await page.addInitScript(() => { Object.assign(window, { __speed: 4 }); });
  await store(page, playedWorlds(i));
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  if (i === 3) await shot(page, 'map');
  await page.getByRole('button', { name: new RegExp(`^${world.name.id}`) }).click();
  await page.waitForFunction(() => '__player' in window);
  await page.waitForTimeout(2200);
  await shot(page, `world-${i}`);
  // One friend is enough on phones; the walking is the same code.
  for (const q of small ? [world.quests[0]!] : [world.quests[0]!, world.quests.find((x) => x.npcId !== world.quests[0]!.npcId)!]) {
    const npc = world.npcs.find((n) => n.id === q.npcId)!;
    await walk(page, npc, 2.4);
    await page.getByRole('button', { name: 'Sapa' }).click();
    if (q === world.quests[0]) { await page.waitForTimeout(900); await shot(page, `talk-${i}`); }
    await finishTalk(page);
    for (const [n, spot] of q.spots.entries()) { await walk(page, spot); await expect(page.getByRole('status', { name: `${n + 1} / ${q.spots.length}` })).toBeVisible(); }
    await walk(page, npc, 2.4);
    await page.getByRole('button', { name: 'Sapa' }).click();
    await finishTalk(page);
    await playGame(page);
    const done = page.getByRole('dialog', { name: 'Hebat! Kamu berhasil!' });
    await expect(done.getByText('Stiker baru!')).toBeVisible();
    if (q !== world.quests[0] && worlds[i + 1]) await expect(done.getByText('Dunia baru terbuka!')).toBeVisible();
    await shot(page, `prize-${i}`);
    await done.getByRole('button', { name: 'Lanjut' }).click();
  }
  await page.getByRole('button', { name: 'Peta' }).click();
  await expect(page.getByRole('button', { name: 'Koleksiku' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('collection and dressing room', async ({ page }) => {
  const errors = watchErrors(page);
  await store(page, playedWorlds(2));
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: 'Koleksiku' }).click();
  await expect(page.getByRole('button', { name: 'Wortel' })).toBeVisible();
  await shot(page, 'collection-stickers');
  for (const tab of ['Hewan', 'Lencana', 'Misi']) { await page.getByRole('button', { name: tab, exact: true }).click(); await shot(page, `collection-${tab}`); }
  await page.getByRole('button', { name: 'Kembali' }).click();
  await page.getByRole('button', { name: 'Ruang ganti' }).click();
  for (const a of avatars) await expect(page.getByRole('button', { name: a.name.id, exact: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: /^Mahkota pelangi/ }).click();
  await expect(page.getByTitle('Koin pelangi', { exact: true })).toHaveText('25');
  await page.waitForTimeout(700);
  await shot(page, 'closet');
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: 'Ruang ganti' }).click();
  await expect(page.getByRole('button', { name: 'Mahkota pelangi', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});
