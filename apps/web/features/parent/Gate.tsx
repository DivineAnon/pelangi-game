'use client';
import { pui, ui } from '@pelangi/content';
import type { Lang } from '@pelangi/game-core';
import { useState } from 'react';
import { BackIcon, LockIcon } from '@/components/ui';

const pick = () => 3 + Math.floor(Math.random() * 7);
const ask = (): [number, number] => [pick(), pick()];

/** Keeps young children out: a times table to read and solve. It guards against accidents and is not a password. */
export function Gate({ lang, onPass, onBack }: { lang: Lang; onPass: () => void; onBack: () => void }) {
  const [[a, b], setSum] = useState(ask);
  const [typed, setTyped] = useState('');
  const [missed, setMissed] = useState(false);
  const press = (n: number) => {
    const next = typed + n;
    if (next.length < String(a * b).length) return setTyped(next);
    if (Number(next) === a * b) return onPass();
    setMissed(true);
    setTyped('');
    setSum(ask());
  };
  return (
    <main className="paper grid place-items-center p-4" onKeyDown={(e) => { if (/^\d$/.test(e.key)) press(Number(e.key)); if (e.key === 'Backspace') setTyped(typed.slice(0, -1)); }}>
      <div className="card grid w-full max-w-sm gap-4 text-center landscape:max-w-2xl landscape:grid-cols-2 landscape:items-center">
        <div className="grid justify-items-center gap-2">
          <LockIcon />
          <h1 className="font-display text-2xl font-bold">{pui.gateTitle[lang]}</h1>
          <p role="status">{(missed ? pui.gateWrong : pui.gateAsk)[lang]}</p>
          <p className="font-display text-4xl font-bold tabular-nums" data-testid="gate-sum">{a} × {b} = <span className="inline-block min-w-14 border-b-4 border-ink text-left">{typed || '\u00a0'}</span></p>
          <button type="button" className="btn mt-2" onClick={onBack}><BackIcon />{pui.toGame[lang]}</button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <button key={n} type="button" autoFocus={n === 1} className={`btn min-h-14 text-2xl ${n ? '' : 'col-start-2'}`} onClick={() => press(n)}>{n}</button>)}
          <button type="button" className="btn min-h-14" aria-label={pui.erase[lang]} onClick={() => setTyped(typed.slice(0, -1))}>⌫</button>
        </div>
      </div>
      <span className="sr-only">{ui.parents[lang]}</span>
    </main>
  );
}
