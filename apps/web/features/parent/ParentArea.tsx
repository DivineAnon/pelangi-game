'use client';
import { pui } from '@pelangi/content';
import type { Lang } from '@pelangi/game-core';
import { useEffect, useState } from 'react';
import { BackIcon } from '@/components/ui';
import { useStore } from '@/services/store';
import { Account, childName, Privacy, useParent } from './Account';
import { ChildForm } from './ChildForm';
import { Report } from './Report';

const tabs = ['report', 'child', 'account', 'privacy'] as const;

export function ParentArea({ lang, onLeave, onAddChild }: { lang: Lang; onLeave: () => void; onAddChild: () => void }) {
  const { children, activeId } = useStore((s) => s.save);
  const [tab, setTab] = useState<(typeof tabs)[number]>(children.length ? 'report' : 'account');
  const [childId, setChildId] = useState(activeId);
  const child = children.find((c) => c.id === childId) ?? children[0];
  useEffect(() => {
    void navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear progress; asked here because some browsers show a question
    return () => useParent.setState({ token: null });
  }, []);
  return (
    <main className="paper" lang={lang}>
      <div className="safe mx-auto grid max-w-5xl gap-4">
        <header className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn" onClick={onLeave}><BackIcon />{pui.toGame[lang]}</button>
          <h1 className="font-display text-2xl font-bold">{pui.gateTitle[lang]}</h1>
        </header>
        <nav className="flex flex-wrap gap-2">
          {tabs.map((t) => <button key={t} type="button" className="btn bg-white" aria-current={t === tab ? 'page' : undefined} onClick={() => setTab(t)}>{pui[t][lang]}</button>)}
        </nav>
        {(tab === 'report' || tab === 'child') && (
          <div className="flex flex-wrap items-center gap-2">
            {children.map((c) => <button key={c.id} type="button" className="btn bg-white" aria-pressed={c === child} onClick={() => setChildId(c.id)}>{childName(c, lang)}</button>)}
            <button type="button" className="btn" onClick={onAddChild}>+ {pui.addChild[lang]}</button>
          </div>
        )}
        {(tab === 'report' || tab === 'child') && !child && <p className="card">{pui.noChild[lang]}</p>}
        {tab === 'report' && child && <Report profile={child.profile} lang={lang} />}
        {tab === 'child' && child && <ChildForm key={child.id} child={child} lang={lang} />}
        {tab === 'account' && <Account lang={lang} onPolicy={() => setTab('privacy')} />}
        {tab === 'privacy' && <Privacy lang={lang} />}
      </div>
    </main>
  );
}
