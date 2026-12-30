'use client';
import { avatars, ui } from '@pelangi/content';
import type { ChildSave, Lang } from '@pelangi/game-core';
import { Art, ToyButton } from '@/components/ui';
import { faceSvg } from '@/game/art';
import { childName } from './parent/Account';
import { Heading } from './Setup';

const tones = ['sunny', 'sky', 'nature', 'magic'] as const;

export function WhoPlays({ list, lang, onPick, onBack }: { list: ChildSave[]; lang: Lang; onPick: (id: string) => void; onBack: () => void }) {
  return (
    <main className="screen safe flex flex-col gap-4">
      <Heading text={ui.whoPlays} lang={lang} onBack={onBack} />
      <div className="m-auto flex max-h-full max-w-4xl touch-pan-y flex-wrap justify-center gap-5 overflow-y-auto p-2">
        {list.map((c, i) => (
          <ToyButton key={c.id} tone={tones[i % 4]} label={childName(c, lang)} className="w-40 flex-col rounded-[2rem]! px-3! py-4!" onClick={() => onPick(c.id)}>
            <Art svg={faceSvg((avatars.find((a) => a.id === c.profile.avatarId) ?? avatars[0]!).look, c.profile.wearing)} className="size-24" />
            <span className="max-w-full truncate py-1">{childName(c, lang)}</span>
          </ToyButton>
        ))}
      </div>
    </main>
  );
}
