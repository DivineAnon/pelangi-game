'use client';
import { accessories, avatars, ui } from '@pelangi/content';
import type { Profile } from '@pelangi/game-core';
import { Art, ToyButton } from '@/components/ui';
import { CritterStage } from '@/game/adventure-3d/CritterStage';
import { accessorySvg, artSvg, faceSvg } from '@/game/art';
import { sfx, speak } from '@/services/audio';
import { useStore } from '@/services/store';
import { Heading } from './Setup';

/** Change the character and wear what was bought with rainbow coins. Coins only come from helping friends. */
export function Closet({ profile, onLeave }: { profile: Profile; onLeave: () => void }) {
  const { lang, wearing } = profile;
  const dispatch = useStore((s) => s.dispatch);
  const avatar = avatars.find((a) => a.id === profile.avatarId) ?? avatars[0]!;
  const touch = (id: string, price: number) => {
    const { name } = accessories.find((a) => a.id === id)!;
    if (profile.accessories.includes(id)) { dispatch({ type: 'settings', changes: { wearing: wearing === id ? null : id } }); speak(name, lang); return; }
    if (profile.coins < price) { sfx.soft(); speak(ui.needCoins, lang); return; }
    dispatch({ type: 'accessory-bought', accessory: id });
    dispatch({ type: 'settings', changes: { wearing: id } });
    sfx.win();
    speak(name, lang);
  };
  return (
    <main className="screen overflow-hidden">
      <CritterStage key={avatar.id} looks={[avatar.look]} wearing={wearing} />
      <div className="safe absolute inset-0 flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <Heading text={ui.dressUp} lang={lang} onBack={onLeave} />
          <span className="pill" title={ui.coins[lang]}><Art svg={artSvg('coin')} alt={ui.coins[lang]} className="size-9" />{profile.coins}</span>
        </div>
        <div className="mt-auto grid gap-3 landscape:mt-0 landscape:flex landscape:flex-1 landscape:items-end">
          <ul className="flex flex-wrap justify-center gap-2 landscape:max-w-56 landscape:shrink-0 landscape:justify-start landscape:self-start">
            {accessories.map((a) => {
              const own = profile.accessories.includes(a.id);
              return (
                <li key={a.id}>
                  <ToyButton tone={wearing === a.id ? 'sky' : 'white'} label={own ? a.name[lang] : `${a.name[lang]}, ${a.price} ${ui.coins[lang]}`} aria-pressed={wearing === a.id}
                    className="size-24! flex-col gap-0! rounded-3xl! p-1! landscape:max-h-[21vh]" onClick={() => touch(a.id, a.price)}>
                    <Art svg={accessorySvg(a.id)} className="h-12 w-16 object-contain" />
                    {!own && <span className="flex items-center gap-1 text-lg"><Art svg={artSvg('coin')} className="size-5" />{a.price}</span>}
                  </ToyButton>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap justify-center gap-2 landscape:flex-1">
            {avatars.map((a) => (
              <ToyButton key={a.id} round tone={a.id === avatar.id ? 'sky' : 'white'} label={a.name[lang]} aria-pressed={a.id === avatar.id}
                onClick={() => { dispatch({ type: 'settings', changes: { avatarId: a.id } }); speak(a.name, lang); }}><Art svg={faceSvg(a.look)} className="size-12" /></ToyButton>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
