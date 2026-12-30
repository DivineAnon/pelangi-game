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
