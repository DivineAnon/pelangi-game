'use client';
import { avatars, pui } from '@pelangi/content';
import { AGES, type AgeGroup, type ChildSave, type Lang, type Settings } from '@pelangi/game-core';
import { useState } from 'react';
import { Art } from '@/components/ui';
import { faceSvg } from '@/game/art';
import { api, failureText } from '@/services/api';
import { useStore } from '@/services/store';
import { Confirm, SignIn, useParent } from './Account';

const LIMITS = [15, 30, 45, 60, 90, 120];

/** Every choice is saved as soon as it is made, except the nickname, which is typed. */
export function ChildForm({ child, lang }: { child: ChildSave; lang: Lang }) {
  const { dispatch, changeChild, removeChild } = useStore();
  const token = useParent((s) => s.token);
  const [nickname, setNickname] = useState(child.nickname ?? '');
  const [state, setState] = useState<{ saved?: boolean; error?: string }>({});
  const [asking, setAsking] = useState(false);
  const { profile: p } = child;
  const set = (changes: Partial<Settings>) => dispatch({ type: 'settings', changes }, child.id);
  const locked = child.linked && !token; // names and deletion live on the server, so they need the parent
  const rename = async () => {
    try {
      const name = nickname.trim() || null;
      if (child.linked) await api('PATCH', `/children/${child.id}`, { nickname: name }, token);
      changeChild(child.id, (c) => ({ ...c, nickname: name }));
      setState({ saved: true });
    } catch (e) { setState({ error: failureText(e, lang) }); }
  };
  const remove = async () => {
    if (child.linked) await api('DELETE', `/children/${child.id}`, undefined, token).catch((e) => { if (e.status !== 404) throw e; });
    await removeChild(child.id);
  };
  const choice = <T extends string | boolean>(label: string, value: T, options: [T, string][], onPick: (v: T) => void) => (
    <fieldset>
      <legend className="mb-1.5 font-extrabold">{label}</legend>
      <div className="flex flex-wrap gap-2">{options.map(([v, text]) => <button key={String(v)} type="button" className="btn" aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>)}</div>
    </fieldset>
  );
  const onOff: [boolean, string][] = [[true, pui.on[lang]], [false, pui.off[lang]]];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="card grid gap-5">
        {locked ? <div className="grid gap-3"><p>{pui.signInAgain[lang]}</p><SignIn lang={lang} /></div> : (
          <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); void rename(); }}>
            <label className="field">{pui.nickname[lang]}<input value={nickname} maxLength={50} autoComplete="off" onChange={(e) => { setNickname(e.target.value); setState({}); }} /></label>
            <div className="flex items-center gap-3"><button className="btn" type="submit">{pui.save[lang]}</button><span role="status">{state.saved ? pui.saved[lang] : state.error}</span></div>
          </form>
        )}
        {choice<AgeGroup>(pui.age[lang], p.ageGroup, AGES.map((a) => [a, a.replace('-', '–')]), (ageGroup) => set({ ageGroup }))}
        <fieldset>
          <legend className="mb-1.5 font-extrabold">{pui.character[lang]}</legend>
          <div className="flex flex-wrap gap-2">
            {avatars.map((a) => <button key={a.id} type="button" className="btn px-2!" aria-label={a.name[lang]} aria-pressed={a.id === p.avatarId} onClick={() => set({ avatarId: a.id })}><Art svg={faceSvg(a.look)} className="size-11" /></button>)}
          </div>
        </fieldset>
      </section>
      <section className="card grid gap-5">
        <label className="field">{pui.limit[lang]}
          <select value={p.dailyMinutes ?? ''} onChange={(e) => set({ dailyMinutes: e.target.value ? Number(e.target.value) : null })}>
            <option value="">{pui.noLimit[lang]}</option>
            {[...new Set([...LIMITS, ...(p.dailyMinutes ? [p.dailyMinutes] : [])])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{m} {pui.minutes[lang]}</option>)}
          </select>
          <span className="text-sm font-semibold">{pui.limitNote[lang]}</span>
        </label>
        {choice<Lang>(pui.language[lang], p.lang, [['id', 'Bahasa Indonesia'], ['en', 'English']], (l) => set({ lang: l }))}
        {choice(pui.sound[lang], p.sound, onOff, (sound) => set({ sound }))}
        {choice(pui.music[lang], p.music, onOff, (music) => set({ music }))}
      </section>
      {!locked && <button type="button" className="btn btn-danger justify-self-start" onClick={() => setAsking(true)}>{pui.deleteChild[lang]}</button>}
      {asking && <Confirm lang={lang} title={pui.deleteChild[lang]} text={pui.deleteChildAsk[lang]} yes={pui.deleteYes[lang]} onYes={remove} onNo={() => setAsking(false)} />}
    </div>
  );
}
