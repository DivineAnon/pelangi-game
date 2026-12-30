import { expect, test, type Page } from '@playwright/test';
import { catalog, worlds } from '../packages/content/src/index.ts';
import { emptySave, newChild as makeChild, type GameEvent } from '../packages/game-core/src/index.ts';

export const shot = (page: Page, name: string) => page.screenshot({ path: `e2e/.results/${test.info().project.name}-${name}.png` });

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

export async function newChild(page: Page, age = '3-4') {
  await page.addInitScript(() => { Object.assign(window, { __speed: 4 }); }); // mini-game pauses and animations only
  await page.goto('/');
  await page.getByRole('button', { name: 'Main', exact: true }).click();
  await page.getByRole('button', { name: `${age} tahun` }).click();
  await page.getByRole('button', { name: 'Ayo!' }).click();
}

interface Move { x: number; y: number; toX?: number; toY?: number; hold?: number }
const next = (page: Page) => page.evaluate(() => (window as unknown as { __game?: () => { round: number; move: Move | null } }).__game?.() ?? null);

/** Plays the open mini-game with real pointer input, following the same moves the helping hand shows. */
export async function playGame(page: Page, eachMove?: (n: number) => Promise<void>) {
  const done = page.getByRole('dialog', { name: 'Hebat! Kamu berhasil!' });
  const stage = page.locator('section canvas');
  await stage.waitFor({ timeout: 20_000 });
  const until = Date.now() + 45_000;
  for (let n = 0; !(await done.isVisible()); ) {
    if (Date.now() > until) throw new Error('The mini-game did not finish');
    const move = (await next(page))?.move;
    if (!move) { await page.waitForTimeout(80); continue; }
    await eachMove?.(n++);
    const b = await stage.boundingBox();
    if (!b) continue;
    const k = await stage.evaluate((c: HTMLCanvasElement) => c.width / c.getBoundingClientRect().width);
    await page.mouse.move(b.x + move.x / k, b.y + move.y / k);
    await page.mouse.down();
    if (move.hold) await page.waitForTimeout(move.hold * 1000);
    if (move.toX !== undefined) await page.mouse.move(b.x + move.toX / k, b.y + move.toY! / k, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(60);
  }
  await expect(done).toBeVisible();
}

export interface Spot { x: number; z: number }
export const player = (page: Page) => page.evaluate(() => (window as unknown as { __player: Spot }).__player);

/** Steers with real key presses until the child stands close to `to`. */
export async function walk(page: Page, to: Spot, stopAt = 1) {
  const held = new Set<string>();
  const press = async (key: string, on: boolean) => {
    if (on === held.has(key)) return;
    if (on) { held.add(key); await page.keyboard.down(key); } else { held.delete(key); await page.keyboard.up(key); }
  };
  const until = Date.now() + 20_000;
  let last = await player(page);
  let still = 0;
  let dodge = 0;
  for (;;) {
    const at = await player(page);
    still = Math.hypot(at.x - last.x, at.z - last.z) < 0.02 ? still + 1 : 0;
    last = at;
    if (still > 8) { dodge = 14; still = 0; } // a child walks around a house too
    const turn = dodge-- > 0 ? 1.2 : 0;
    const dx = (to.x - at.x) * Math.cos(turn) - (to.z - at.z) * Math.sin(turn);
    const dz = (to.x - at.x) * Math.sin(turn) + (to.z - at.z) * Math.cos(turn);
    const there = Math.hypot(to.x - at.x, to.z - at.z) < stopAt;
    await press('ArrowRight', !there && dx > 0.4);
    await press('ArrowLeft', !there && dx < -0.4);
    await press('ArrowDown', !there && dz > 0.4);
    await press('ArrowUp', !there && dz < -0.4);
    if (there) return;
    if (Date.now() > until) throw new Error(`Stuck at ${JSON.stringify(at)} on the way to ${JSON.stringify(to)}`);
    await page.waitForTimeout(40);
  }
}

/** Replaces what the game has stored on this device. */
export async function store(page: Page, save: unknown) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Main', exact: true }).waitFor(); // the game has made its database by now
  await page.evaluate((value) => new Promise<void>((ok, bad) => {
    const open = indexedDB.open('keyval-store');
    open.onupgradeneeded = () => open.result.createObjectStore('keyval');
    open.onerror = () => bad(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('keyval', 'readwrite');
      tx.objectStore('keyval').put(value, 'pelangi:save');
      tx.oncomplete = () => { open.result.close(); ok(); };
    };
  }), save);
  await page.reload();
}

export async function finishTalk(page: Page) {
  const box = page.getByRole('dialog');
  const next = box.getByRole('button', { name: 'Lanjut' });
  while (await next.isVisible()) { await next.click(); await page.waitForTimeout(60); }
}

/** A child who has already helped everyone in the first `n` worlds. */
export function playedWorlds(n: number) {
  let id = 0;
  const fact = (e: object) => ({ id: `00000000-0000-4000-8000-${String(id++).padStart(12, '0')}`, at: id, ...e }) as GameEvent;
  const events = worlds.slice(0, n).flatMap((w) => w.quests.flatMap((q) => [
    fact({ type: 'quest-started', quest: q.id }), ...q.spots.map((_, spot) => fact({ type: 'item-found', quest: q.id, spot })),
    fact({ type: 'game-finished', quest: q.id, session: { game: q.miniGame.code, startedAt: 1, seconds: 60, score: 2, rounds: 3 } }),
  ]));
  const child = makeChild('11111111-1111-4111-8111-111111111111', events, { ageGroup: '4-5', avatarId: 'rara', lang: 'id' }, catalog);
  return { ...emptySave(), children: [child], activeId: child.id };
}

/** Solves the times table in front of the parent area. */
export async function passGate(page: Page) {
  const [a, b] = (await page.getByTestId('gate-sum').innerText()).match(/\d+/g)!.map(Number);
  for (const d of String(a! * b!)) await page.getByRole('button', { name: d, exact: true }).click();
}
