'use client';
import { Capacitor } from '@capacitor/core';
import { avatars, policy, POLICY_VERSION, pui } from '@pelangi/content';
import type { ChildSave, Lang } from '@pelangi/game-core';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { create } from 'zustand';
import { api, ApiFailure, failureText, hasServer, type ServerChild, type Session } from '@/services/api';
import { useStore } from '@/services/store';
import { syncNow } from '@/services/sync';

/** The token that can change the account. Never stored, and gone when the parent area closes. */
export const useParent = create<{ token: string | null }>()(() => ({ token: null }));

export const childName = (c: ChildSave, lang: Lang) => c.nickname || avatars.find((a) => a.id === c.profile.avatarId)?.name[lang] || pui.child1[lang];

/** Runs one request at a time and keeps what went wrong in words. A session that ended asks for the password again. */
function useAction(lang: Lang) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try { await work(); return true; } catch (e) {
      if (e instanceof ApiFailure && e.status === 401 && e.code === 'unauthorized') useParent.setState({ token: null });
      setError(failureText(e, lang));
      return false;
    } finally { setBusy(false); }
  };
  return { busy, error, run };
}
const Problem = ({ text }: { text: string }) => (text ? <p role="alert" className="rounded-xl bg-[#fde4e8] px-3 py-2 text-[#9b1c36]">{text}</p> : null);

export function Confirm({ lang, title, text, yes, password, onYes, onNo }: {
  lang: Lang; title: string; text: ReactNode; yes: string; password?: boolean; onYes: (password: string) => Promise<unknown>; onNo: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState('');
  const { busy, error, run } = useAction(lang);
  useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog ref={box} onClose={onNo} aria-label={title} className="card m-auto w-[min(28rem,92vw)] text-ink backdrop:bg-ink/50">
      <form className="grid gap-4" onSubmit={async (e) => { e.preventDefault(); if (await run(() => onYes(typed))) onNo(); }}>
        <h2>{title}</h2><p>{text}</p>
        {password && <label className="field">{pui.password[lang]}<input type="password" required autoComplete="current-password" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>}
        <Problem text={error} />
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn" onClick={onNo}>{pui.cancel[lang]}</button>
          <button type="submit" className="btn btn-danger" disabled={busy}>{yes}</button>
        </div>
      </form>
    </dialog>
  );
}

/** Children of the account appear on this device. Guests stay guests until the parent moves them. */
async function enter({ parent, token, deviceToken }: Session) {
  const children = await api<ServerChild[]>('GET', '/children', undefined, token);
  const { save, write } = useStore.getState();
  const known = new Set(save.children.map((c) => c.id));
  const added = children.filter((c) => !known.has(c.id)).map(({ id, nickname, profile }): ChildSave => ({ id, nickname, profile, outbox: [], linked: true }));
  const all = [...save.children, ...added];
  write({ ...save, children: all, activeId: save.activeId ?? all[0]?.id ?? null, account: { email: parent.email, token: deviceToken } });
  useParent.setState({ token });
  void syncNow();
}

