'use client';
import { avatars, ui } from '@pelangi/content';
import type { Lang } from '@pelangi/game-core';
import { ParentIcon, PlayIcon, ToyButton } from '@/components/ui';
import { CritterStage } from '@/game/adventure-3d/CritterStage';
import { speak } from '@/services/audio';

const BANDS = ['#F2647C', '#FF9A4D', '#FFD057', '#5CC9B0', '#75A8F7', '#B58AE8'];

/** The product name rides on the rainbow itself. */
function RainbowTitle() {
  return (
    <svg viewBox="0 0 800 440" className="w-full max-w-[min(56rem,150vh)]" role="img" aria-label="Petualangan Pelangi">
      <defs>
        <path id="arc-a" d="M83 440 A317 317 0 0 1 717 440" />
        <path id="arc-b" d="M157 440 A243 243 0 0 1 643 440" />
      </defs>
      {BANDS.map((c, i) => {
        const r = 380 - i * 32;
        return <path key={c} d={`M${400 - r} 440 A${r} ${r} 0 0 1 ${400 + r} 440`} fill="none" stroke={c} strokeWidth="33" />;
      })}
      <g fontFamily="var(--font-baloo)" fontWeight="800" textAnchor="middle" fill="#fff" stroke="#3B2A63" strokeWidth="13" strokeLinejoin="round" paintOrder="stroke">
        <text fontSize="96"><textPath href="#arc-a" startOffset="50%">Petualangan</textPath></text>
        <text fontSize="88"><textPath href="#arc-b" startOffset="50%">Pelangi</textPath></text>
      </g>
    </svg>
  );
}

export function Welcome({ lang, onLang, onPlay, onParents }: { lang: Lang; onLang: (l: Lang) => void; onPlay: () => void; onParents: () => void }) {
  return (
    <main className="screen overflow-hidden">
      <h1 className="absolute inset-x-0 top-[9%] flex justify-center px-2 portrait:top-[14%]"><RainbowTitle /></h1>
      <CritterStage looks={avatars.map((a) => a.look)} />
      <div className="safe absolute inset-x-0 bottom-0 flex flex-col items-center gap-3">
        <ToyButton
          tone="sunny" label={ui.play[lang]} className="breathe min-h-24! rounded-[2rem]! px-12! text-4xl!"
          onClick={() => { speak(ui.tagline, lang); onPlay(); }}
        ><PlayIcon />{ui.play[lang]}</ToyButton>
      </div>
      <div className="safe absolute top-0 left-0"><ToyButton round label={ui.parents[lang]} onClick={onParents}><ParentIcon /></ToyButton></div>
      <div className="safe absolute right-0 top-0 flex gap-2">
        {(['id', 'en'] as const).map((l) => (
          <ToyButton key={l} round tone={l === lang ? 'sunny' : 'white'} label={l === 'id' ? 'Bahasa Indonesia' : 'English'} aria-pressed={l === lang} onClick={() => onLang(l)}>
            {l.toUpperCase()}
          </ToyButton>
        ))}
      </div>
    </main>
  );
}
