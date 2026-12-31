'use client';
import { avatars, ui } from '@pelangi/content';
import type { AgeGroup, Lang, Text } from '@pelangi/game-core';
import { useEffect, useState } from 'react';
import { Art, BackIcon, ToyButton } from '@/components/ui';
import { CritterStage } from '@/game/adventure-3d/CritterStage';
import { faceSvg } from '@/game/art';
import { speak } from '@/services/audio';

export function Heading({ text, lang, onBack }: { text: Text; lang: Lang; onBack: () => void }) {
  useEffect(() => { speak(text, lang); }, [text, lang]);
  return (
    <div className="flex items-center gap-4">
      <ToyButton round label={ui.back[lang]} onClick={onBack}><BackIcon /></ToyButton>
      <h1 className="font-display text-3xl leading-none font-extrabold sm:text-5xl">{text[lang]}</h1>
    </div>
  );
}

const ages: { id: AgeGroup; candles: number; tone: 'nature' | 'sky' | 'magic' | 'sunny' }[] = [
  { id: '3-4', candles: 3, tone: 'nature' }, { id: '4-5', candles: 4, tone: 'sky' }, { id: '5-6', candles: 5, tone: 'magic' },
  { id: '7-9', candles: 7, tone: 'sunny' }, { id: '10-12', candles: 10, tone: 'nature' }, { id: '13-15', candles: 13, tone: 'sky' },
];

function Cake({ candles }: { candles: number }) {
  return (
    <svg viewBox="0 0 120 96" className="h-20 portrait:h-16 landscape:h-[16vh] landscape:max-h-32" aria-hidden>
      {Array.from({ length: candles }, (_, i) => {
        const gap = Math.min(17, 92 / candles);
        const wide = Math.min(6, gap * 0.6);
        const x = 60 + (i - (candles - 1) / 2) * gap;
        return <g key={i}><rect x={x - wide / 2} y="22" width={wide} height="26" rx="3" fill="#fff" /><path d={`M${x} 4q${wide * 1.3} 10 0 15q${-wide * 1.3}-5 0-15Z`} fill="#FFD057" /></g>;
      })}
      <rect x="10" y="44" width="100" height="44" rx="14" fill="#FFF6E6" />
      <path d="M10 58q0-14 14-14h72q14 0 14 14v4q-8 12-16.500 0-8.500 12-17 0-8.500 12-16.500 0-8.500 12-17 0-8.500 12-17 0-8 12-16 0Z" fill="#F2647C" />
    </svg>
  );
}

export function AgePicker({ lang, onPick, onBack }: { lang: Lang; onPick: (age: AgeGroup) => void; onBack: () => void }) {
  return (
    <main className="screen safe flex flex-col">
      <Heading text={ui.howOld} lang={lang} onBack={onBack} />
      <div className="m-auto grid w-full max-w-4xl grid-cols-3 gap-4 portrait:max-w-md portrait:grid-cols-2">
        {ages.map((a) => (
          <ToyButton key={a.id} tone={a.tone} label={`${a.id} ${ui.years[lang]}`} className="flex-col rounded-[2rem]! px-3! py-4! landscape:max-sm:py-2!" onClick={() => onPick(a.id)}>
            <Cake candles={a.candles} />
            <span className="text-4xl">{a.id.replace('-', '–')}</span>
          </ToyButton>
        ))}
      </div>
    </main>
  );
}

export function AvatarPicker({ lang, current, onPick, onBack }: { lang: Lang; current: string; onPick: (id: string) => void; onBack: () => void }) {
  const [id, setId] = useState(current);
  const avatar = avatars.find((a) => a.id === id) ?? avatars[0]!;
  return (
    <main className="screen overflow-hidden">
      <CritterStage key={avatar.id} looks={[avatar.look]} />
      <div className="safe absolute inset-0 flex flex-col">
        <Heading text={ui.whoAreYou} lang={lang} onBack={onBack} />
        <p className="mt-3 text-center font-display text-3xl font-bold landscape:mt-0" aria-live="polite">{avatar.name[lang]}</p>
        <div className="mt-auto flex flex-wrap items-center justify-center gap-3">
          {avatars.map((a) => (
            <ToyButton
              key={a.id} round tone={a.id === id ? 'sky' : 'white'} label={a.name[lang]} aria-pressed={a.id === id}
              className="size-20!" onClick={() => { setId(a.id); speak(a.name, lang); }}
            ><Art svg={faceSvg(a.look)} className="size-15" /></ToyButton>
          ))}
          <ToyButton tone="nature" label={ui.go[lang]} className="min-h-20! px-10! text-3xl!" onClick={() => onPick(avatar.id)}>{ui.go[lang]}</ToyButton>
        </div>
      </div>
    </main>
  );
}
