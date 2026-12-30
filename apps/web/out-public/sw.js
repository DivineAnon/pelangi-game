const VERSION = "12c51089ef32";
const FILES = ["/","/_next/static/chunks/09zobk-t6whgw.js","/_next/static/chunks/0cz1d0mv5g_q7.js","/_next/static/chunks/0g51035bz11ic.js","/_next/static/chunks/0ii0wmvksr1b7.js","/_next/static/chunks/0q6hz4onqqss5.js","/_next/static/chunks/0ybvs-j0c-31k.js","/_next/static/chunks/12zzghlqdi8c5.js","/_next/static/chunks/16gbonn0f9yqb.js","/_next/static/chunks/192ypvbh-a_xc.js","/_next/static/chunks/1g8r8fhhz19h_.js","/_next/static/chunks/1uqz3h9zu_gmj.js","/_next/static/chunks/1w998bag4a2ul.js","/_next/static/chunks/1wszb9cem3-le.js","/_next/static/chunks/2-hgd4qbw3zwm.js","/_next/static/chunks/200lg4a47-1hl.js","/_next/static/chunks/23cm18a4ad8kg.js","/_next/static/chunks/28zkgr6gxo9ai.js","/_next/static/chunks/2_rhe6gwcjrsc.css","/_next/static/chunks/2a-omg21dz1on.js","/_next/static/chunks/2u22kujt0w3i5.js","/_next/static/chunks/34-_r1zwe_6rb.js","/_next/static/chunks/35ago2flwxktf.js","/_next/static/chunks/3brqq5k0jfbif.js","/_next/static/chunks/3dwcel-4-dnox.js","/_next/static/chunks/3m-nlh6zd_eg-.js","/_next/static/chunks/3nv82gno2rw2x.js","/_next/static/chunks/3z6vpdcgt2iuv.js","/_next/static/chunks/43cm9tcsrdhss.js","/_next/static/chunks/turbopack-2lihmh2pdnr2x.js","/_next/static/media/01a1b57b2e0cef27-s.1vcas2uk12q5a.woff2","/_next/static/media/106680e3cb941a97-s.0dpkqgqz79smb.woff2","/_next/static/media/10e5db483fb7b6ef-s.2c8-7nzo1jf9r.woff2","/_next/static/media/29e2a75af8e45044-s.p.2kjei9psvcorz.woff2","/_next/static/media/3df855c5313a6ce1-s.3wiqdwqz1gfqe.woff2","/_next/static/media/4686f7842ee651e2-s.p.2zp15__9k16__.woff2","/_next/static/media/648e19a466ec92f1-s.2demiz2t05dx4.woff2","/_next/static/media/e27b85d01cb4b1af-s.1zkvd_innyig_.woff2","/_next/static/media/fb935d2767b6bc53-s.1znw80anc03tc.woff2","/_next/static/media/icon.2e37plo0cgy_r.svg","/_next/static/yVKuY-5edIqRXi75VDqyf/_buildManifest.js","/_next/static/yVKuY-5edIqRXi75VDqyf/_clientMiddlewareManifest.js","/_next/static/yVKuY-5edIqRXi75VDqyf/_ssgManifest.js","/icon.svg","/icons/apple-touch-icon.png","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/manifest.webmanifest"];
const API = "https://pelangi.andrianus.web.id";
/* Built by make-sw.mjs, which fills in VERSION, FILES and API. The whole game is stored at the first visit and then plays offline. */
const CACHE = `pelangi-${VERSION}`;

self.addEventListener('install', (e) => {
  // `reload` skips the browser's own cache, so a release never mixes with older files.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
  // No skipWaiting: a new version starts once the game is closed, never in the middle of playing.
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('pelangi-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(request.mode === 'navigate' ? '/' : request, { ignoreSearch: true, ignoreVary: true }))
    .then((hit) => hit ?? fetch(request)));
});

/**
 * Background sync, where the browser has it: sends progress after the game was closed without internet.
 * It only sends. The game sends the same facts again and then clears them, and the server ignores repeats.
 */
self.addEventListener('sync', (e) => { if (e.tag === 'progress' && API) e.waitUntil(sendProgress()); });

const readSave = () => new Promise((ok, bad) => {
  const open = indexedDB.open('keyval-store');
  open.onerror = () => bad(open.error);
  open.onsuccess = () => {
    const read = open.result.transaction('keyval').objectStore('keyval').get('pelangi:save');
    read.onsuccess = () => { open.result.close(); ok(read.result); };
    read.onerror = () => bad(read.error);
  };
});

async function sendProgress() {
  const save = await readSave();
  if (!save?.account?.token) return;
  for (const child of save.children.filter((c) => c.linked && c.outbox.length)) {
    const res = await fetch(`${API}/api/v1/children/${child.id}/sync`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${save.account.token}` }, body: JSON.stringify({ events: child.outbox.slice(0, 500) }),
    });
    if (res.status >= 500 || res.status === 429) throw new Error('Try again later'); // the browser repeats the sync
  }
}