export function SignIn({ lang, onPolicy }: { lang: Lang; onPolicy?: () => void }) {
  const known = useStore((s) => s.save.account?.email);
  const [fresh, setFresh] = useState(false);
  const { busy, error, run } = useAction(lang);
  const registering = fresh && !known;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const login = { email: known ?? String(form.get('email')), password: String(form.get('password')) };
    void run(async () => enter(await api<Session>('POST', `/parent/${registering ? 'register' : 'login'}`, registering ? { ...login, consent: true, consentVersion: POLICY_VERSION } : login)));
  };
  return (
    <form className="grid gap-4" onSubmit={submit}>
      {!known && (
        <div className="flex gap-2">
          {[false, true].map((v) => <button key={String(v)} type="button" className="btn flex-1" aria-pressed={v === fresh} onClick={() => setFresh(v)}>{(v ? pui.register : pui.login)[lang]}</button>)}
        </div>
      )}
      {known ? <p>{pui.signedIn[lang]} <strong>{known}</strong></p> : <label className="field">{pui.email[lang]}<input name="email" type="email" required maxLength={255} autoComplete="email" autoCapitalize="none" /></label>}
      <label className="field">{pui.password[lang]}<input name="password" type="password" required minLength={registering ? 10 : 1} maxLength={200} autoComplete={registering ? 'new-password' : 'current-password'} />
        {registering && <span className="text-sm font-semibold">{pui.passwordRule[lang]}</span>}
      </label>
      {registering && (
        <div className="grid gap-1">
          <label className="flex items-start gap-3"><input type="checkbox" required className="mt-1 size-6 flex-none accent-ink" /><span>{pui.consent[lang]}</span></label>
          {onPolicy && <button type="button" className="justify-self-start py-2 font-extrabold underline" onClick={onPolicy}>{pui.readPolicy[lang]}</button>}
        </div>
      )}
      <Problem text={error} />
      <button type="submit" className="btn btn-main" disabled={busy}>{(registering ? pui.register : pui.login)[lang]}</button>
    </form>
  );
}

function ChangePassword({ lang }: { lang: Lang }) {
  const token = useParent((s) => s.token);
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction(lang);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setSaved(false);
    if (await run(async () => enter(await api<Session>('POST', '/parent/password', { password: data.get('old'), newPassword: data.get('new') }, token)))) { form.reset(); setSaved(true); }
  };
  return (
    <form className="card grid gap-3" onSubmit={submit}>
      <h2>{pui.changePassword[lang]}</h2><p className="text-sm">{pui.changePasswordNote[lang]}</p>
      <label className="field">{pui.password[lang]}<input name="old" type="password" required autoComplete="current-password" /></label>
      <label className="field">{pui.passwordNew[lang]}<input name="new" type="password" required minLength={10} maxLength={200} autoComplete="new-password" /><span className="text-sm font-semibold">{pui.passwordRule[lang]}</span></label>
      <Problem text={error} />
      <div className="flex items-center gap-3"><button type="submit" className="btn" disabled={busy}>{pui.save[lang]}</button><span role="status">{saved && pui.saved[lang]}</span></div>
    </form>
  );
}

/** Gives the file to the share sheet inside the phone apps, where downloads do not exist. */
async function saveFile(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' });
  if (!Capacitor.isNativePlatform() || !navigator.canShare?.({ files: [file] })) {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    return;
  }
  await navigator.share({ files: [file] }).catch(() => {}); // the parent closed the share sheet
}

const exportName = () => `petualangan-pelangi-${new Date().toISOString().slice(0, 10)}.json`;

