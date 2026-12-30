'use client';
import { allQuests, animalById, badges, things, ui, worldDone, worlds } from '@pelangi/content';
import type { Lang, Profile, Text } from '@pelangi/game-core';
import { useState } from 'react';
import { Art, ToyButton } from '@/components/ui';
import { artSvg } from '@/game/art';
import { sfx, speak, unlockAudio } from '@/services/audio';
import { Heading } from './Setup';

const tabs = ['stickers', 'animals', 'badges', 'quests'] as const;
const icons = { stickers: 'flower', animals: 'animal:lion', badges: 'crown', quests: 'book' };

/** Found things show in colour and say their name; the others wait as a shadow. */
function Shelf({ items, lang }: { items: { art: string; name: Text; have: boolean; key: string }[]; lang: Lang }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
      {items.map((it) => (
        <li key={it.key}>
          <button type="button" disabled={!it.have} aria-label={it.have ? it.name[lang] : '?'} className="grid w-full justify-items-center rounded-3xl bg-white p-3 active:scale-95"
            onClick={() => { unlockAudio(); sfx.bounce(); speak(it.name, lang); }}>
            <Art svg={artSvg(it.art)} className={`w-full max-w-24 ${it.have ? '' : 'opacity-15 brightness-0'}`} />
            <span className="min-h-6 text-center leading-tight font-extrabold">{it.have ? it.name[lang] : ''}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Collection({ profile, onLeave }: { profile: Profile; onLeave: () => void }) {
  const { lang } = profile;
  const [tab, setTab] = useState<(typeof tabs)[number]>('stickers');
  return (
    <main className="screen safe flex flex-col gap-3">
      <Heading text={ui.collection} lang={lang} onBack={onLeave} />
      <div className="flex justify-center gap-3">
        {tabs.map((t) => (
          <ToyButton key={t} round tone={t === tab ? 'sunny' : 'white'} label={ui[t][lang]} aria-pressed={t === tab} onClick={() => { setTab(t); speak(ui[t], lang); }}>
            <Art svg={artSvg(icons[t])} className="size-11" />
          </ToyButton>
        ))}
      </div>
      <section aria-label={ui[tab][lang]} className="mx-auto min-h-0 w-full max-w-4xl flex-1 touch-pan-y overflow-y-auto pb-4">
        {tab === 'stickers' && <Shelf lang={lang} items={allQuests.map(({ id, reward: { sticker } }) => ({ key: id, art: sticker, name: things[sticker]!, have: profile.stickers.includes(sticker) }))} />}
        {tab === 'animals' && <Shelf lang={lang} items={allQuests.flatMap(({ reward: { animal } }) => (animal ? [{ key: animal, art: `animal:${animal}`, name: animalById.get(animal)!.name, have: profile.animals.includes(animal) }] : []))} />}
        {tab === 'badges' && <Shelf lang={lang} items={badges.map((b) => ({ key: b.id, art: b.icon, name: b.name, have: b.earned(profile) }))} />}
        {tab === 'quests' && worlds.map((w) => (
          <div key={w.id} className="mb-4">
            <h2 className="mb-2 font-display text-2xl font-extrabold">{w.name[lang]} <span className="font-bold">{worldDone(profile, w.id)}/{w.quests.length}</span></h2>
            <ul className="flex flex-wrap gap-2">
              {w.quests.map((q) => {
                const status = profile.quests[q.id]?.status;
                return (
                  <li key={q.id} className={`flex min-h-14 items-center gap-2 rounded-2xl py-1 pr-4 pl-2 font-extrabold ${status === 'completed' ? 'bg-nature' : status ? 'bg-sunny' : 'bg-white'}`}>
                    <Art svg={artSvg(q.reward.sticker)} className={`size-10 ${status ? '' : 'opacity-20 brightness-0'}`} />{q.title[lang]}
                    {status === 'completed' && <Art svg={artSvg('check')} alt={ui.done[lang]} className="size-6" />}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
