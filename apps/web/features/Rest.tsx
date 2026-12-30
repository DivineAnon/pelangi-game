'use client';
import { avatars, pui, ui } from '@pelangi/content';
import type { Profile } from '@pelangi/game-core';
import { useEffect, useState } from 'react';
import { Art, ParentIcon, ToyButton } from '@/components/ui';
import { artSvg, faceSvg } from '@/game/art';
import { setMusic, speak } from '@/services/audio';
import { Gate } from './parent/Gate';

/** A soft good night when the time set by the parent is over. Nothing is lost and nothing counts down. */
export function Rest({ profile, onMore, onParents }: { profile: Profile; onMore: () => void; onParents: () => void }) {
  const { lang, music } = profile;
  const [gate, setGate] = useState<(() => void) | null>(null);
  const avatar = avatars.find((a) => a.id === profile.avatarId) ?? avatars[0]!;
  useEffect(() => { speak(ui.restLine, lang); setMusic(false); return () => setMusic(music); }, [lang, music]);
  if (gate) return <Gate lang={lang} onPass={gate} onBack={() => setGate(null)} />;
  return (
    <main className="screen safe z-30 flex flex-col text-white" style={{ background: 'linear-gradient(#2c2560, #5b4fa8 70%, #8c7be0)' }}>
      <div className="m-auto grid justify-items-center gap-4 text-center">
        <Art svg={artSvg('moon')} className="size-20" />
        <Art svg={faceSvg(avatar.look, profile.wearing)} className="size-36 landscape:max-h-[28vh]" />
        <h1 className="font-display text-4xl font-extrabold">{ui.restTitle[lang]}</h1>
        <p className="max-w-md text-xl">{ui.restLine[lang]}</p>
      </div>
      <div className="flex justify-center gap-3">
        <ToyButton label={pui.moreTime[lang]} className="text-lg!" onClick={() => setGate(() => onMore)}>{pui.moreTime[lang]}</ToyButton>
        <ToyButton round label={ui.parents[lang]} onClick={() => setGate(() => onParents)}><ParentIcon /></ToyButton>
      </div>
    </main>
  );
}
