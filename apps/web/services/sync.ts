import { catalog } from '@pelangi/content';
import { mergeSync } from '@pelangi/game-core';
import { api, ApiFailure, hasServer, type ServerChild } from './api';
import { useStore } from './store';

const BATCH = 500; // the most the server takes at once
let running: Promise<boolean> | null = null;

/** Sends what the server does not know yet and takes over what other devices did. True when everything arrived. */
export const syncNow = () => running ??= run().finally(() => { running = null; });

async function run(): Promise<boolean> {
  if (!hasServer) return false;
  const { getState } = useStore;
  for (const { id } of getState().save.children.filter((c) => c.linked)) {
    for (let more = true; more;) {
      const { save } = getState();
      const child = save.children.find((c) => c.id === id);
      if (!save.account?.token) return false;
      if (!child) break;
      const sent = child.outbox.slice(0, BATCH);
      try {
        const server = await api<ServerChild>('POST', `/children/${id}/sync`, { events: sent }, save.account.token);
        getState().changeChild(id, (c) => ({ ...mergeSync(c, sent, server.profile, catalog), nickname: server.nickname }));
        more = sent.length === BATCH;
      } catch (error) {
        const { status } = error as ApiFailure;
        const now = getState().save;
        // The parent deleted this profile on another device.
        if (status === 404) { await getState().removeChild(id); break; }
        if (status === 401 && now.account?.token === save.account.token) getState().write({ ...now, account: { ...now.account, token: null } });
        return false;
      }
    }
  }
  return true;
}

/** Asks the browser, where it can, to send progress later even if the game is closed by then. */
const later = () => navigator.serviceWorker?.ready
  .then((r) => (r as unknown as { sync?: { register(tag: string): Promise<void> } }).sync?.register('progress')).catch(() => {});

const unsent = () => useStore.getState().save.children.some((c) => c.linked && c.outbox.length);

/** Syncs at start, soon after something happened, and whenever the connection or the app comes back. */
export function startSync(): () => void {
  if (!hasServer) return () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const soon = () => { clearTimeout(timer); timer = setTimeout(() => void syncNow().then((ok) => { if (!ok) void later(); }), 3000); };
  const now = () => { if (!document.hidden) void syncNow(); };
  const retry = setInterval(() => { if (unsent()) void syncNow(); }, 60_000);
  const stop = useStore.subscribe((s, old) => { if (s.save !== old.save && unsent()) soon(); });
  addEventListener('online', now);
  document.addEventListener('visibilitychange', now);
  void syncNow();
  return () => { clearTimeout(timer); clearInterval(retry); stop(); removeEventListener('online', now); document.removeEventListener('visibilitychange', now); };
}
