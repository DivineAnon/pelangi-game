import { expect, test } from '@playwright/test';
import { newChild, playedWorlds, playGame, shot, store, watchErrors } from './helpers';

const names = ['Ayo Menghitung', 'Cocokkan Bentuk', 'Petualangan Huruf', 'Suara Hewan', 'Kartu Kembar', 'Dunia Mewarnai', 'Petualangan Puzzle', 'Taman Musik', 'Di Mana Rumahku?', 'Kebun Kecil', 'Asah Otak', 'Bahasa', 'Matematika', 'Belajar Inggris'];
const ages: Record<string, string[]> = { desktop: ['5-6', '13-15'], phone: ['3-4', '10-12'], 'phone-landscape': ['4-5', '7-9'] };

for (const older of [0, 1]) for (const [i, name] of names.entries()) test(`mini-game ${name}${older ? ' from age 7' : ''}`, async ({ page }) => {
  const errors = watchErrors(page);
  await newChild(page, ages[test.info().project.name]![older]);
  await page.getByRole('button', { name: 'Permainan' }).click();
  if (!i && !older) await shot(page, 'games');
  await page.getByRole('button', { name }).click();
  await playGame(page, async (n) => { if (n === 1) { await page.waitForTimeout(500); await shot(page, `game-${i}${older ? '-older' : ''}`); } });
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Peta' }).click();
  await expect(page.getByTitle('Bintang')).toHaveText('3');
  expect(errors).toEqual([]);
});

test('missed English words come back in the next play', async ({ page }) => {
  const save = playedWorlds(1);
  save.children[0]!.profile.sessions.push({ id: 'x', game: 'english', startedAt: 1, seconds: 60, score: 3, rounds: 5, missed: ['octopus'] });
  await store(page, save);
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: 'Permainan' }).click();
  await page.getByRole('button', { name: 'Belajar Inggris' }).click();
  await expect(page.getByRole('status')).toHaveText('Gurita. Bahasa Inggrisnya:');
});
