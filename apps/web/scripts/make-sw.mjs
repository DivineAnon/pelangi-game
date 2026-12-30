// Runs after `next build`: lists every exported file and writes out/sw.js.
import nextEnv from '@next/env';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'out');
nextEnv.loadEnvConfig(root);
const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name).slice(out.length).replaceAll('\\', '/'))
  .filter((f) => !['/sw.js', '/index.html', '/404.html', '/_not-found.html'].includes(f) && !f.endsWith('.txt') && !f.endsWith('.map')).sort();
const template = readFileSync(join(root, 'scripts/sw.js'), 'utf8');
const hash = createHash('sha256').update(template);
let size = 0;
for (const f of ['/index.html', ...files]) { const data = readFileSync(join(out, f)); size += data.length; hash.update(f).update(data); }
const values = { VERSION: hash.digest('hex').slice(0, 12), FILES: ['/', ...files], API: (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '') };
writeFileSync(join(out, 'sw.js'), `${Object.entries(values).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n')}\n${template}`);
console.log(`Service worker: ${files.length + 1} files, ${(size / 1e6).toFixed(1)} MB offline, version ${values.VERSION}`);
