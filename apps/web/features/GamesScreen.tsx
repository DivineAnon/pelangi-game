'use client';
import { avatars, games, ui, type GameDef } from '@pelangi/content';
import { isOlder, type MiniGameRef, type Profile } from '@pelangi/game-core';
import { useEffect, useState } from 'react';
import { Art, BackIcon, ToyButton } from '@/components/ui';
import { artSvg } from '@/game/art';
import { speak } from '@/services/audio';
import { useStore } from '@/services/store';
import { Celebration, type Prize } from './Celebration';
import { MiniGameHost } from './MiniGameHost';
import { prizeFor } from './prize';

const tones = ['sunny', 'sky', 'nature', 'magic'] as const;

/** All mini-games, free to play at any time. */
export function GamesScreen({ profile, onLeave }: { profile: Profile; onLeave: () => void }) {
  const { lang } = profile;
  const dispatch = useStore((s) => s.dispatch);
  const [playing, setPlaying] = useState<MiniGameRef | null>(null);
  const [prize, setPrize] = useState<{ prize: Prize; game: MiniGameRef } | null>(null);
  useEffect(() => { speak(ui.games, lang); }, [lang]);
  const avatar = avatars.find((a) => a.id === profile.avatarId) ?? avatars[0]!;
  const open = (g: GameDef) => {
    const themes = (isOlder(profile.ageGroup) && g.olderThemes) || g.themes;
    speak(g.name, lang);
    setPlaying({ code: g.code, theme: themes[Math.floor(Math.random() * themes.length)] });
  };

  return (
    <main className="screen safe flex flex-col gap-3">
      <header className="flex items-center gap-4">
        <ToyButton round label={ui.map[lang]} onClick={onLeave}><BackIcon /></ToyButton>
        <h1 className="font-display text-3xl font-extrabold">{ui.games[lang]}</h1>
      </header>
      <ul className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 touch-pan-y auto-rows-min grid-cols-2 content-start gap-4 overflow-y-auto p-2 sm:grid-cols-3 lg:grid-cols-5">
        {games.map((g, i) => (
          <li key={g.code}>
            <ToyButton tone={tones[i % 4]} label={g.name[lang]} className="w-full flex-col px-2! py-4! text-xl!" onClick={() => open(g)}>
              <Art svg={artSvg(g.icon)} className="size-24" /><span className="grid h-11 place-items-center">{g.name[lang]}</span>
            </ToyButton>
          </li>
        ))}
      </ul>
      {playing && (
        <MiniGameHost game={playing} host={avatar.look} profile={profile} onExit={() => setPlaying(null)}
          onDone={(session) => {
            setPrize({ game: playing, prize: prizeFor(profile, () => dispatch({ type: 'game-finished', session })) });
            setPlaying(null);
          }} />
      )}
      {prize && <Celebration prize={prize.prize} lang={lang} onClose={() => setPrize(null)} onAgain={() => { setPlaying(prize.game); setPrize(null); }} />}
    </main>
  );
}
