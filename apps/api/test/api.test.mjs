// Runs the real API against a real Postgres (database pelangi_test).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID as uuid } from 'node:crypto';
import { after, before, test } from 'node:test';

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgresql://pelangi:pelangi-dev@localhost:5433/pelangi_test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret!';
process.env.LOGIN_LIMIT = '40';
let app; let base; let db; let consentVersion;

before(async () => {
  execFileSync('npx', ['prisma', 'migrate', 'deploy'], { env: process.env });
  execFileSync('node', ['dist/apps/api/src/seed.js'], { env: process.env });
  await import('reflect-metadata');
  consentVersion = (await import('@pelangi/content')).POLICY_VERSION;
  const { createApp } = await import('../dist/apps/api/src/app.js');
  app = await createApp();
  await app.listen(0);
  base = `http://localhost:${app.getHttpServer().address().port}/api/v1`;
  const { PrismaService } = await import('../dist/apps/api/src/prisma.service.js');
  db = app.get(PrismaService).db;
  await db.parent.deleteMany({ where: { email: { endsWith: '@example.test' } } });
});
after(() => app?.close());

const call = async (method, path, { token, body, from } = {}) => {
  const res = await fetch(base + path, { method, headers: { ...(from && { 'x-forwarded-for': from }), ...(body && { 'content-type': 'application/json' }), ...(token && { authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const json = await res.json();
  return { status: res.status, ...json };
};
const password = 'kata-sandi-uji';
const signUp = async () => {
  const email = `${uuid()}@example.test`;
  const r = await call('POST', '/parent/register', { body: { email, password, consent: true, consentVersion } });
  assert.equal(r.status, 201);
  return { email, ...r.data };
};
const addChild = async (p, extra = {}) => (await call('POST', '/children', { token: p.token, body: { ageGroup: '4-5', avatarId: 'rara', lang: 'id', ...extra } })).data;
const fact = (e) => ({ id: uuid(), at: Date.now(), ...e });
const session = (game = 'count-objects') => ({ game, startedAt: Date.now() - 60_000, seconds: 60, score: 2, rounds: 3 });
const sync = (p, child, events, token = p.deviceToken) => call('POST', `/children/${child.id}/sync`, { token, body: { events } });

test('content is public and complete', async () => {
  const [worlds, quests, games, avatars] = await Promise.all(['/worlds', '/quests', '/mini-games', '/avatars'].map((p) => call('GET', p)));
  assert.equal(worlds.data.length, 8); assert.equal(quests.data.length, 40); assert.equal(games.data.length, 14); assert.ok(avatars.data.length >= 5);
  assert.deepEqual((await call('GET', `/worlds/${worlds.data[0].code}`)).data.levels.map((l) => l.quests.length), [2, 3]);
  assert.equal((await call('GET', '/worlds/nowhere')).status, 404);
  assert.equal(await db.contentAsset.count() > 60, true);
});

test('registering needs consent, a real password and a free email', async () => {
  const email = `${uuid()}@example.test`;
  const register = (body) => call('POST', '/parent/register', { body: { email, password, consent: true, consentVersion, ...body } });
  for (const bad of [{ consent: false }, { password: 'pendek' }, { email: 'x' }, { role: 'admin' }]) assert.equal((await register(bad)).status, 400);
  const old = await register({ consentVersion: '2026-12-30' });
  assert.deepEqual([old.status, old.error.code], [409, 'policy_changed']);
  const ok = await register({ email: email.toUpperCase() });
  assert.equal(ok.status, 201);
  assert.ok(!JSON.stringify(ok).includes('scrypt'));
  const again = await register({});
  assert.deepEqual([again.status, again.error.code], [409, 'email_taken']);
  assert.match((await db.parent.findUnique({ where: { email } })).passwordHash, /^scrypt1\$/);
});

test('signing out ends this device and no other', async () => {
  const p = await signUp(); const c = await addChild(p);
  const other = (await call('POST', '/parent/login', { body: { email: p.email, password } })).data;
  assert.equal((await call('POST', '/parent/logout', { token: p.deviceToken })).status, 200);
  assert.equal((await sync(p, c, [])).status, 401);
  assert.equal((await call('GET', '/children', { token: p.token })).status, 401);
  assert.equal((await call('POST', '/parent/logout', { token: p.deviceToken })).status, 401);
  assert.equal((await sync(p, c, [], other.deviceToken)).status, 200);
  assert.equal((await call('GET', '/children', { token: other.token })).status, 200);
  await db.parent.delete({ where: { email: p.email } });
  assert.equal(await db.endedSession.count({ where: { parentId: p.parent.id } }), 0);
});

test('login gives one answer for a wrong password and an unknown email', async () => {
  const p = await signUp();
  const wrong = await call('POST', '/parent/login', { body: { email: p.email, password: 'salah' } });
  const unknown = await call('POST', '/parent/login', { body: { email: 'nobody@example.test', password: 'salah' } });
  assert.equal(wrong.status, 401); assert.deepEqual(wrong.error, unknown.error);
  assert.equal((await call('POST', '/parent/login', { body: { email: ` ${p.email.toUpperCase()}`, password } })).status, 200);
});

test('no route about children answers without a valid parent token', async () => {
  const p = await signUp(); const c = await addChild(p);
  const routes = [['GET', '/children'], ['GET', `/children/${c.id}`], ['DELETE', `/children/${c.id}`], ['GET', `/progress/${c.id}`], ['GET', `/rewards/${c.id}`], ['GET', `/achievements/${c.id}`],
    ['GET', `/parent/reports/${c.id}`], ['GET', `/parent/controls/${c.id}`], ['GET', '/parent/me'], ['GET', '/parent/export'], ['DELETE', '/parent/me']];
  const forged = `${p.token.slice(0, -3)}abc`;
  const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${p.token.split('.')[1]}.`;
  for (const [method, path] of routes) {
    for (const token of [undefined, forged, none]) assert.equal((await call(method, path, { token })).status, 401, `${method} ${path}`);
    assert.equal((await call(method, path, { token: p.deviceToken })).status, 403, `device token on ${method} ${path}`);
  }
});

test("another parent's child looks like it does not exist", async () => {
  const [a, b] = await Promise.all([signUp(), signUp()]);
  const c = await addChild(a, { nickname: 'Bintang' });
  const s = (await call('POST', '/game-sessions', { token: a.token, body: { childId: c.id, game: 'puzzle' } })).data;
  const finish = { seconds: 5, score: 1, rounds: 1 };
  const tries = [['GET', `/children/${c.id}`], ['PATCH', `/children/${c.id}`, { nickname: 'x' }], ['DELETE', `/children/${c.id}`], ['GET', `/progress/${c.id}`], ['GET', `/rewards/${c.id}`],
    ['GET', `/achievements/${c.id}`], ['GET', `/parent/reports/${c.id}`], ['GET', `/parent/controls/${c.id}`], ['PUT', `/parent/controls/${c.id}`, { dailyMinutes: 5 }],
    ['POST', `/children/${c.id}/sync`, { events: [fact({ type: 'game-finished', session: session() })] }], ['POST', '/game-sessions', { childId: c.id, game: 'puzzle' }],
    ['PATCH', `/game-sessions/${s.id}`, finish], ['POST', `/game-sessions/${s.id}/complete`, finish]];
  for (const [method, path, body] of tries) assert.equal((await call(method, path, { token: b.token, body })).status, 404, `${method} ${path}`);
  assert.equal((await sync(b, c, [])).status, 404);
  assert.equal((await call('POST', '/children', { token: b.token, body: { id: c.id, ageGroup: '3-4', avatarId: 'rara', lang: 'id' } })).status, 409);
  assert.deepEqual((await call('GET', '/children', { token: b.token })).data, []);
  const same = (await call('GET', `/children/${c.id}`, { token: a.token })).data;
  assert.equal(same.nickname, 'Bintang'); assert.equal(same.profile.stars, 0);
});

test('a finished quest is stored once, however often it is sent', async () => {
  const p = await signUp(); const c = await addChild(p);
  const { worlds } = await import('@pelangi/content');
  const q = worlds[0].quests[0];
  const events = [fact({ type: 'quest-started', quest: q.id }), ...q.spots.map((_, spot) => fact({ type: 'item-found', quest: q.id, spot })),
    fact({ type: 'game-finished', quest: q.id, session: session(q.miniGame.code) }), fact({ type: 'time-played', day: '2026-12-30', seconds: 60 })];
  const first = await sync(p, c, events);
  assert.equal(first.status, 200);
  const { profile } = first.data;
  assert.deepEqual([profile.stars, profile.coins, profile.stickers, profile.quests[q.id].status], [3, q.reward.coins, [q.reward.sticker], 'completed']);
  assert.deepEqual((await sync(p, c, [...events, ...events])).data.profile, profile);
  const progress = (await call('GET', `/progress/${c.id}`, { token: p.token })).data;
  assert.deepEqual([progress.worlds[0].totalStars, progress.worlds[0].completedQuests, progress.worlds[1].unlocked], [3, 1, false]);
  assert.deepEqual((await call('GET', `/achievements/${c.id}`, { token: p.token })).data.map((a) => a.code), ['first-help']);
  const report = (await call('GET', `/parent/reports/${c.id}`, { token: p.token })).data;
  assert.equal(report.history.length, 1); assert.equal(report.questsCompleted, 1);
  assert.ok(!('score' in report.history[0]));
});

test('a world added after its door was already earned is open', async () => {
  const p = await signUp(); const c = await addChild(p);
  const { worlds } = await import('@pelangi/content');
  const r = await sync(p, c, worlds[0].quests.slice(0, 2).flatMap((q) => [fact({ type: 'quest-started', quest: q.id }), ...q.spots.map((_, spot) => fact({ type: 'item-found', quest: q.id, spot })),
    fact({ type: 'game-finished', quest: q.id, session: session(q.miniGame.code) })]));
  assert.equal(r.status, 200);
  await db.childProgress.deleteMany({ where: { childId: c.id, world: { code: worlds[1].id } } }); // as if world 2 was published later
  const progress = (await call('GET', `/progress/${c.id}`, { token: p.token })).data;
  assert.deepEqual(progress.worlds.slice(0, 3).map((w) => w.unlocked), [true, true, false]);
});

test('two devices sending at the same time lose nothing', async () => {
  const p = await signUp(); const c = await addChild(p);
  const batch = () => Array.from({ length: 5 }, () => fact({ type: 'game-finished', session: session() }));
  const time = () => fact({ type: 'time-played', day: '2026-12-29', seconds: 60 });
  const answers = await Promise.all(Array.from({ length: 6 }, () => sync(p, c, [...batch(), time()])));
  assert.ok(answers.every((a) => a.status === 200));
  const { profile } = (await sync(p, c, [])).data;
  assert.equal(profile.stars, 90); assert.equal(profile.sessions.length, 30); assert.equal(profile.playDays['2026-12-29'], 360);
});

test('time on a day outside the loaded window still adds up', async () => {
  const p = await signUp(); const c = await addChild(p);
  const day = (i) => new Date(Date.UTC(2026, 5, 1 + i)).toISOString().slice(0, 10);
  await sync(p, c, Array.from({ length: 70 }, (_, i) => fact({ type: 'time-played', day: day(i), seconds: 60 })));
  await sync(p, c, [fact({ type: 'time-played', day: day(0), seconds: 30 })]);
  assert.equal((await db.childPlayDay.findFirst({ where: { childId: c.id, day: new Date(day(0)) } })).seconds, 90);
});

test('devices cannot invent rewards, and the newest setting wins', async () => {
  const p = await signUp(); const c = await addChild(p);
  const bad = [fact({ type: 'accessory-bought', accessory: 'crown-hat' }), fact({ type: 'item-found', quest: 'nope', spot: 0 }), fact({ type: 'game-finished', session: session('nope') })];
  const r = await sync(p, c, [...bad, { junk: true }, fact({ type: 'settings', changes: { sound: false } }), fact({ type: 'settings', at: 5, changes: { sound: true } }), fact({ type: 'settings', at: 8e15, changes: { music: false } })]);
  assert.equal(r.data.ignored, 1);
  const { stars, coins, accessories, sound, music, settingsAt } = r.data.profile;
  assert.deepEqual([stars, coins, accessories, sound, music], [0, 0, [], false, false]);
  assert.ok(settingsAt.music <= Date.now());
});

test('sessions can also be played online', async () => {
  const p = await signUp(); const c = await addChild(p);
  const s = (await call('POST', '/game-sessions', { token: p.token, body: { childId: c.id, game: 'puzzle' } })).data;
  const body = { seconds: 30, score: 9, rounds: 2 };
  assert.equal((await call('PATCH', `/game-sessions/${s.id}`, { token: p.token, body })).status, 200);
  assert.equal((await call('POST', `/game-sessions/${s.id}/complete`, { token: p.token, body })).data.stars, 3);
  assert.equal((await call('POST', `/game-sessions/${s.id}/complete`, { token: p.token, body })).status, 409);
  assert.equal(await db.gameSession.count({ where: { childId: c.id } }), 1);
});

test('profile, controls, export', async () => {
  const p = await signUp(); const c = await addChild(p, { nickname: '  Sari ' });
  assert.equal(c.nickname, 'Sari');
  const changed = (await call('PATCH', `/children/${c.id}`, { token: p.token, body: { nickname: 'Ria', ageGroup: '5-6', lang: 'en' } })).data;
  assert.deepEqual([changed.nickname, changed.profile.ageGroup, changed.profile.lang], ['Ria', '5-6', 'en']);
  assert.equal((await call('PATCH', `/children/${c.id}`, { token: p.token, body: { ageGroup: null } })).status, 400);
  assert.equal((await call('PUT', `/parent/controls/${c.id}`, { token: p.token, body: { dailyMinutes: 45 } })).data.dailyMinutes, 45);
  assert.equal((await call('PUT', `/parent/controls/${c.id}`, { token: p.token, body: { dailyMinutes: 1 } })).status, 400);
  assert.equal((await call('PUT', `/parent/controls/${c.id}`, { token: p.token, body: { dailyMinutes: null } })).data.dailyMinutes, null);
  const file = JSON.stringify((await call('GET', '/parent/export', { token: p.token })).data);
  assert.ok(file.includes('Ria') && !file.includes('scrypt'));
});

test('a new password ends every other session', async () => {
  const p = await signUp(); const c = await addChild(p);
  assert.equal((await call('POST', '/parent/password', { token: p.token, body: { password: 'salah', newPassword: 'sandi-baru-uji' } })).status, 403);
  const fresh = (await call('POST', '/parent/password', { token: p.token, body: { password, newPassword: 'sandi-baru-uji' } })).data;
  assert.equal((await call('GET', '/children', { token: p.token })).status, 401);
  assert.equal((await sync(p, c, [])).status, 401);
  assert.equal((await call('GET', '/children', { token: fresh.token })).status, 200);
});

test('deleting a child or the account leaves nothing behind', async () => {
  const p = await signUp(); const [a, b] = [await addChild(p), await addChild(p)];
  for (const c of [a, b]) await sync(p, c, [fact({ type: 'game-finished', session: session() }), fact({ type: 'time-played', day: '2026-12-30', seconds: 5 })]);
  const left = async (childId) => (await Promise.all(['childSettings', 'parentControls', 'gameSession', 'childProgress', 'questProgress', 'childReward', 'childAchievement', 'childGameLevel', 'childPlayDay', 'syncEvent'].map((t) => db[t].count({ where: { childId } })))).reduce((x, y) => x + y);
  assert.ok(await left(a.id) > 0);
  assert.equal((await call('DELETE', `/children/${a.id}`, { token: p.token })).status, 200);
  assert.equal(await left(a.id), 0); assert.ok(await left(b.id) > 0);
  assert.equal((await call('DELETE', '/parent/me', { token: p.token, body: { password: 'salah' } })).status, 403);
  assert.equal((await call('DELETE', '/parent/me', { token: p.token, body: { password } })).status, 200);
  assert.equal(await left(b.id), 0); assert.equal(await db.parent.count({ where: { email: p.email } }), 0);
  assert.equal((await call('GET', '/parent/me', { token: p.token })).status, 401);
});

test('damaged data is refused without holding back real progress', async () => {
  const p = await signUp(); const c = await addChild(p);
  const r = await sync(p, c, [...['0000-01-01', '2026-02-30'].map((day) => fact({ type: 'time-played', day, seconds: 5 })), fact({ type: 'game-finished', session: session() })]);
  assert.deepEqual([r.status, r.data.ignored, r.data.profile.stars], [200, 2, 3]);
  const bad = 'a\u0000b';
  assert.equal((await call('PATCH', `/children/${c.id}`, { token: p.token, body: { nickname: bad } })).status, 400);
  assert.equal((await call('POST', '/children', { token: p.token, body: { nickname: bad, ageGroup: '4-5', avatarId: 'rara', lang: 'id' } })).status, 400);
  assert.equal((await call('PATCH', '/parent/me', { token: p.token, body: { displayName: bad } })).status, 400);
});

test('children up to 15 keep their age group', async () => {
  const p = await signUp();
  for (const ageGroup of ['7-9', '10-12', '13-15']) {
    const c = (await call('POST', '/children', { token: p.token, body: { ageGroup, avatarId: 'rara', lang: 'id' } })).data;
    assert.equal(c.profile.ageGroup, ageGroup);
    const r = await sync(p, c, [fact({ type: 'settings', changes: { ageGroup: '10-12' } })]);
    assert.equal(r.data.profile.ageGroup, '10-12');
  }
  assert.equal((await call('POST', '/children', { token: p.token, body: { ageGroup: '16-18', avatarId: 'rara', lang: 'id' } })).status, 400);
});

test('amounts are limited, also for simultaneous requests', async () => {
  const p = await signUp();
  const all = await Promise.all(Array.from({ length: 25 }, () => call('POST', '/children', { token: p.token, body: { ageGroup: '4-5', avatarId: 'rara', lang: 'id' } })));
  assert.equal(all.filter((r) => r.status === 201).length, 10);
  assert.ok(all.every((r) => r.status === 201 || r.error.code === 'too_many_children'));
  const c = all.find((r) => r.status === 201).data;
  const old = (days) => new Date(Date.now() - days * 86_400_000);
  const rows = (n, createdAt) => Array.from({ length: n }, () => ({ childId: c.id, eventId: uuid(), type: 'x', happenedAt: createdAt, createdAt }));
  await db.syncEvent.createMany({ data: rows(5000, old(2)) }); // yesterday's play does not count
  for (let i = 0; i < 4; i++) await db.syncEvent.createMany({ data: rows(i < 3 ? 5000 : 4999, new Date()) });
  const finish = () => fact({ type: 'game-finished', session: session() });
  const [last, more] = [finish(), finish()];
  assert.equal((await sync(p, c, [last])).data.profile.stars, 3);
  assert.equal((await sync(p, c, [more])).error.code, 'too_many_requests');
  assert.equal((await sync(p, c, [last])).data.profile.stars, 3); // sending again is still fine
  await db.syncEvent.updateMany({ where: { childId: c.id }, data: { createdAt: old(2) } });
  assert.equal((await sync(p, c, [more])).data.profile.stars, 6); // refused facts arrive later
  const { miniGameId } = await db.gameSession.findFirst({ where: { childId: c.id } });
  await db.gameSession.createMany({ data: Array.from({ length: 200 }, () => ({ childId: c.id, eventId: uuid(), miniGameId })) });
  assert.equal((await call('POST', '/game-sessions', { token: p.token, body: { childId: c.id, game: 'puzzle' } })).status, 429);
});

test('missed English words are kept and damaged lists refused', async () => {
  const p = await signUp(); const c = await addChild(p);
  const play = (missed) => fact({ type: 'game-finished', session: { ...session('english'), missed } });
  const r = await sync(p, c, [play(['octopus', 'present-simple'])]);
  assert.deepEqual(r.data.profile.sessions.at(-1).missed, ['octopus', 'present-simple']);
  assert.equal('missed' in (await sync(p, c, [play()])).data.profile.sessions.at(-1), false);
  const before = await db.gameSession.count({ where: { childId: c.id } });
  for (const bad of ['octopus', [1], ['Not A Word!'], Array(21).fill('cat')]) await sync(p, c, [play(bad)]);
  assert.equal(await db.gameSession.count({ where: { childId: c.id } }), before);
});

test('one visitor cannot lock others out of logging in', async () => {
  const p = await signUp();
  const login = (from, pass = 'salah') => call('POST', '/parent/login', { from, body: { email: p.email, password: pass } });
  // The proxy adds the real address last, so a made-up one in front of it gains nothing.
  let last; for (let i = 0; i < 41; i++) last = await login(`10.9.8.${i}, 203.0.113.9`);
  assert.equal(last.status, 429);
  assert.equal((await login('198.51.100.7', password)).status, 200);
});

test('errors keep one shape and too many logins are refused', async () => {
  const broken = await fetch(`${base}/parent/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.deepEqual([broken.status, (await broken.json()).error.code], [400, 'invalid_request']);
  assert.equal((await call('GET', '/nothing')).error.code, 'not_found');
  const cors = await fetch(`${base}/worlds`, { headers: { origin: 'https://evil.example' } });
  assert.equal(cors.headers.get('access-control-allow-origin'), null);
  let last; for (let i = 0; i < 45; i++) { last = await call('POST', '/parent/login', { body: { email: 'x', password: 'y' } }); if (last.status === 429) break; }
  assert.equal(last.error.code, 'too_many_requests');
});
