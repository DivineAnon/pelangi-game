import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { POLICY_VERSION } from '../packages/content/src/index.ts';
import { passGate, playedWorlds, store, watchErrors } from './helpers';

const controlled = async (page: import('@playwright/test').Page) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
};

test('after one visit everything opens and saves without internet', async ({ page, context }) => {
  await store(page, playedWorlds(3));
  await controlled(page);
  await context.setOffline(true);
  const errors = watchErrors(page);
  await page.reload();
  expect(await page.evaluate(() => fetch('/api/v1/health').then(() => 'online', () => 'offline'))).toBe('offline');
  errors.length = 0; // the line above fails on purpose
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: /^Galaksi Bintang/ }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Peta' }).click();
  for (const name of ['Ayo Menghitung', 'Dunia Mewarnai', 'Taman Musik']) {
    await page.getByRole('button', { name: 'Permainan' }).click();
    await page.getByRole('button', { name }).click();
    await expect(page.locator('section canvas')).toBeVisible();
    await page.getByRole('button', { name: 'Kembali' }).click();
    await page.getByRole('button', { name: 'Peta' }).click();
  }
  await page.getByRole('button', { name: 'Ruang ganti' }).click();
  await page.getByRole('button', { name: /^Pita/ }).click();
  // Saving takes a few milliseconds, and no child reloads the page that fast.
  await expect.poll(() => page.evaluate(() => new Promise((ok) => {
    const open = indexedDB.open('keyval-store');
    open.onsuccess = () => { const read = open.result.transaction('keyval').objectStore('keyval').get('pelangi:save'); read.onsuccess = () => { open.result.close(); ok(read.result.children[0].profile.wearing); }; };
  }))).toBe('bow');
  await page.reload();
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: 'Ruang ganti' }).click();
  await expect(page.getByRole('button', { name: 'Pita', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(errors.filter((e) => !e.includes('ERR_INTERNET_DISCONNECTED'))).toEqual([]);
});

test('background sync sends progress while the game itself does nothing', async ({ page, context }) => {
  const api = 'http://localhost:3101/api/v1';
  const login = { email: `${randomUUID()}@example.test`, password: `uji-${randomUUID()}` };
  const { data } = await (await fetch(`${api}/parent/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...login, consent: true, consentVersion: POLICY_VERSION }) })).json();
  const auth = { 'content-type': 'application/json', authorization: `Bearer ${data.token}` };
  const save = playedWorlds(1);
  const child = { ...save.children[0]!, id: randomUUID(), linked: true };
  await fetch(`${api}/children`, { method: 'POST', headers: auth, body: JSON.stringify({ id: child.id, ageGroup: '4-5', avatarId: 'rara', lang: 'id' }) });
  const stars = async () => (await (await fetch(`${api}/children/${child.id}`, { headers: auth })).json()).data.profile.stars;

  // The page may not talk to the API, so only the service worker can have sent it.
  await page.route('**/api/v1/**', (r) => (r.request().serviceWorker() ? r.continue() : r.abort()));
  await store(page, { ...save, children: [child], activeId: child.id, account: { email: login.email, token: data.deviceToken } });
  await controlled(page);
  const cdp = await context.newCDPSession(page);
  const registration = new Promise<string>((ok) => cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => { if (e.registrations[0]) ok(e.registrations[0].registrationId); }));
  await cdp.send('ServiceWorker.enable');
  expect(await stars()).toBe(0);
  await cdp.send('ServiceWorker.dispatchSyncEvent', { origin: 'http://localhost:3101', registrationId: await registration, tag: 'progress', lastChance: false });
  await expect.poll(stars).toBe(15);
  await fetch(`${api}/parent/me`, { method: 'DELETE', headers: auth, body: JSON.stringify({ password: login.password }) });
});

test('a parent can sign in on the production build', async ({ page }) => {
  const headers = (await page.goto('/'))!.headers();
  expect(headers['content-security-policy']).toMatch(/script-src 'self' 'sha256-.*frame-ancestors 'none'/);
  const foreign = await page.evaluate(() => { document.head.append(Object.assign(document.createElement('script'), { textContent: 'window.foreign = true' })); return 'foreign' in window; });
  expect(foreign).toBe(false);
  expect(headers['x-frame-options']).toBe('DENY');
  await page.getByRole('button', { name: 'Orang tua' }).click();
  await passGate(page);
  await page.getByLabel('Email').fill('nobody@example.test');
  await page.getByLabel('Kata sandi').fill('bukan akun');
  await page.locator('button[type=submit]').click();
  await expect(page.getByText('Email atau kata sandi salah.')).toBeVisible();
});
