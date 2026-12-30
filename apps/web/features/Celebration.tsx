'use client';
import { animalById, badges, things, ui } from '@pelangi/content';
import type { Lang, Text } from '@pelangi/game-core';
import { useEffect } from 'react';
import { AgainIcon, Art, NextIcon, ToyButton } from '@/components/ui';
import { artSvg } from '@/game/art';
import { sfx, speak } from '@/services/audio';
import { useBusy } from '@/services/store';

const COLORS = ['#F2647C', '#FFB84D', '#FFD057', '#5CC9B0', '#75A8F7', '#B58AE8'];

export interface Prize { stars: number; coins: number; sticker?: string; animal?: string; badges: string[]; newWorld?: boolean }

export function Celebration({ prize, lang, onAgain, onClose }: { prize: Prize; lang: Lang; onAgain: () => void; onClose: () => void }) {
  useBusy();
  const { newWorld } = prize;
  useEffect(() => { sfx.win(); speak(newWorld ? ui.newWorld : ui.greatJob, lang); }, [lang, newWorld]);
  const gifts: { art: string; title: Text; name: Text }[] = [
    ...(prize.sticker ? [{ art: prize.sticker, title: ui.newSticker, name: things[prize.sticker]! }] : []),
    ...(prize.animal ? [{ art: `animal:${prize.animal}`, title: ui.newAnimal, name: animalById.get(prize.animal)!.name }] : []),
    ...prize.badges.map((id) => { const b = badges.find((x) => x.id === id)!; return { art: b.icon, title: ui.newBadge, name: b.name }; }),
  ].slice(0, 3);
  return (
    <section role="dialog" aria-modal aria-label={ui.greatJob[lang]} className="fixed inset-0 z-40 grid place-items-center overflow-hidden bg-ink/35">
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} aria-hidden className="confetti" style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 6], animationDuration: `${2.6 + (i % 5) * 0.5}s`, animationDelay: `${(i % 9) * 0.16}s` }} />
      ))}
      <div className="pop-in m-4 grid max-h-[94dvh] justify-items-center gap-4 overflow-y-auto rounded-[2.5rem] bg-white px-7 py-6 text-center landscape:max-h-[92dvh] landscape:gap-2">
        <h2 className="font-display text-4xl leading-none font-extrabold">{ui.greatJob[lang]}</h2>
        {gifts.length > 0 && (
          <ul className="flex flex-wrap items-end justify-center gap-5">
            {gifts.map((g) => (
              <li key={g.title.id + g.name.id} className="grid justify-items-center">
                <Art svg={artSvg(g.art)} alt={g.name[lang]} className={`${gifts.length > 1 ? 'size-24 landscape:size-[20vh]' : 'size-32 landscape:size-[26vh]'} -rotate-6`} />
                <p className="font-display text-xl leading-tight font-bold">{g.title[lang]}</p>
                <p className="font-extrabold">{g.name[lang]}</p>
              </li>
            ))}
          </ul>
        )}
        {newWorld && <p className="rounded-full bg-sunny px-5 py-1 font-display text-xl font-bold">{ui.newWorld[lang]}</p>}
        <div className="flex items-center gap-3">
          <span className="flex" role="img" aria-label={`${prize.stars} ${ui.stars[lang]}`}>{Array.from({ length: prize.stars }, (_, i) => <Art key={i} svg={artSvg('star')} className="size-14" />)}</span>
          {prize.coins > 0 && <span className="flex items-center gap-1 font-display text-3xl font-extrabold"><Art svg={artSvg('coin')} alt={ui.coins[lang]} className="size-12" />+{prize.coins}</span>}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <ToyButton tone="sky" label={ui.again[lang]} className="px-5!" onClick={onAgain}><AgainIcon />{ui.again[lang]}</ToyButton>
          <ToyButton tone="sunny" label={ui.next[lang]} className="px-5!" onClick={onClose}>{ui.next[lang]}<NextIcon /></ToyButton>
        </div>
      </div>
    </section>
  );
}
