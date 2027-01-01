// Serves only the built game and passes /api/v1 on; the database and the dev server stay private.
// The browser tests use this file too, with their own folder, port and API.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const web = `${import.meta.dirname}/../apps/web`;
const outDir = process.env.OUT_DIR || 'out-public';

/** Only scripts that came with this build may run. Read for every page, because a release replaces the files while this runs. */
const policy = () => {
  const pages = readdirSync(`${web}/${outDir}`).filter((f) => f.endsWith('.html')).map((f) => readFileSync(`${web}/${outDir}/${f}`, 'utf8'));
  const inline = pages.flatMap((html) => [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`));
  return [
    "default-src 'self'", `script-src 'self' ${[...new Set(inline)].join(' ')}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:",
    "connect-src 'self' data: blob:", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
};

export default {
  plugins: [{ name: 'headers', configurePreviewServer: ({ middlewares }) => void middlewares.use((req, res, next) => {
    const path = req.url.split('?')[0];
    if (path.startsWith('/api/')) return next(); // the API sets its own
    const extra = {
      // no-transform: Cloudflare's Rocket Loader would rewrite the scripts and break offline play.
      'Cache-Control': 'no-cache, no-transform',
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      ...(/(^|\/)[^.]*$|\.html$/.test(path) && { 'Content-Security-Policy': policy() }),
    };
    const send = res.writeHead;
    res.writeHead = (status, headers) => send.call(res, status, { ...headers, ...extra });
    next();
  }) }],
  root: web,
  build: { outDir },
  preview: {
    host: '127.0.0.1', port: Number(process.env.WEB_PORT || 3200), strictPort: true, allowedHosts: [process.env.PUBLIC_HOST].filter(Boolean),
    proxy: { '/api/v1': process.env.API_URL || 'http://127.0.0.1:4000' },
  },
};
