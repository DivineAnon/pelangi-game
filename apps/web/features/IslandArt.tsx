import type { ReactNode } from 'react';

const land = (top: string, side: string) => (
  <>
    <path d="M22 92Q26 128 72 132Q100 146 130 131Q174 128 178 92Z" fill={side} />
    <ellipse cx="100" cy="92" rx="80" ry="24" fill={top} />
  </>
);

const art: Record<string, ReactNode> = {
  'happy-village': <>{land('#8ED66B', '#D9A860')}
    <path d="M44 62h40v32H44z" fill="#FFF3DC" /><path d="M36 64 64 36l28 28Z" fill="#F2647C" /><path d="M57 76h14v18H57z" fill="#8A5A3C" />
    <path d="M104 56h46v36h-46z" fill="#FFF3DC" /><path d="M96 58 127 28l31 30Z" fill="#5B8DEF" /><path d="M119 72h16v20h-16z" fill="#8A5A3C" /></>,
  'animal-forest': <>{land('#6CC46A', '#A97B4F')}
    {[[52, 40, 24], [98, 32, 28], [146, 42, 23]].map(([x, y, r]) => <g key={x}><rect x={x! - 5} y={y! + 10} width="10" height="46" rx="4" fill="#8A5A3C" /><circle cx={x} cy={y} r={r} fill="#3FA763" /><circle cx={x! - r! / 3} cy={y! - r! / 3} r={r! / 3} fill="#6CCB6E" /></g>)}</>,
  'ocean-kingdom': <>{land('#5FC0F0', '#3C8FD0')}
    <path d="M52 62q28-32 62-4l20-14v40l-20-12q-34 26-62-10Z" fill="#FF9A4D" /><circle cx="70" cy="58" r="5" fill="#3B2A63" /><path d="M92 46q8 16 0 32" stroke="#fff" strokeWidth="7" fill="none" />
    <g fill="#fff" opacity=".85"><circle cx="40" cy="46" r="6" /><circle cx="34" cy="30" r="4" /></g></>,
  'space-galaxy': <>{land('#8C7BE0', '#5B4AA8')}
    <circle cx="66" cy="46" r="22" fill="#FFD057" /><ellipse cx="66" cy="48" rx="36" ry="8" fill="none" stroke="#F2647C" strokeWidth="6" transform="rotate(-14 66 48)" />
    <path d="M132 10q20 22 14 58h-28q-6-36 14-58Z" fill="#fff" /><path d="m118 52-13 20 14-4zM146 52l13 20-14-4z" fill="#F2647C" /><circle cx="132" cy="40" r="7" fill="#75A8F7" /><path d="M124 70h16l-8 18Z" fill="#FF9A4D" /></>,
  'creativity-island': <>{land('#FFD98A', '#E3A64E')}
    <path d="M98 22c34 0 52 18 50 36-2 14-18 8-24 14s4 18-14 18c-32 0-58-14-58-36s20-32 46-32Z" fill="#fff" />
    <circle cx="78" cy="48" r="8" fill="#F2647C" /><circle cx="102" cy="38" r="8" fill="#FFD057" /><circle cx="126" cy="48" r="8" fill="#5CC9B0" /><circle cx="84" cy="70" r="8" fill="#75A8F7" /></>,
  'knowledge-castle': <>{land('#A7DE8A', '#B58AE8')}
    <path d="M60 52h80v42H60z" fill="#F4ECFF" /><path d="M46 40h26v54H46zM128 40h26v54h-26zM87 28h26v40H87z" fill="#DCC8F7" />
    <path d="M42 42 59 16l17 26ZM124 42l17-26 17 26ZM83 30l17-26 17 26Z" fill="#B58AE8" /><path d="M88 94V78a12 12 0 0 1 24 0v16Z" fill="#8A5A3C" /></>,
};

export function IslandArt({ id, asleep }: { id: string; asleep: boolean }) {
  return (
    <svg viewBox="0 0 200 145" aria-hidden>
      <g style={asleep ? { filter: 'saturate(.45) brightness(1.12)' } : undefined}>{art[id]}</g>
      {asleep && <g fill="#fff" opacity=".93"><path d="M18 112a18 18 0 0 1 22-24 26 26 0 0 1 48-4 20 20 0 0 1 28 14 16 16 0 0 1-2 30H36a16 16 0 0 1-18-16Z" /><path d="M116 66a14 14 0 0 1 18-16 20 20 0 0 1 36 2 15 15 0 0 1 14 26h-54a13 13 0 0 1-14-12Z" /></g>}
    </svg>
  );
}
