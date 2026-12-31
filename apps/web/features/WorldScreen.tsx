'use client';
import { avatars, propKinds, ui, type NpcDef, type WorldDef } from '@pelangi/content';
import { type GameSession, type Profile, type QuestDef, type Spoken } from '@pelangi/game-core';
import { useEffect, useRef, useState } from 'react';
import { Joystick } from '@/components/Joystick';
import { AgainIcon, Art, MapIcon, MuteIcon, NextIcon, SoundIcon, TalkIcon, ToyButton } from '@/components/ui';
import { artSvg, faceSvg } from '@/game/art';
import { useStick } from '@/game/adventure-3d/useStick';
import { WorldCanvas } from '@/game/adventure-3d/WorldCanvas';
import { sfx, speak } from '@/services/audio';
import { useStore } from '@/services/store';
import { Celebration, type Prize } from './Celebration';
import { MiniGameHost } from './MiniGameHost';
import { prizeFor } from './prize';

interface Talk { npc: NpcDef; lines: Spoken[]; line: number; replay: boolean; after?: () => void }

export default function WorldScreen({ world, profile, onLeave }: { world: WorldDef; profile: Profile; onLeave: () => void }) {
  const { lang } = profile;
  const { name } = world;
  const dispatch = useStore((s) => s.dispatch);
  const stick = useStick();
  const [near, setNear] = useState<string | null>(null);
  const [talk, setTalk] = useState<Talk | null>(null);
  const [playing, setPlaying] = useState<QuestDef | null>(null);
  const [prize, setPrize] = useState<{ prize: Prize; quest: QuestDef } | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const avatar = avatars.find((a) => a.id === profile.avatarId) ?? avatars[0]!;

  const friend = (q: QuestDef) => world.npcs.find((n) => n.id === q.npcId)!.name;
  const progress = (q: QuestDef) => profile.quests[q.id];
  /** The friend's first unfinished quest. When all are done they take turns to be played again. */
  const questOf = (npcId: string) => {
    const own = world.quests.filter((q) => q.npcId === npcId);
    return own.find((q) => progress(q)?.status !== 'completed') ?? own[profile.sessions.length % own.length];
  };
  const active = world.quests.find((q) => { const s = progress(q)?.status; return s === 'collecting' || s === 'returning'; });
  const found = active ? progress(active)!.found : [];
  const collecting = active && progress(active)!.status === 'collecting';
  const free = !talk && !playing && !prize;
  const upNext = active ?? world.quests.find((q) => !progress(q));

  useEffect(() => { speak(name, lang); }, [name, lang]);
  const line = talk?.lines[talk.line];
  useEffect(() => {
    if (!talk || !line) return;
    speak(lang === 'en' ? line.en : line, lang, talk.npc.voicePitch);
    next.current?.focus({ preventScroll: true });
  }, [talk, line, lang]);

  const startTalk = (npcId: string) => {
    const npc = world.npcs.find((n) => n.id === npcId);
    const quest = questOf(npcId);
    if (!npc || !quest || talk) return;
    const status = progress(quest)?.status;
    const say = (lines: Spoken[], after?: () => void, replay = false) => setTalk({ npc, lines, line: 0, after, replay });
    if (active && active !== quest && status !== 'completed') return say([{ id: `${ui.helpFirst.id} ${friend(active).id}.`, en: `${ui.helpFirst.en} ${friend(active).en}.` }]);
    if (!status) say(quest.lines.intro, () => {
      dispatch({ type: 'quest-started', quest: quest.id });
      if (!quest.spots.length) setPlaying(quest);
    });
    else if (status === 'collecting') say(quest.lines.reminder);
    else if (status === 'returning') say(quest.lines.found, () => setPlaying(quest));
    else say(quest.lines.thanks, () => setPlaying(quest), true);
  };
  const advance = () => {
    if (!talk) return;
    if (talk.line < talk.lines.length - 1) return setTalk({ ...talk, line: talk.line + 1 });
    setTalk(null);
    talk.after?.();
  };

  // Enter or Space greets the friend; inside a conversation the focused button handles them.
  const greet = useRef<() => void>(() => {});
  useEffect(() => { greet.current = () => { if (near && !talk && !playing && !prize) startTalk(near); }; });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.code !== 'Enter' && e.code !== 'Space') || e.repeat || (e.target as HTMLElement).tagName === 'BUTTON') return;
      e.preventDefault();
      greet.current();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  const finish = (session: Omit<GameSession, 'id'>) => {
    const quest = playing!;
    setPrize({ quest, prize: prizeFor(profile, () => dispatch({ type: 'game-finished', session, quest: quest.id })) });
    setPlaying(null);
  };

  return (
    <main className="screen overflow-hidden" style={{ background: world.colors.sky }}>
      <h1 className="sr-only">{name[lang]}</h1>
      <WorldCanvas
        world={world} look={avatar.look} wearing={profile.wearing} stick={stick}
        item={active?.item ?? ''}
        spots={collecting ? active.spots.flatMap((at, index) => (found.includes(index) ? [] : { index, at })) : []}
        callingNpc={free && !collecting && upNext ? upNext.npcId : null}
        talkingTo={talk?.npc.id ?? (playing ?? prize?.quest)?.npcId ?? null}
        happy={!!prize} paused={!!playing}
        onNear={setNear} onTalk={startTalk}
        onPick={(index) => {
          if (!active) return;
          sfx.pick();
          speak(String(found.length + 1), lang);
          dispatch({ type: 'item-found', quest: active.id, spot: index });
        }}
        onProp={(def) => { sfx.bounce(); speak(propKinds[def.kind].name, lang); }}
      />

      <div className="safe pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 *:pointer-events-auto">
        <ToyButton round label={ui.map[lang]} onClick={onLeave}><MapIcon /></ToyButton>
        {active && active.spots.length > 0 && (
          <div role="status" aria-label={`${active.title[lang]}: ${found.length} / ${active.spots.length} ${ui.found[lang]}`} className="grid min-w-0 gap-1 rounded-[1.75rem] bg-white px-3 py-1.5 sm:px-4"
            style={{ gridTemplateColumns: `repeat(${active.spots.length > 5 ? Math.ceil(active.spots.length / 2) : active.spots.length}, minmax(0, 2.75rem))` }}>
            {active.spots.map((_, i) => <Art key={`${i}-${i < found.length}`} svg={artSvg(active.item)} className={`aspect-square w-full ${i < found.length ? 'pop-in' : 'opacity-20 brightness-0'}`} />)}
          </div>
        )}
        <ToyButton round label={(profile.sound ? ui.soundOff : ui.soundOn)[lang]} onClick={() => dispatch({ type: 'settings', changes: { sound: !profile.sound } })}>
          {profile.sound ? <SoundIcon /> : <MuteIcon />}
        </ToyButton>
      </div>

      {free && (
        <div className="safe pointer-events-none absolute inset-x-0 bottom-0 flex min-h-44 items-end justify-between *:pointer-events-auto">
          <Joystick stick={stick} />
          {near && questOf(near) && <ToyButton tone="sunny" label={ui.talk[lang]} className="pop-in ml-auto min-h-20! text-3xl! max-sm:flex-col max-sm:gap-1! max-sm:px-5! max-sm:py-2!" onClick={() => startTalk(near)}
            // Browsers send no click for a second finger, and the first one is often still on the joystick.
            onPointerUp={(e) => { if (!e.isPrimary) startTalk(near); }}><TalkIcon />{ui.talk[lang]}</ToyButton>}
        </div>
      )}

      {talk && line && (
        <div className="safe absolute inset-x-0 bottom-0">
          <div role="dialog" aria-label={talk.npc.name[lang]} className="pop-in mx-auto flex max-w-3xl items-center gap-4 rounded-[2rem] bg-white p-4 portrait:flex-col portrait:text-center">
            <Art svg={faceSvg(talk.npc.look)} className="size-24 rounded-full bg-[#CDEBFF] p-2 portrait:-mt-14" />
            <p aria-live="polite" className="flex-1 font-display text-2xl leading-tight font-bold sm:text-3xl">{line[lang]}{lang === 'id' && line.english && <span lang="en" className="mt-1 block text-[#5B3FA0]">{line.english}</span>}</p>
            <div className="flex gap-3">
              {talk.replay && <ToyButton label={ui.bye[lang]} className="px-5!" onClick={() => setTalk(null)}>{ui.bye[lang]}</ToyButton>}
              <ToyButton ref={next} tone="sunny" label={(talk.replay ? ui.again : ui.next)[lang]} className="px-5!" onClick={advance}>
                {talk.replay ? <><AgainIcon />{ui.again[lang]}</> : <>{ui.next[lang]}<NextIcon /></>}
              </ToyButton>
            </div>
          </div>
        </div>
      )}

      {playing && (
        <MiniGameHost game={playing.miniGame} host={world.npcs.find((n) => n.id === playing.npcId)!.look} profile={profile} first={progress(playing)?.status === 'returning' ? playing.spots.length : undefined} onDone={finish} onExit={() => setPlaying(null)} />
      )}
      {prize && <Celebration prize={prize.prize} lang={lang} onClose={() => setPrize(null)} onAgain={() => { setPlaying(prize.quest); setPrize(null); }} />}
    </main>
  );
}
