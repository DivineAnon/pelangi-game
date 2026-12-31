'use client';
import { avatars, isUnlocked, ui, worlds } from '@pelangi/content';
import type { Profile } from '@pelangi/game-core';
import { useEffect, type CSSProperties } from 'react';
import { Art, BackIcon, BookIcon, GamesIcon, MuteIcon, ParentIcon, SoundIcon, ToyButton } from '@/components/ui';
import { artSvg, faceSvg } from '@/game/art';
import { sfx, speak, unlockAudio } from '@/services/audio';
import { useStore } from '@/services/store';
import { IslandArt } from './IslandArt';

/** Island centres in percent of the map, for landscape and portrait. */
const spots = [
  { l: [10, 72], p: [28, 90] }, { l: [21, 30], p: [72, 79] }, { l: [33, 72], p: [28, 67.5] }, { l: [44.5, 28], p: [72, 56] },
  { l: [56, 71], p: [28, 44.5] }, { l: [67.5, 30], p: [72, 33] }, { l: [79, 72], p: [28, 21.5] }, { l: [90, 31], p: [71, 10] },
] as const;

const BANDS = ['#F2647C', '#FF9A4D', '#FFD057', '#5CC9B0', '#75A8F7', '#B58AE8'];

/** The road between the islands is a rainbow, drawn as six stacked strokes from widest to thinnest. */
function RainbowRoad({ way, className }: { way: 'l' | 'p'; className: string }) {
  const pts = spots.map((s) => s[way]);
  const d = pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = pts[i - 1]!;
    return way === 'l' ? `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}` : `C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}`;
  }).join('');
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full ${className}`} aria-hidden>
      {BANDS.map((c, i) => <path key={c} d={d} fill="none" stroke={c} strokeWidth={54 - i * 9} strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}

export function MapScreen({ profile, onEnter, onGo, onHome }: {
  profile: Profile; onEnter: (id: string) => void; onGo: (to: 'games' | 'collection' | 'closet' | 'parents') => void; onHome: () => void;
}) {
  const { lang } = profile;
  const dispatch = useStore((s) => s.dispatch);
  const avatar = avatars.find((a) => a.id === profile.avatarId) ?? avatars[0]!;
  const face = faceSvg(avatar.look, profile.wearing);
  // The child stands on the newest world that is open.
  const here = worlds.findLastIndex((_, i) => isUnlocked(profile, i));
  useEffect(() => { speak(ui.whereTo, lang); }, [lang]);

  return (
    <main className="screen flex flex-col">
      <header className="safe z-10 flex items-center gap-3 pb-0!">
        <ToyButton round label={ui.back[lang]} onClick={onHome}><BackIcon /></ToyButton>
        <h1 className="sr-only">{ui.whereTo[lang]}</h1>
        <div className="mx-auto flex gap-2">
          <span className="pill max-[360px]:gap-1! max-[360px]:px-2!" title={ui.stars[lang]}><Art svg={artSvg('star')} alt={ui.stars[lang]} className="size-9 max-[360px]:size-6" />{profile.stars}</span>
          <span className="pill max-[360px]:gap-1! max-[360px]:px-2!" title={ui.coins[lang]}><Art svg={artSvg('coin')} alt={ui.coins[lang]} className="size-9 max-[360px]:size-6" />{profile.coins}</span>
        </div>
        <ToyButton round label={(profile.sound ? ui.soundOff : ui.soundOn)[lang]} onClick={() => dispatch({ type: 'settings', changes: { sound: !profile.sound } })}>
          {profile.sound ? <SoundIcon /> : <MuteIcon />}
        </ToyButton>
      </header>

      <div className="relative mx-auto min-h-0 w-full max-w-7xl flex-1">
        <RainbowRoad way="l" className="portrait:hidden" />
        <RainbowRoad way="p" className="landscape:hidden" />
        {worlds.map((world, i) => {
          const { l, p } = spots[i]!;
          const open = isUnlocked(profile, i);
          return (
            <button
              key={world.id} type="button" className="map-island" data-open={open}
              style={{ '--lx': `${l[0]}%`, '--ly': `${l[1]}%`, '--px': `${p[0]}%`, '--py': `${p[1]}%` } as CSSProperties}
              onClick={() => {
                unlockAudio();
                if (open) { sfx.pick(); onEnter(world.id); } else { sfx.soft(); speak(ui.asleep, lang); }
              }}
            >
              <IslandArt id={world.id} asleep={!open} />
              <span className="map-label">{world.name[lang]}{!open && <span className="sr-only">. {ui.asleep[lang]}</span>}</span>
              {i === here && <Art svg={face} className="map-you breathe" />}
            </button>
          );
        })}
      </div>

      <nav className="safe z-10 flex justify-center gap-4 pt-0!">
        <ToyButton round tone="sunny" label={ui.games[lang]} onClick={() => onGo('games')}><GamesIcon /></ToyButton>
        <ToyButton round tone="magic" label={ui.collection[lang]} onClick={() => onGo('collection')}><BookIcon /></ToyButton>
        <ToyButton round tone="nature" label={ui.dressUp[lang]} onClick={() => onGo('closet')}><Art svg={face} className="size-12" /></ToyButton>
        <ToyButton round label={ui.parents[lang]} onClick={() => onGo('parents')}><ParentIcon /></ToyButton>
      </nav>
    </main>
  );
}
