import { expect, test } from '@playwright/test';
import { newChild, playGame, shot, watchErrors } from './helpers';

const names = ['Ayo Menghitung', 'Cocokkan Bentuk', 'Petualangan Huruf', 'Suara Hewan', 'Kartu Kembar', 'Dunia Mewarnai', 'Petualangan Puzzle', 'Taman Musik', 'Di Mana Rumahku?', 'Kebun Kecil', 'Asah Otak', 'Bahasa', 'Matematika'];
const age: Record<string, string> = { desktop: '5-6', phone: '3-4', 'phone-landscape': '4-5' };

for (const [i, name] of names.entries()) test(`mini-game ${name}`, async ({ page }) => {
  const errors = watchErrors(page);
  await newChild(page, age[test.info().project.name]);
  await page.getByRole('button', { name: 'Permainan' }).click();
  if (!i) await shot(page, 'games');
  await page.getByRole('button', { name }).click();
  await playGame(page, async (n) => { if (n === 1) { await page.waitForTimeout(500); await shot(page, `game-${i}`); } });
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Peta' }).click();
  await expect(page.getByTitle('Bintang')).toHaveText('3');
  expect(errors).toEqual([]);
});
