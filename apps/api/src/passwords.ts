import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// OWASP's scrypt settings: 64 MB of memory per check.
const cost = { N: 2 ** 16, r: 8, p: 2, maxmem: 96 * 1024 * 1024 };
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, bad) => scrypt(password.normalize('NFKC'), salt, 32, cost, (e, key) => (e ? bad(e) : ok(key))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `scrypt1$${salt.toString('base64')}$${(await derive(password, salt)).toString('base64')}`;
}

export async function checkPassword(password: string, stored: string): Promise<boolean> {
  const [, salt = '', key = ''] = stored.split('$');
  const want = Buffer.from(key, 'base64');
  const got = await derive(password, Buffer.from(salt, 'base64'));
  return want.length === got.length && timingSafeEqual(want, got);
}
