import { expect, test, type Page } from '@playwright/test';
import { worlds } from '../packages/content/src/index.ts';
import { finishTalk, playedWorlds, shot, store, walk } from './helpers';

const ocean = worlds.findIndex((w) => w.id === 'ocean-kingdom');
const world = worlds[ocean]!;
const quest = world.quests.find((q) => q.spots.length === 5)!;
const npc = world.npcs.find((n) => n.id === quest.npcId)!;

test.beforeEach(() => { test.skip(test.info().project.name === 'desktop', 'touch controls only'); });

/** Opens the ocean world, where the only quest left has five things to find. */
async function openWorld(page: Page, lang: 'id' | 'en') {
  const save = playedWorlds(ocean + 1);
  const { profile } = save.children[0]!;
  delete profile.quests[quest.id];
  profile.lang = lang;
  await store(page, save);
  await page.getByRole('button', { name: /^(Main|Play)$/ }).click();
  await page.getByRole('button', { name: new RegExp(`^${world.name[lang]}`) }).click();
  await page.waitForFunction(() => '__player' in window);
  await walk(page, npc, 2.4);
}

for (const width of [320, 360, 390]) test(`world controls do not collide at ${width}px`, async ({ page }) => {
  const upright = test.info().project.name === 'phone';
  await page.setViewportSize(upright ? { width, height: 700 } : { width: 568 + width - 320, height: width });
  await openWorld(page, 'en'); // the longer label
  const talk = page.getByRole('button', { name: 'Say hi' });
  await page.waitForTimeout(700);
  await shot(page, `hud-talk-${width}`);
  const stick = (await page.getByTestId('joystick').boundingBox())!;
  const button = (await talk.boundingBox())!;
  expect(button.x - (stick.x + stick.width)).toBeGreaterThanOrEqual(12);
  expect(button.x + button.width).toBeLessThanOrEqual(page.viewportSize()!.width);

  await talk.click();
  const dialog = page.getByRole('dialog');
  while (await dialog.isVisible()) { await dialog.getByRole('button', { name: 'Next' }).click(); await page.waitForTimeout(60); }
  await shot(page, `hud-items-${width}`);
  const map = (await page.getByRole('button', { name: 'Map', exact: true }).boundingBox())!;
  const sound = (await page.getByRole('button', { name: /sound/i }).boundingBox())!;
  const status = page.getByRole('status');
  // Longer quests than today's must fit too.
  for (const count of [5, 6, 7, 8, 9]) {
    await status.evaluate((el, n) => { while (el.children.length < n) el.append(el.children[0]!.cloneNode()); (el as HTMLElement).style.gridTemplateColumns = `repeat(${n > 5 ? Math.ceil(n / 2) : n}, minmax(0, 2.75rem))`; }, count);
    const box = (await status.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(map.x + map.width);
    expect(box.x + box.width).toBeLessThanOrEqual(sound.x);
    for (const img of await status.locator('img').all()) {
      const b = (await img.boundingBox())!;
      expect(b.width).toBeGreaterThanOrEqual(18);
      expect(b.x).toBeGreaterThanOrEqual(box.x);
      expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width);
      expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height);
    }
    await shot(page, `hud-items-${width}-${count}`);
  }
});

test('a second finger can greet while the first holds the joystick', async ({ page }) => {
  await openWorld(page, 'id');
  const mid = (b: { x: number; y: number; width: number; height: number }, id: number) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2, id });
  const thumb = mid((await page.getByTestId('joystick').boundingBox())!, 0);
  const finger = mid((await page.getByRole('button', { name: 'Sapa' }).boundingBox())!, 1);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchEnd', touchPoints: object[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: touchPoints as never });
  await touch('touchStart', [thumb]);
  await touch('touchStart', [thumb, finger]);
  await page.waitForTimeout(60);
  await touch('touchEnd', [finger]); // the thumb stays down
  await expect(page.getByRole('dialog')).toBeVisible();
  await touch('touchEnd', [thumb]);
  await finishTalk(page);
});
