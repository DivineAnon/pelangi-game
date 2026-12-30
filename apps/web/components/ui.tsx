'use client';
import type { ComponentProps, ReactNode } from 'react';
import { dataUri } from '@/game/art';
import { sfx, unlockAudio } from '@/services/audio';

const tones = { sunny: 'toy-sunny', nature: 'toy-nature', sky: 'toy-sky', magic: 'toy-magic', white: 'toy-white' };

/** `label` is always the accessible name; children are what the child sees. */
export function ToyButton({ tone = 'white', label, round, className = '', onClick, children, ...rest }: {
  tone?: keyof typeof tones; label: string; round?: boolean; children: ReactNode;
} & ComponentProps<'button'>) {
  return (
    <button
      type="button" aria-label={label} title={label}
      className={`toy ${tones[tone]} ${round ? 'toy-round' : 'toy-wide'} ${className}`}
      onClick={(e) => { unlockAudio(); sfx.tap(); onClick?.(e); }}
      {...rest}
    >{children}</button>
  );
}

export function Art({ svg, className = '', alt = '' }: { svg: string; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={dataUri(svg)} alt={alt} draggable={false} className={className} />;
}

const icon = (d: ReactNode) => function Icon() {
  return (
    <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
  );
};
export const MapIcon = icon(<><path d="M9 4 3 6.500v13L9 17l6 3 6-2.500v-13L15 7 9 4Z" /><path d="M9 4v13M15 7v13" /></>);
export const SoundIcon = icon(<><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500H4Z" fill="currentColor" /><path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" /></>);
export const MuteIcon = icon(<><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500H4Z" fill="currentColor" /><path d="m17 9.500 5 5m0-5-5 5" /></>);
export const BackIcon = icon(<path d="M15 5 8 12l7 7" />);
export const NextIcon = icon(<path d="m9 5 7 7-7 7" />);
export const PlayIcon = icon(<path d="M8 5.500v13l11-6.500-11-6.500Z" fill="currentColor" />);
export const AgainIcon = icon(<><path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500" /><path d="M4 3.500v4.500h4.500" /></>);
export const TalkIcon = icon(<path d="M4 5.500h16v10.500h-9L6.500 20v-4H4V5.500Z" fill="currentColor" />);
export const CloseIcon = icon(<path d="m6 6 12 12M18 6 6 18" />);
export const BookIcon = icon(<><path d="M12 6.500C9.500 4.500 6 4.500 3.500 5v13.500c2.500-.5 6-.5 8.500 1.500 2.500-2 6-2 8.500-1.500V5C18 4.500 14.500 4.500 12 6.500Z" /><path d="M12 6.500V20" /></>);
export const GamesIcon = icon(<><path d="M7 8h10a5 5 0 0 1 4.800 6.300l-.6 2.200a2.300 2.300 0 0 1-4 .9L15 15H9l-2.200 2.400a2.300 2.300 0 0 1-4-.9l-.6-2.200A5 5 0 0 1 7 8Z" /><path d="M7.500 10.500v3M6 12h3M16 11v.01M18 13v.01" /></>);
export const ParentIcon = icon(<><circle cx="9" cy="7.500" r="3.500" /><path d="M2.500 20a6.500 6.500 0 0 1 13 0" /><circle cx="18" cy="12" r="2.300" /><path d="M17 20h4.500a4 4 0 0 0-5-3.900" /></>);
export const LockIcon = icon(<><rect x="5" y="11" width="14" height="9.500" rx="2.500" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
