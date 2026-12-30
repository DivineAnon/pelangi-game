'use client';
import { avatars, ui, worlds } from '@pelangi/content';
import { dayKey, secondsLeft, type AgeGroup, type Lang } from '@pelangi/game-core';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { setMusic, setSound } from '@/services/audio';
import { activeChild, useStore } from '@/services/store';
import { startSync } from '@/services/sync';
import { Closet } from './Closet';
import { Collection } from './Collection';
import { GamesScreen } from './GamesScreen';
import { AgePicker, AvatarPicker } from './Setup';
import { MapScreen } from './MapScreen';
import { Gate } from './parent/Gate';
import { ParentArea } from './parent/ParentArea';
import { Rest } from './Rest';
import { usePlayTime } from './usePlayTime';
import { Welcome } from './Welcome';
import { WhoPlays } from './WhoPlays';

const WorldScreen = dynamic(() => import('./WorldScreen'), { loading: () => <div className="screen" /> });

type Screen = { at: 'welcome' | 'who' | 'age' | 'map' | 'games' | 'collection' | 'closet' | 'gate' | 'parents' } | { at: 'avatar'; age: AgeGroup } | { at: 'world'; id: string };

export default function Game() {
  const { ready, canSave, save, busy, load, dispatch, addChild, select } = useStore();
  const [wanted, setScreen] = useState<Screen>({ at: 'welcome' });
  const [firstLang, setFirstLang] = useState<Lang>('id');
  const [extra, setExtra] = useState<Record<string, number>>({}); // minutes a parent added, until the game is closed
  const child = activeChild(save);
  // A profile can disappear while playing: the parent deleted it on another device.
  const screen: Screen = !child && ['map', 'world', 'games', 'collection', 'closet'].includes(wanted.at) ? { at: 'welcome' } : wanted;
  const profile = child?.profile ?? null;
  const lang = profile?.lang ?? firstLang;
  const sound = profile?.sound ?? true;
  const music = profile?.music ?? true;

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setSound(sound); }, [sound]);
  useEffect(() => { setMusic(music); }, [music]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  useEffect(() => { if (ready) return startSync(); }, [ready]);
  const inside = !!child && !['welcome', 'who', 'age', 'avatar', 'gate', 'parents'].includes(screen.at);
  const resting = inside && !busy && secondsLeft(child.profile, undefined, extra[child.id]) === 0;
  usePlayTime(inside && !resting ? child.id : null);

  if (!ready) return <div className="screen" />;

  const map = () => setScreen({ at: 'map' });
  const world = screen.at === 'world' ? worlds.find((w) => w.id === screen.id) : undefined;

  return (
    <>
      {screen.at === 'welcome' && (
        <Welcome
          lang={lang}
          onLang={(l) => { setFirstLang(l); dispatch({ type: 'settings', changes: { lang: l } }); }}
          onPlay={() => setScreen({ at: save.children.length > 1 ? 'who' : profile ? 'map' : 'age' })}
          onParents={() => setScreen({ at: 'gate' })}
        />
      )}
      {screen.at === 'who' && <WhoPlays list={save.children} lang={lang} onBack={() => setScreen({ at: 'welcome' })} onPick={(id) => { select(id); map(); }} />}
      {screen.at === 'gate' && <Gate lang={lang} onPass={() => setScreen({ at: 'parents' })} onBack={() => setScreen({ at: profile ? 'map' : 'welcome' })} />}
      {screen.at === 'parents' && <ParentArea lang={lang} onLeave={() => setScreen({ at: 'welcome' })} onAddChild={() => setScreen({ at: 'age' })} />}
      {screen.at === 'age' && <AgePicker lang={lang} onBack={() => setScreen({ at: 'welcome' })} onPick={(age) => setScreen({ at: 'avatar', age })} />}
      {screen.at === 'avatar' && (
        <AvatarPicker lang={lang} current={avatars[0]!.id} onBack={() => setScreen({ at: 'age' })}
          onPick={(avatarId) => { addChild({ ageGroup: screen.age, avatarId, lang }); map(); }} />
      )}
      {resting && <Rest profile={child.profile} onMore={() => setExtra({ ...extra, [child.id]: Math.ceil((child.profile.playDays[dayKey()] ?? 0) / 60) - (child.profile.dailyMinutes ?? 0) + 15 })} onParents={() => setScreen({ at: 'parents' })} />}
      {profile && !resting && <>
        {screen.at === 'map' && <MapScreen profile={profile} onEnter={(id) => setScreen({ at: 'world', id })} onGo={(at) => setScreen({ at: at === 'parents' ? 'gate' : at })} onHome={() => setScreen({ at: 'welcome' })} />}
        {screen.at === 'games' && <GamesScreen profile={profile} onLeave={map} />}
        {screen.at === 'collection' && <Collection profile={profile} onLeave={map} />}
        {screen.at === 'closet' && <Closet profile={profile} onLeave={map} />}
        {world && <WorldScreen key={world.id} world={world} profile={profile} onLeave={map} />}
      </>}
      {!canSave && (
        <p role="status" className="fixed inset-x-4 bottom-2 z-50 mx-auto max-w-md rounded-2xl bg-white px-4 py-2 text-center font-extrabold">{ui.notSaved[lang]}</p>
      )}
    </>
  );
}
