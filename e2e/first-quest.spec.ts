import { expect, test } from '@playwright/test';
import { player, playGame, shot, walk, watchErrors } from './helpers';

/** Same spots as packages/content/src/worlds.ts. */
const CARROTS = [{ x: 0.8, z: 13 }, { x: -9.4, z: 3 }, { x: 13.4, z: -0.6 }];
const CICI = { x: 3, z: 0 };

test('a child can finish the first quest and keep the reward', async ({ page }) => {
  const errors = watchErrors(page);

  await page.goto('/');
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await shot(page, '1-age');
  await page.getByRole('button', { name: '3-4 tahun' }).click();
  await page.getByRole('button', { name: 'Rara Rubah' }).click();
  await page.waitForTimeout(500);
  await shot(page, '2-avatar');
  await page.getByRole('button', { name: 'Ayo!' }).click();
  await shot(page, '3-map');
  await page.getByRole('button', { name: /Desa Ceria/ }).click();
  await page.waitForFunction(() => '__player' in window);
  await page.waitForTimeout(2500);
  await shot(page, '4-world');

  await walk(page, CICI, 2.4);
  await page.getByRole('button', { name: 'Sapa' }).click();
  await page.waitForTimeout(1200);
  await shot(page, '5-talk');
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Lanjut' }).click();

  for (const [i, c] of CARROTS.entries()) {
    await walk(page, c);
    await expect(page.getByRole('status', { name: `${i + 1} / 3` })).toBeVisible();
    if (i === 1) {
      await shot(page, '6-collecting');
      // Closing the app half way must not lose carrots.
      await page.reload();
      await page.getByRole('button', { name: 'Main', exact: true }).click();
      await page.getByRole('button', { name: /Desa Ceria/ }).click();
      await expect(page.getByRole('status', { name: '2 / 3' })).toBeVisible();
      await page.waitForFunction(() => '__player' in window);
    }
  }
  await walk(page, CICI, 2.4);
  await page.getByRole('button', { name: 'Sapa' }).click();
  await page.getByRole('button', { name: 'Lanjut' }).click();
  // Round one always shows the carrots that were just found.
  await expect(page.getByText('Ada berapa? Sentuh satu per satu')).toBeVisible({ timeout: 15_000 });
  await playGame(page);
  const done = page.getByRole('dialog', { name: 'Hebat! Kamu berhasil!' });

  await done.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Peta' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(page.getByTitle('Bintang')).toHaveText('3');
  await expect(page.getByTitle('Koin pelangi')).toHaveText('5');
  await page.getByRole('button', { name: 'Koleksiku' }).click();
  await expect(page.getByRole('button', { name: 'Wortel' })).toBeVisible();
  await shot(page, '10-stickers');
  expect(errors).toEqual([]);
});

test('touch: joystick and tap to walk', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch screens only');
  await page.goto('/');
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: '5-6 tahun' }).click();
  await page.getByRole('button', { name: 'Ayo!' }).click();
  await page.getByRole('button', { name: /Desa Ceria/ }).click();
  await page.waitForFunction(() => '__player' in window);
  await page.waitForTimeout(2500);

  const start = await player(page);
  const knob = (await page.locator('.touch-none.size-36').boundingBox())!;
  const x = knob.x + knob.width / 2;
  const y = knob.y + knob.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 50, y, { steps: 4 });
  await page.waitForTimeout(600);
  await page.mouse.up();
  const left = await player(page);
  expect(left.x).toBeLessThan(start.x - 1);
  await page.waitForTimeout(300);
  expect(Math.abs((await player(page)).x - left.x)).toBeLessThan(0.6); // letting go stops the child

  const view = page.viewportSize()!;
  await page.touchscreen.tap(view.width * 0.62, view.height * 0.62);
  await page.waitForTimeout(900);
  expect((await player(page)).x).toBeGreaterThan(left.x + 0.3);
});
