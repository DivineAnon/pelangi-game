'use client';
import { ui, type Look } from '@pelangi/content';
import type { GameSession, MiniGameRef, Profile, Text } from '@pelangi/game-core';
import { useEffect, useRef, useState } from 'react';
import { BackIcon, ToyButton } from '@/components/ui';
import { miniGames } from '@/game/mini-games-2d/registry';
import { speak } from '@/services/audio';
import { useBusy } from '@/services/store';

export function MiniGameHost({ game, host, profile, first, onDone, onExit }: {
  game: MiniGameRef; host: Look; profile: Profile; first?: number; onDone: (session: Omit<GameSession, 'id'>) => void; onExit: () => void;
}) {
  const { code, theme = '' } = game;
  const { lang, ageGroup } = profile;
  useBusy();
  const stage = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState<Text>(ui.loading);
  const latest = useRef({ onDone, onExit, host, level: profile.levels[code] ?? 1, review: profile.sessions.filter((s) => s.game === code).at(-1)?.missed ?? [] });
  useEffect(() => { latest.current.onDone = onDone; latest.current.onExit = onExit; });

  useEffect(() => {
    let gone = false;
    let remove: (() => void) | undefined;
    const startedAt = Date.now();
    stage.current!.focus(); // otherwise Enter still presses the button that opened the game
    void (async () => {
      try {
        const start = await miniGames[code]!();
        if (gone) return;
        const stop = await start(stage.current!, {
          age: ageGroup, level: latest.current.level, review: latest.current.review, lang, first, theme, host: latest.current.host,
          say: (text) => { if (!gone) { setCaption(text); speak(text, lang); } },
          onDone: (r) => { if (!gone) latest.current.onDone({ game: code, startedAt, seconds: Math.round((Date.now() - startedAt) / 1000), ...r }); },
        });
        if (gone) stop(); else remove = stop;
      } catch (error) {
        console.error('Mini-game could not start', error);
        if (!gone) latest.current.onExit();
      }
    })();
    return () => { gone = true; remove?.(); };
  }, [code, theme, ageGroup, lang, first]);

  return (
    <section className="screen safe z-30 flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <ToyButton round label={ui.back[lang]} onClick={onExit}><BackIcon /></ToyButton>
        <p role="status" className="font-display text-xl leading-tight font-bold sm:text-3xl">{caption[lang]}</p>
      </div>
      <div ref={stage} tabIndex={-1} className="min-h-0 flex-1 touch-none overflow-hidden outline-none!" />
    </section>
  );
}
