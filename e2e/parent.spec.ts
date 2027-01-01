import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { dayKey } from '../packages/game-core/src/index.ts';
import { newChild, passGate, playedWorlds, playGame, shot, store, watchErrors } from './helpers';

const tab = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const parents = async (page: Page) => { await page.getByRole('button', { name: 'Orang tua' }).click(); await passGate(page); };

test('a wrong answer keeps the parent area closed, and guests get a report', async ({ page }) => {
  const errors = watchErrors(page);
  const save = playedWorlds(2);
  save.children[0]!.profile.playDays[dayKey()] = 24 * 60;
  save.children[0]!.profile.sessions.forEach((s) => { s.startedAt = Date.now(); });
  for (const id of ['a', 'b', 'c']) save.children[0]!.profile.sessions.push({ id, game: 'brain-teasers', startedAt: Date.now(), seconds: 60, score: 5, rounds: 6, missed: ['memory'] });
  await store(page, save);
  await page.getByRole('button', { name: 'Orang tua' }).click();
  await shot(page, 'gate');
  await page.getByRole('button', { name: '9', exact: true }).click();
  await page.getByRole('button', { name: '9', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Belum tepat. Coba soal ini.');
  await expect(page.getByRole('heading', { name: 'Hari ini' })).toBeHidden();
  await passGate(page);
  await expect(page.getByRole('heading', { name: 'Hari ini' })).toBeVisible();
  await expect(page.locator('dl')).toContainText('24');
  await expect(page.getByRole('listitem').filter({ hasText: 'Ingatan' })).toContainText('Perlu latihan');
  await expect(page.getByRole('listitem').filter({ hasText: 'Logika' })).toContainText('Kuat');
  await shot(page, 'report');
  await page.getByRole('heading', { name: 'Kekuatan di Asah Otak' }).scrollIntoViewIfNeeded();
  await shot(page, 'report-thinking');
  await tab(page, 'Profil anak');
  await page.getByLabel('Nama panggilan').fill('Bintang');
  await tab(page, 'Simpan');
  await expect(page.getByRole('button', { name: 'Bintang' })).toBeVisible();
  await shot(page, 'child');
  await tab(page, 'Privasi & data');
  await shot(page, 'privacy');
  await tab(page, 'Profil anak');
  await tab(page, 'Hapus profil anak');
  await tab(page, 'Hapus selamanya');
  await expect(page.getByText('Belum ada profil anak')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(page.getByText('Berapa umurmu?')).toBeVisible();
  expect(errors).toEqual([]);
});

test('screen time: a game may be finished, then it is time to rest', async ({ page }) => {
  await page.addInitScript(() => { Object.assign(window, { __speed: 4 }); });
  const save = playedWorlds(0);
  save.children[0]!.profile.dailyMinutes = 15;
  save.children[0]!.profile.playDays[dayKey()] = 15 * 60 - 3;
  await store(page, save);
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: 'Permainan' }).click();
  await page.getByRole('button', { name: 'Taman Musik' }).click();
  await page.locator('section canvas').waitFor();
  await page.waitForTimeout(3500);
  // Hiding the page writes the time down, as switching apps does.
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  await playGame(page);
  await expect(page.getByText('Waktunya istirahat!')).toBeHidden();
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await expect(page.getByText('Waktunya istirahat!')).toBeVisible();
  await shot(page, 'rest');
  await page.getByRole('button', { name: 'Tambah 15 menit' }).click();
  await passGate(page);
  await expect(page.getByRole('button', { name: 'Koleksiku' }).or(page.getByRole('heading', { name: 'Permainan' }))).toBeVisible();
});

test('an account moves a guest to a second device and can delete everything', async ({ page, browser }) => {
  const email = `${randomUUID()}@example.test`;
  const password = `uji-${randomUUID()}`;
  await newChild(page);
  await page.getByRole('button', { name: 'Permainan' }).click();
  await page.getByRole('button', { name: 'Taman Musik' }).click();
  await playGame(page);
  await page.getByRole('button', { name: 'Lanjut' }).click();
  await page.getByRole('button', { name: 'Peta' }).click();
  await parents(page);
  await tab(page, 'Akun');
  await page.getByRole('button', { name: 'Buat akun' }).first().click();
  await shot(page, 'register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Kata sandi').fill(password);
  await page.getByRole('checkbox').check();
  await page.locator('button[type=submit]').click();
  await tab(page, 'Simpan ke akun');
  await expect(page.getByText('Semua progres sudah tersimpan di akun.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Simpan ke akun' })).toBeHidden();
  await shot(page, 'account');

  const other = await (await browser.newContext()).newPage();
  await other.goto('/');
  await parents(other);
  await other.getByLabel('Email').fill(email);
  await other.getByLabel('Kata sandi').fill('kata sandi salah');
  await other.locator('button[type=submit]').click();
  await expect(other.getByText('Email atau kata sandi salah.')).toBeVisible();
  await other.getByLabel('Kata sandi').fill(password);
  await other.locator('button[type=submit]').click();
  await expect(other.getByText(email)).toBeVisible();
  await other.getByRole('button', { name: 'Kembali ke permainan' }).click();
  await other.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(other.getByTitle('Bintang', { exact: true }).first()).toHaveText('3');

  // Played without internet on the second device, sent when it comes back, seen on the first.
  await other.getByRole('button', { name: 'Permainan' }).click();
  await other.getByRole('button', { name: 'Taman Musik' }).click();
  await other.locator('section canvas').waitFor();
  await other.context().setOffline(true);
  await playGame(other);
  const sent = other.waitForResponse((r) => r.url().endsWith('/sync') && r.ok() && r.request().postData()!.includes('game-finished'), { timeout: 20_000 });
  await other.context().setOffline(false);
  await sent;
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(page.getByTitle('Bintang', { exact: true }).first()).toHaveText('6');

  // Deleted on one device while the child plays on the other: the child lands on the first screen.
  await parents(page);
  await tab(page, 'Profil anak');
  await page.getByLabel('Kata sandi').fill(password);
  await page.locator('button[type=submit]').click();
  await tab(page, 'Hapus profil anak');
  await tab(page, 'Hapus selamanya');
  await expect(page.getByText('Belum ada profil anak')).toBeVisible();
  await other.getByRole('button', { name: 'Lanjut' }).click();
  await other.evaluate(() => dispatchEvent(new Event('online')));
  await expect(other.getByRole('button', { name: 'Main', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Kembali ke permainan' }).click();

  // The token on the device cannot open the account.
  await parents(page);
  await tab(page, 'Akun');
  await expect(page.getByText('Masukkan kata sandi untuk mengelola akun ini.')).toBeVisible();
  await page.getByLabel('Kata sandi').fill(password);
  await page.locator('button[type=submit]').click();
  await tab(page, 'Hapus akun');
  await page.getByRole('dialog').getByLabel('Kata sandi').fill(password);
  await tab(page, 'Hapus selamanya');
  await expect(page.getByLabel('Email')).toBeVisible();
  await page.getByRole('button', { name: 'Kembali ke permainan' }).click();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(page.getByText('Berapa umurmu?')).toBeVisible();
  await other.context().close();
});

test('a deleted profile is gone for good as soon as the screen says so', async ({ page }) => {
  await store(page, playedWorlds(1));
  await parents(page);
  await tab(page, 'Profil anak');
  await tab(page, 'Hapus profil anak');
  // A slow device: storage is kept busy for two seconds, so anything written now has to wait.
  await page.evaluate(() => new Promise<void>((ok) => {
    const open = indexedDB.open('keyval-store');
    open.onsuccess = () => {
      const box = open.result.transaction('keyval', 'readwrite').objectStore('keyval');
      const end = Date.now() + 2000;
      const hold = () => { if (Date.now() < end) box.get('x').onsuccess = hold; };
      hold();
      ok();
    };
  }));
  await tab(page, 'Hapus selamanya');
  await expect(page.getByText('Belum ada profil anak')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await expect(page.getByText('Berapa umurmu?')).toBeVisible();
});

test('signing out ends the session on the server too', async ({ page }) => {
  await newChild(page);
  await parents(page);
  await tab(page, 'Akun');
  await page.getByRole('button', { name: 'Buat akun' }).first().click();
  await page.getByLabel('Email').fill(`${randomUUID()}@example.test`);
  await page.getByLabel('Kata sandi').fill(`uji-${randomUUID()}`);
  await page.getByRole('checkbox').check();
  await page.locator('button[type=submit]').click();
  await tab(page, 'Keluar dari perangkat ini');
  const ended = page.waitForResponse((r) => r.url().endsWith('/parent/logout') && r.request().method() === 'POST');
  await page.getByRole('dialog').getByRole('button', { name: 'Keluar dari perangkat ini' }).click();
  expect((await ended).status()).toBe(200);
  await expect(page.getByLabel('Email')).toBeVisible();
});