export function Account({ lang, onPolicy }: { lang: Lang; onPolicy: () => void }) {
  const { save, changeChild } = useStore();
  const token = useParent((s) => s.token);
  const [asking, setAsking] = useState<'logout' | 'delete' | null>(null);
  const { busy, error, run } = useAction(lang);
  const { account } = save;
  if (!hasServer) return <section className="card"><h2>{pui.account[lang]}</h2><p className="mt-2">{pui.noServer[lang]}</p></section>;
  const guests = save.children.filter((c) => !c.linked);
  const waiting = save.children.some((c) => c.linked && c.outbox.length);

  const leave = async () => {
    await useStore.getState().erase((now) => {
      const children = now.children.filter((c) => !c.linked);
      return { ...now, children, account: null, activeId: children.some((c) => c.id === now.activeId) ? now.activeId : children[0]?.id ?? null };
    });
    useParent.setState({ token: null });
  };
  const moveUp = (c: ChildSave) => run(async () => {
    const { ageGroup, avatarId, lang: l } = c.profile;
    await api('POST', '/children', { id: c.id, nickname: c.nickname ?? undefined, ageGroup, avatarId, lang: l }, token);
    changeChild(c.id, (x) => ({ ...x, linked: true }));
    await syncNow();
  });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {!account || !token ? (
        <section className="card grid gap-4"><h2>{(account ? pui.login : pui.account)[lang]}</h2><p>{(account ? pui.signInAgain : pui.accountWhy)[lang]}</p><SignIn lang={lang} onPolicy={onPolicy} /></section>
      ) : (
        <section className="card grid gap-4">
          <div><h2>{pui.account[lang]}</h2><p className="mt-1 break-words">{pui.signedIn[lang]} <strong>{account.email}</strong></p></div>
          {guests.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fff0d6] p-3">
              <p>{pui.onlyHere[lang]} <strong>{childName(c, lang)}</strong></p>
              <button type="button" className="btn btn-main" disabled={busy} onClick={() => void moveUp(c)}>{pui.moveUp[lang]}</button>
            </div>
          ))}
          <Problem text={error} />
          <button type="button" className="btn justify-self-start" disabled={busy} onClick={() => void run(async () => saveFile(exportName(), JSON.stringify(await api('GET', '/parent/export', undefined, token), null, 2)))}>{pui.export[lang]}</button>
        </section>
      )}
      {account && token && <ChangePassword lang={lang} />}
      {account && (
        <section className="card grid gap-3">
          <p role="status">{(!account.token ? pui.syncStopped : waiting ? pui.waiting : pui.synced)[lang]}</p>
          {account.token && waiting && <button type="button" className="btn justify-self-start" onClick={() => void syncNow()}>{pui.syncNow[lang]}</button>}
          <button type="button" className="btn justify-self-start" onClick={() => { setAsking('logout'); void syncNow(); }}>{pui.logout[lang]}</button>
          {token && <button type="button" className="btn btn-danger justify-self-start" onClick={() => setAsking('delete')}>{pui.deleteAccount[lang]}</button>}
        </section>
      )}
      {asking === 'logout' && <Confirm lang={lang} title={pui.logout[lang]} text={<>{pui.logoutAsk[lang]}{waiting && <strong className="mt-2 block">{pui.logoutUnsent[lang]}</strong>}</>} yes={pui.logout[lang]} onYes={async () => { if (account?.token) await api('POST', '/parent/logout', undefined, account.token).catch(() => {}); await leave(); /* also without internet */ }} onNo={() => setAsking(null)} />}
      {asking === 'delete' && <Confirm lang={lang} title={pui.deleteAccount[lang]} text={pui.deleteAccountAsk[lang]} yes={pui.deleteYes[lang]} password onYes={async (password) => { await api('DELETE', '/parent/me', { password }, token); await leave(); }} onNo={() => setAsking(null)} />}
    </div>
  );
}

export function Privacy({ lang }: { lang: Lang }) {
  const children = useStore((s) => s.save.children);
  const operator = process.env.NEXT_PUBLIC_PRIVACY_NAME;
  const contact = process.env.NEXT_PUBLIC_PRIVACY_CONTACT;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
      <section className="card grid gap-4">
        {policy.map((p) => <div key={p.title.en} className="max-w-prose"><h2>{p.title[lang]}</h2><p className="mt-1">{p.text[lang]}</p></div>)}
        {operator && contact && (
          <div className="max-w-prose"><h2>{pui.operator[lang]}</h2>
            <p className="mt-1">{pui.runBy[lang]} <strong>{operator}</strong>. {pui.contactUs[lang]} {contact.includes('@') ? <a className="font-bold break-words underline" href={`mailto:${contact}`}>{contact}</a> : <strong>{contact}</strong>}.</p>
          </div>
        )}
      </section>
      {children.length > 0 && (
        <section className="card">
          <button type="button" className="btn" onClick={() => void saveFile(exportName(), JSON.stringify(children.map(({ id, nickname, profile }) => ({ id, nickname, profile })), null, 2))}>{pui.export[lang]}</button>
        </section>
      )}
    </div>
  );
}
