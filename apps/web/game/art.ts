import { animalById, puzzlePictures, type Look } from '@pelangi/content';

/** 2D art as SVG strings, shared by the React UI, the Phaser textures and the 3D items. */
const svg = (box: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
const INK = '#3B2A63';
const mirror = (one: string) => `${one}<g transform="translate(100 0) scale(-1 1)">${one}</g>`;

const wear: Record<string, string> = {
  bow: '<path d="M72 26 L52 14 Q48 26 54 38Z M72 26 L92 14 Q96 26 90 38Z" fill="#F2647C"/><circle cx="72" cy="26" r="6" fill="#C9405C"/>',
  'flower-pin': '<g fill="#FF9DB0"><circle cx="76" cy="19" r="7"/><circle cx="86" cy="27" r="7"/><circle cx="82" cy="38" r="7"/><circle cx="70" cy="38" r="7"/><circle cx="66" cy="27" r="7"/></g><circle cx="76" cy="29" r="6" fill="#FFD057"/>',
  'party-hat': '<path d="M50 -4 L68 32 Q50 40 32 32Z" fill="#75A8F7"/><path d="M42 12 L62 20 M37 23 L66 31" stroke="#FFD057" stroke-width="5"/><circle cx="50" cy="-1" r="6" fill="#F2647C"/>',
  glasses: `<g fill="#BFE6FF" fill-opacity=".45" stroke="#F2647C" stroke-width="4"><circle cx="34" cy="55" r="12"/><circle cx="66" cy="55" r="12"/></g><path d="M46 54 Q50 50 54 54" stroke="#F2647C" stroke-width="4" fill="none"/>`,
  cap: '<path d="M20 34 Q22 6 50 6 Q78 6 80 34Z" fill="#5CC9B0"/><path d="M14 34 Q50 24 92 38 Q70 42 50 38 Q30 36 14 34Z" fill="#35937E"/>',
  'crown-hat': '<path d="M26 32 L22 6 L38 18 L50 0 L62 18 L78 6 L74 32Z" fill="#FFC93C"/><circle cx="36" cy="26" r="4" fill="#F2647C"/><circle cx="50" cy="25" r="4" fill="#5CC9B0"/><circle cx="64" cy="26" r="4" fill="#75A8F7"/>',
};
const wearBox: Record<string, string> = { bow: '47 4 50 44', 'flower-pin': '56 8 40 40', 'party-hat': '22 -14 56 56', glasses: '16 36 68 38', cap: '10 -2 86 50', 'crown-hat': '16 -8 68 48' };
export const accessorySvg = (id: string) => svg(wearBox[id]!, wear[id]!);

export function faceSvg(k: Look, wearing?: string | null): string {
  const ear = k.earColor ?? k.fur;
  const ears = {
    pointy: `<path d="M14 48 L18 8 Q20 4 25 7 L50 26Z" fill="${ear}"/><path d="M20 36 L23 17 L37 28Z" fill="${k.inner}"/>`,
    round: `<circle cx="22" cy="24" r="15" fill="${ear}"/><circle cx="22" cy="24" r="8" fill="${k.inner}"/>`,
    big: `<circle cx="16" cy="36" r="19" fill="${ear}"/><circle cx="16" cy="36" r="12" fill="${k.inner}"/>`,
    long: `<ellipse cx="33" cy="27" rx="11" ry="25" fill="${ear}"/><ellipse cx="33" cy="26" rx="5" ry="16" fill="${k.inner}"/>`,
    floppy: `<ellipse cx="12" cy="48" rx="10" ry="19" fill="${ear}" transform="rotate(18 12 48)"/>`,
    none: '',
  }[k.ears];
  const mane = k.mane ? Array.from({ length: 12 }, (_, i) => `<circle cx="${50 + Math.cos(i * 0.5236) * 36}" cy="${56 + Math.sin(i * 0.5236) * 32}" r="13" fill="${k.mane}"/>`).join('') : '';
  const frog = k.extra === 'frog';
  const back = (k.extra === 'octopus' ? `<g fill="${k.fur}">${[12, 31, 50, 69, 88].map((x) => `<circle cx="${x}" cy="88" r="11"/>`).join('')}</g>` : '')
    + (k.extra === 'dolphin' ? `<path d="M40 30 Q48 4 74 4 Q62 16 66 34Z" fill="#5B93D6"/>` : '')
    + (k.frill ? `<ellipse cx="50" cy="42" rx="48" ry="40" fill="${k.frill}"/>${[[8, 26], [24, 9], [50, 3], [76, 9], [92, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#FFF3DC"/>`).join('')}` : '')
    + (k.spikes ? `<path d="M22 36 L20 12 L36 24 L38 4 L50 18 L62 4 L64 24 L80 12 L78 36Z" fill="${k.spikes}" stroke="${k.spikes}" stroke-width="4" stroke-linejoin="round"/>` : '')
    + (frog ? mirror(`<circle cx="28" cy="26" r="17" fill="${k.fur}"/>`) : '') + (k.shell ? `<path d="M4 88 Q8 30 50 30 Q92 30 96 88Z" fill="${k.shell}"/>` : '')
    + (k.horns ? mirror(`<path d="M30 30 Q18 20 22 6 Q34 12 42 26Z" fill="${k.horns}"/>`) : '')
    + (k.antenna ? mirror(`<path d="M38 30 Q32 18 26 12" stroke="${k.fur}" stroke-width="5" fill="none"/><circle cx="25" cy="11" r="7" fill="${k.antenna}"/>`) : '')
    + (k.comb ? `<g fill="${k.comb}"><circle cx="38" cy="21" r="9"/><circle cx="50" cy="15" r="11"/><circle cx="62" cy="21" r="9"/></g>` : '');
  const patch = k.eyePatch ? `<ellipse cx="33" cy="55" rx="11" ry="13" fill="${k.eyePatch}" transform="rotate(20 33 55)"/>` : '';
  const dark = k.eyePatch === '#4A4160' || k.eyePatch === '#6B5648'; // dark patches need light eyes
  const eye = frog ? `<circle cx="28" cy="26" r="11" fill="#fff"/><circle cx="29" cy="27" r="6" fill="${INK}"/>`
    : dark
    ? `<circle cx="34" cy="55" r="5.5" fill="#fff"/><circle cx="34" cy="56" r="3.5" fill="${INK}"/>`
    : `<circle cx="34" cy="55" r="5.5" fill="${INK}"/><circle cx="32.5" cy="53" r="2" fill="#fff"/>`;
  const smile = `<path d="M43 73 Q46.500 78 50 73 Q53.500 78 57 73" fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"/>`;
  const mouth = frog ? `<ellipse cx="50" cy="78" rx="26" ry="12" fill="${k.belly}"/><path d="M24 62 Q50 84 76 62" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/>`
    : k.beak ? `<path d="M36 66 Q50 58 64 66 Q58 80 50 82 Q42 80 36 66Z" fill="${k.beak}"/><path d="M38 68 Q50 74 62 68" stroke="${INK}" stroke-opacity=".45" stroke-width="2" fill="none"/>`
    : k.trunk ? `<path d="M41 62 Q50 56 59 62 Q61 80 57 90 Q64 94 66 88" stroke="${k.fur}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M44 72 H58 M45 81 H58" stroke="#7E8FB0" stroke-width="2.500" stroke-linecap="round"/>`
    : k.snout ? `<ellipse cx="50" cy="73" rx="22" ry="14" fill="${k.snout}"/><circle cx="43" cy="70" r="2.800" fill="${INK}"/><circle cx="57" cy="70" r="2.800" fill="${INK}"/><path d="M43 78 Q50 83 57 78" fill="none" stroke="${INK}" stroke-width="2.400" stroke-linecap="round"/>`
    : `<ellipse cx="50" cy="72" rx="16" ry="12" fill="${k.belly}"/><ellipse cx="50" cy="66" rx="5" ry="3.6" fill="${INK}"/>${smile}`;
  const job = k.job === 'driver' ? '<path d="M18 36 Q20 6 50 6 Q80 6 82 36 Q50 26 18 36Z" fill="#5B8DEF"/><path d="M18 36 Q50 26 82 36 Q84 44 76 44 Q50 34 24 44 Q16 44 18 36Z" fill="#3B2A63"/><circle cx="50" cy="19" r="6" fill="#FFD057"/>'
    : k.job === 'vet' ? '<path d="M18 38 Q20 10 50 10 Q80 10 82 38 Q50 28 18 38Z" fill="#fff" stroke="#B9C6E4" stroke-width="3"/><path d="M50 14 V28 M43 21 H57" stroke="#F0505F" stroke-width="6" stroke-linecap="round"/>' : '';
  return svg(wearing === 'party-hat' || wearing === 'crown-hat' ? '-5 -10 110 110' : '0 0 100 100', `${back}${mane}${mirror(ears)}<ellipse cx="50" cy="59" rx="39" ry="35" fill="${k.fur}"/>${mirror(patch + eye)}
    ${mirror('<ellipse cx="23" cy="67" rx="6" ry="4" fill="#FF9DB0" opacity=".75"/>')}${mouth}${k.frill ? '<path d="M44 65 L50 50 L56 65Z" fill="#FFF3DC"/>' : ''}${job}${wearing ? wear[wearing] ?? '' : ''}
    ${k.helmet ? '<circle cx="50" cy="52" r="47" fill="#BFE6FF" fill-opacity=".28" stroke="#fff" stroke-width="5"/><path d="M20 34 Q28 18 42 15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>' : ''}`);
}

const petals = (color: string, n: number, r: number, size: number) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return `<circle cx="${50 + Math.cos(a) * r}" cy="${36 + Math.sin(a) * r}" r="${size}" fill="${color}"/>`;
}).join('');
const stem = '<path d="M50 40 V96" stroke="#4DAF5B" stroke-width="7" stroke-linecap="round"/><path d="M50 78 Q30 78 26 62 Q46 60 50 78Z M50 86 Q70 84 74 68 Q54 68 50 86Z" fill="#6CCB6E"/>';
const shine = (d: string) => `<path d="${d}" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round" fill="none"/>`;

const thingArt: Record<string, string> = {
  carrot: `<path d="M50 34 Q36 20 38 4 Q50 12 50 30 Q52 8 66 6 Q66 22 52 34Z" fill="#4DAF5B"/><path d="M50 34 Q28 28 24 14 Q42 14 50 32Z" fill="#6CCB6E"/><path d="M30 40 Q50 24 70 40 Q74 58 54 94 Q50 100 46 94 Q26 58 30 40Z" fill="#FF8A3D"/><path d="M34 50 H48 M54 60 H64 M40 70 H50" stroke="#E56A1F" stroke-width="4" stroke-linecap="round"/>${shine('M38 42 Q42 37 48 36')}`,
  apple: `<path d="M50 30 Q22 18 14 46 Q12 80 38 93 Q50 96 62 93 Q88 80 86 46 Q78 18 50 30Z" fill="#F0505F"/><path d="M50 32 Q48 18 56 8" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M56 20 Q68 4 84 12 Q76 26 56 20Z" fill="#5DBB63"/>${shine('M26 48 Q28 38 36 36')}`,
  banana: '<path d="M22 14 Q30 10 32 18 Q36 58 82 66 Q92 70 86 80 Q60 96 34 74 Q14 54 22 14Z" fill="#FFD93D"/><path d="M32 30 Q42 64 82 72" stroke="#F0B429" stroke-width="4" fill="none"/><path d="M21 16 L20 6 L30 6 L31 15Z M84 66 L94 70 L87 80Z" fill="#8A5A3C"/>',
  grapes: '<path d="M50 24 Q48 12 58 6" stroke="#8A5A3C" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M54 22 Q70 6 84 18 Q74 32 54 22Z" fill="#5DBB63"/><g fill="#9B6BD6"><circle cx="30" cy="38" r="13"/><circle cx="52" cy="36" r="13"/><circle cx="72" cy="40" r="13"/><circle cx="40" cy="57" r="13"/><circle cx="62" cy="58" r="13"/><circle cx="51" cy="78" r="13"/></g><g fill="#C9A6F0"><circle cx="26" cy="34" r="4"/><circle cx="48" cy="32" r="4"/><circle cx="36" cy="53" r="4"/><circle cx="58" cy="54" r="4"/><circle cx="47" cy="74" r="4"/></g>',
  mushroom: '<path d="M36 52 H64 Q62 78 70 90 Q50 98 30 90 Q38 78 36 52Z" fill="#FFF1DA"/><path d="M8 56 Q10 14 50 12 Q90 14 92 56 Q50 66 8 56Z" fill="#F0505F"/><g fill="#fff"><circle cx="34" cy="34" r="8"/><circle cx="62" cy="28" r="7"/><circle cx="74" cy="46" r="6"/><circle cx="50" cy="48" r="6"/><circle cx="20" cy="48" r="5"/></g>',
  honey: '<path d="M22 34 H78 Q88 62 74 92 H26 Q12 62 22 34Z" fill="#FFB52E"/><rect x="20" y="20" width="60" height="16" rx="7" fill="#C98B4E"/><path d="M34 36 Q34 52 42 52 Q50 52 50 36Z" fill="#FFD977"/><rect x="30" y="58" width="40" height="22" rx="8" fill="#FFF6E0"/><circle cx="50" cy="69" r="6" fill="#FFB52E"/>',
  acorn: '<path d="M24 44 Q26 84 50 94 Q74 84 76 44Z" fill="#D9904A"/><path d="M16 46 Q16 22 50 22 Q84 22 84 46 Q50 54 16 46Z" fill="#8A5A3C"/><path d="M50 22 V8" stroke="#8A5A3C" stroke-width="7" stroke-linecap="round"/>' + shine('M34 56 Q36 68 42 76'),
  egg: `<path d="M50 6 Q80 26 82 62 Q80 94 50 94 Q20 94 18 62 Q20 26 50 6Z" fill="#FFF6E6" stroke="#E3C99A" stroke-width="4"/><path d="M19 56 L32 46 L44 58 L57 46 L70 58 L81 50 Q83 62 81 70 L70 66 L57 74 L44 64 L32 74 L19 68Z" fill="#75A8F7"/>`,
  cake: '<rect x="12" y="46" width="76" height="44" rx="10" fill="#FFF1DA"/><path d="M12 58 V54 Q12 42 24 42 H76 Q88 42 88 54 V60 Q80 70 72 60 Q64 70 56 60 Q48 70 40 60 Q32 70 24 60 Q18 68 12 58Z" fill="#FF9DB0"/><rect x="46" y="20" width="8" height="24" rx="3" fill="#75A8F7"/><path d="M50 4 Q60 14 50 20 Q40 14 50 4Z" fill="#FFB84D"/>',
  flower: `${stem}${petals('#F2647C', 6, 17, 13)}<circle cx="50" cy="36" r="12" fill="#FFD057"/>`,
  sunflower: `${stem}${petals('#FFC93C', 10, 21, 10)}<circle cx="50" cy="36" r="17" fill="#8A5A3C"/><circle cx="50" cy="36" r="9" fill="#6B4630"/>`,
  tulip: `${stem}<path d="M26 14 Q36 18 40 26 Q44 12 50 8 Q56 12 60 26 Q64 18 74 14 Q80 56 50 58 Q20 56 26 14Z" fill="#B58AE8"/>${shine('M34 30 Q34 42 42 48')}`,
  leaf: '<path d="M14 86 Q4 30 40 14 Q66 6 90 10 Q92 60 66 78 Q44 92 14 86Z" fill="#6CCB6E"/><path d="M8 94 Q40 60 78 24 M40 62 L38 38 M56 46 L80 46" stroke="#3FA763" stroke-width="5" stroke-linecap="round" fill="none"/>',
  tree: '<rect x="42" y="56" width="16" height="40" rx="5" fill="#A8683E"/><circle cx="50" cy="34" r="28" fill="#5DBB63"/><circle cx="28" cy="48" r="20" fill="#6CCB6E"/><circle cx="72" cy="48" r="20" fill="#4DAF5B"/><g fill="#F0505F"><circle cx="38" cy="32" r="5"/><circle cx="62" cy="28" r="5"/><circle cx="70" cy="50" r="5"/></g>',
  ball: '<circle cx="50" cy="50" r="42" fill="#fff" stroke="#B9C6E4" stroke-width="4"/><path d="M50 8 A42 42 0 0 1 86 29 L50 50Z" fill="#F2647C"/><path d="M86 71 A42 42 0 0 1 50 92 L50 50Z" fill="#75A8F7"/><path d="M14 71 A42 42 0 0 1 14 29 L50 50Z" fill="#FFD057"/><circle cx="50" cy="50" r="8" fill="#fff"/>',
  kite: '<path d="M50 4 L84 38 L50 78Z" fill="#F2647C"/><path d="M50 4 L16 38 L50 78Z" fill="#FFD057"/><path d="M16 38 H84 L50 78Z" fill="#75A8F7" fill-opacity=".75"/><path d="M50 78 Q38 86 50 92 Q60 96 56 99" stroke="#3B2A63" stroke-width="3" fill="none"/>',
  balloon: `<path d="M50 6 Q82 8 82 40 Q80 66 54 74 H46 Q20 66 18 40 Q18 8 50 6Z" fill="#F2647C"/><path d="M42 82 L50 72 L58 82Z" fill="#C9405C"/><path d="M50 82 Q42 90 50 98" stroke="#3B2A63" stroke-width="3" fill="none"/>${shine('M32 38 Q32 24 42 20')}`,
  umbrella: '<path d="M50 14 V80 Q50 94 38 92 Q30 90 32 82" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M6 52 Q10 12 50 10 Q90 12 94 52 Q84 44 74 52 Q62 44 50 52 Q38 44 26 52 Q16 44 6 52Z" fill="#B58AE8"/><path d="M26 52 Q30 18 50 10 Q70 18 74 52 Q62 44 50 52 Q38 44 26 52Z" fill="#FFD057"/>',
  hat: '<ellipse cx="50" cy="74" rx="46" ry="14" fill="#E8A24A"/><path d="M22 72 Q20 24 50 22 Q80 24 78 72 Q50 82 22 72Z" fill="#FFC677"/><path d="M22 60 Q50 72 78 60 V72 Q50 82 22 72Z" fill="#F2647C"/>',
  cup: `<path d="M18 26 H74 L68 86 Q46 96 24 86Z" fill="#75A8F7"/><path d="M73 38 Q94 36 90 56 Q86 70 70 68" stroke="#4A78C4" stroke-width="8" fill="none"/><ellipse cx="46" cy="26" rx="28" ry="8" fill="#E8F3FF"/>${shine('M30 44 L33 72')}`,
  book: '<path d="M50 24 Q30 10 8 18 V80 Q30 72 50 86 Q70 72 92 80 V18 Q70 10 50 24Z" fill="#fff"/><path d="M50 24 Q30 10 8 18 V80 Q30 72 50 86Z" fill="#F4ECFF"/><path d="M50 24 V86" stroke="#B58AE8" stroke-width="5"/><path d="M8 80 Q30 72 50 86 Q70 72 92 80 V88 Q70 80 50 94 Q30 80 8 88Z" fill="#B58AE8"/><path d="M18 34 Q30 32 40 38 M18 48 Q30 46 40 52 M60 38 Q70 32 82 34 M60 52 Q70 46 82 48" stroke="#75A8F7" stroke-width="5" stroke-linecap="round" fill="none"/>',
  pencil: '<g transform="rotate(35 50 50)"><rect x="38" y="16" width="24" height="54" fill="#FFC93C"/><path d="M46 16 V70 M54 16 V70" stroke="#E8A22B" stroke-width="3"/><path d="M38 70 L50 96 L62 70Z" fill="#FFE8C7"/><path d="M46 87 L50 96 L54 87Z" fill="#3B2A63"/><rect x="38" y="2" width="24" height="12" rx="5" fill="#FF9DB0"/><rect x="38" y="10" width="24" height="8" fill="#B9C6E4"/></g>',
  block: '<path d="M50 6 L90 24 L50 42 L10 24Z" fill="#FFD977"/><path d="M10 24 L50 42 V94 L10 74Z" fill="#FFB84D"/><path d="M90 24 L50 42 V94 L90 74Z" fill="#E8932B"/><text x="0" y="0" transform="matrix(.9 .4 0 1 20 66)" font-family="sans-serif" font-weight="900" font-size="34" fill="#fff">A</text>',
  clock: '<path d="M22 18 L10 30 M78 18 L90 30" stroke="#F2647C" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="54" r="38" fill="#75A8F7"/><circle cx="50" cy="54" r="29" fill="#fff"/><path d="M50 54 V34 M50 54 L64 60" stroke="#3B2A63" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="54" r="5" fill="#F2647C"/>',
  key: '<circle cx="32" cy="32" r="20" fill="none" stroke="#FFC93C" stroke-width="12"/><path d="M46 46 L86 86 M70 70 L82 58 M80 80 L90 70" stroke="#FFC93C" stroke-width="11" stroke-linecap="round"/>',
  crown: '<path d="M12 80 L6 28 L30 48 L50 14 L70 48 L94 28 L88 80Z" fill="#FFC93C"/><rect x="12" y="74" width="76" height="14" rx="6" fill="#E8A22B"/><circle cx="50" cy="60" r="8" fill="#F2647C"/><circle cx="28" cy="64" r="6" fill="#5CC9B0"/><circle cx="72" cy="64" r="6" fill="#75A8F7"/>',
  house: '<rect x="18" y="46" width="64" height="46" rx="4" fill="#FFF3DC"/><path d="M6 50 L50 10 L94 50Z" fill="#F2647C"/><path d="M42 92 V66 Q50 58 58 66 V92Z" fill="#8A5A3C"/><circle cx="30" cy="64" r="6" fill="#75A8F7"/><circle cx="70" cy="64" r="6" fill="#75A8F7"/>',
  car: '<path d="M24 50 Q30 26 44 26 H62 Q74 26 80 50Z" fill="#BFE6FF" stroke="#F2647C" stroke-width="6"/><rect x="6" y="46" width="88" height="28" rx="12" fill="#F2647C"/><circle cx="28" cy="76" r="13" fill="#4A4160"/><circle cx="72" cy="76" r="13" fill="#4A4160"/><circle cx="28" cy="76" r="5" fill="#fff"/><circle cx="72" cy="76" r="5" fill="#fff"/><circle cx="88" cy="58" r="5" fill="#FFE08A"/>',
  rocket: '<path d="M30 60 L14 84 L34 80Z M70 60 L86 84 L66 80Z" fill="#F2647C"/><path d="M50 2 Q76 28 68 78 H32 Q24 28 50 2Z" fill="#fff"/><path d="M50 2 Q62 14 66 28 H34 Q38 14 50 2Z" fill="#F2647C"/><circle cx="50" cy="44" r="10" fill="#75A8F7" stroke="#B9C6E4" stroke-width="4"/><path d="M38 80 H62 L50 99Z" fill="#FFB84D"/>',
  shell: '<path d="M50 90 Q8 74 10 38 Q14 14 32 20 Q40 6 50 12 Q60 6 68 20 Q86 14 90 38 Q92 74 50 90Z" fill="#FFB3C4"/><path d="M50 86 L50 18 M46 86 L28 28 M54 86 L72 28 M42 84 L14 44 M58 84 L86 44" stroke="#E87F9A" stroke-width="4" stroke-linecap="round"/><rect x="38" y="82" width="24" height="12" rx="5" fill="#E87F9A"/>',
  pearl: '<circle cx="50" cy="52" r="38" fill="#EAF0FF"/><circle cx="56" cy="58" r="30" fill="#D5DEF8"/><circle cx="54" cy="56" r="28" fill="#F6F8FF"/><circle cx="36" cy="36" r="9" fill="#fff"/>',
  seastar: '<path d="M50 8 Q58 34 64 36 Q88 32 94 40 Q84 56 72 62 Q80 84 74 92 Q58 88 50 76 Q42 88 26 92 Q20 84 28 62 Q16 56 6 40 Q12 32 36 36 Q42 34 50 8Z" fill="#FF9A4D"/><g fill="#FFD0A3"><circle cx="50" cy="28" r="4"/><circle cx="50" cy="42" r="4"/><circle cx="74" cy="44" r="4"/><circle cx="26" cy="44" r="4"/><circle cx="36" cy="74" r="4"/><circle cx="64" cy="74" r="4"/></g>',
  fish: '<path d="M68 50 L96 26 Q90 50 96 74Z" fill="#E87A2E"/><path d="M6 52 Q26 18 62 28 Q80 40 80 52 Q80 64 62 76 Q26 86 6 52Z" fill="#FF9A4D"/><path d="M44 26 Q54 50 44 79 M60 28 Q70 50 60 77" stroke="#fff" stroke-width="7" fill="none"/><circle cx="26" cy="46" r="6" fill="#3B2A63"/><circle cx="24" cy="44" r="2" fill="#fff"/>',
  bottle: `<path d="M40 20 H60 V34 Q76 42 76 58 V86 Q76 94 68 94 H32 Q24 94 24 86 V58 Q24 42 40 34Z" fill="#8FE3C0" fill-opacity=".85"/><rect x="38" y="6" width="24" height="15" rx="5" fill="#F2647C"/><rect x="24" y="56" width="52" height="22" fill="#fff" fill-opacity=".75"/>${shine('M34 48 V82')}`,
  boat: '<path d="M48 8 V62" stroke="#8A5A3C" stroke-width="6"/><path d="M52 10 Q84 30 84 56 H52Z" fill="#fff"/><path d="M44 20 Q24 36 20 56 H44Z" fill="#FFD057"/><path d="M6 62 H94 Q86 90 70 90 H30 Q14 90 6 62Z" fill="#F2647C"/><path d="M12 72 H88" stroke="#fff" stroke-width="5"/>',
  star: '<path d="M50 8 L62 36 L92 39 L69 59 L76 89 L50 73 L24 89 L31 59 L8 39 L38 36Z" fill="#FFC93C" stroke="#F0A020" stroke-width="6" stroke-linejoin="round"/><path d="M42 40 L50 22" stroke="#FFF0B8" stroke-width="7" stroke-linecap="round"/>',
  moon: '<path d="M62 8 Q22 14 22 52 Q24 90 64 92 Q82 92 92 78 Q54 82 48 48 Q46 22 62 8Z" fill="#FFE08A"/><circle cx="36" cy="58" r="5" fill="#F0C552"/><circle cx="50" cy="78" r="4" fill="#F0C552"/>',
  sun: `<g stroke="#FFB84D" stroke-width="8" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${50 + Math.cos(a) * 36} ${50 + Math.sin(a) * 36} L${50 + Math.cos(a) * 45} ${50 + Math.sin(a) * 45}"/>`; }).join('')}</g><circle cx="50" cy="50" r="28" fill="#FFD93D"/><circle cx="41" cy="46" r="3.500" fill="${INK}"/><circle cx="59" cy="46" r="3.500" fill="${INK}"/><path d="M40 56 Q50 66 60 56" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  planet: '<circle cx="50" cy="50" r="30" fill="#F28AA8"/><path d="M22 42 Q50 52 78 40 M24 62 Q50 70 76 60" stroke="#FFC4D3" stroke-width="6" fill="none"/><path d="M22 58 Q-4 72 10 76 Q36 80 72 54 Q100 34 90 26 Q84 22 74 30" stroke="#FFD057" stroke-width="7" fill="none" stroke-linecap="round"/>',
  crystal: '<path d="M50 4 L74 34 L62 94 H38 L26 34Z" fill="#8FE3F0"/><path d="M50 4 L58 36 L50 94 L42 36Z" fill="#D3F7FC"/><path d="M50 4 L74 34 L58 36Z" fill="#5CC4DA"/>',
  paint: '<path d="M16 34 H84 L78 88 Q50 98 22 88Z" fill="#B9C6E4"/><ellipse cx="50" cy="34" rx="34" ry="11" fill="#F2647C"/><path d="M60 40 Q62 70 70 70 Q78 70 78 36Z" fill="#F2647C"/><path d="M18 34 Q20 4 50 4 Q80 4 82 34" stroke="#8794AD" stroke-width="5" fill="none"/>',
  note: '<path d="M36 74 V18 L84 8 V64" stroke="#7A55C4" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M36 30 L84 20" stroke="#7A55C4" stroke-width="9"/><ellipse cx="25" cy="76" rx="16" ry="12" fill="#B58AE8"/><ellipse cx="73" cy="66" rx="16" ry="12" fill="#B58AE8"/>',
  drum: '<path d="M10 40 V76 Q50 100 90 76 V40Z" fill="#F2647C"/><path d="M10 46 L30 86 L50 54 L70 86 L90 46" stroke="#FFD057" stroke-width="5" fill="none"/><ellipse cx="50" cy="40" rx="40" ry="14" fill="#FFF6E6" stroke="#FFD057" stroke-width="5"/><path d="M34 34 L14 8 M66 34 L88 8" stroke="#8A5A3C" stroke-width="6" stroke-linecap="round"/>',
  guitar: '<path d="M56 44 L86 12" stroke="#8A5A3C" stroke-width="10" stroke-linecap="round"/><path d="M80 6 L94 20" stroke="#6B4630" stroke-width="10" stroke-linecap="round"/><path d="M52 34 Q66 34 66 50 Q70 60 58 70 Q56 94 32 94 Q8 92 8 68 Q10 46 34 44 Q42 32 52 34Z" fill="#FFB84D"/><circle cx="44" cy="58" r="9" fill="#6B4630"/><path d="M22 80 L82 18" stroke="#fff" stroke-width="3"/>',
  trumpet: '<path d="M14 48 H66 Q80 44 92 22 V80 Q80 58 66 54 H14Z" fill="#FFC93C"/><path d="M28 54 V72 Q30 80 40 80 H52 Q60 80 60 70 V54" stroke="#E8A22B" stroke-width="7" fill="none"/><path d="M32 48 V32 M44 48 V32 M56 48 V32" stroke="#E8A22B" stroke-width="7" stroke-linecap="round"/><rect x="6" y="44" width="12" height="14" rx="4" fill="#E8A22B"/>',
  butterfly: `${mirror('<path d="M48 46 Q34 8 12 16 Q-2 30 14 50 Q28 58 48 50Z" fill="#B58AE8"/><path d="M48 54 Q22 54 18 72 Q22 92 38 88 Q48 78 48 54Z" fill="#F28AA8"/><circle cx="22" cy="32" r="7" fill="#FFD057"/><circle cx="32" cy="74" r="5" fill="#fff"/>')}<rect x="45" y="28" width="10" height="52" rx="5" fill="${INK}"/><path d="M48 30 Q42 16 36 14 M52 30 Q58 16 64 14" stroke="${INK}" stroke-width="3" fill="none"/>`,
  bone: `<path d="M30 58 L58 30 Q52 14 66 10 Q78 8 80 20 Q92 22 90 34 Q86 48 70 42 L42 70 Q48 86 34 90 Q22 92 20 80 Q8 78 10 66 Q14 52 30 58Z" fill="#FFF6E3" stroke="#DDBF8E" stroke-width="5" stroke-linejoin="round"/>${shine('M44 56 L58 42')}`,
  fern: `<path d="M50 96 Q46 50 54 8" stroke="#2F8F5B" stroke-width="6" stroke-linecap="round" fill="none"/>${[[80, 34], [64, 40], [48, 36], [33, 28], [20, 18]].map(([y, w], i) => `<path d="M50 ${y} Q${50 - w! / 2} ${y! - 20} ${50 - w!} ${y! - 8} Q${50 - w! / 2} ${y! + 6} 50 ${y}Z M50 ${y} Q${50 + w! / 2} ${y! - 20} ${50 + w!} ${y! - 8} Q${50 + w! / 2} ${y! + 6} 50 ${y}Z" fill="${i % 2 ? '#6CCB6E' : '#4DAF5B'}"/>`).join('')}`,
  footprint: '<g fill="#B9774A"><ellipse cx="50" cy="34" rx="11" ry="27"/><ellipse cx="50" cy="38" rx="10" ry="25" transform="rotate(-42 50 72)"/><ellipse cx="50" cy="38" rx="10" ry="25" transform="rotate(42 50 72)"/><path d="M50 48 Q70 56 66 78 Q60 95 50 95 Q40 95 34 78 Q30 56 50 48Z"/></g><g fill="#6B4630"><path d="M44 14 L50 1 L56 14Z"/><path d="M44 20 L50 7 L56 20Z" transform="rotate(-42 50 72)"/><path d="M44 20 L50 7 L56 20Z" transform="rotate(42 50 72)"/></g><ellipse cx="50" cy="76" rx="8" ry="10" fill="#D9A074"/>',
  volcano: '<g fill="#fff" stroke="#D5DEEF" stroke-width="2"><circle cx="40" cy="16" r="9"/><circle cx="56" cy="11" r="10"/><circle cx="66" cy="21" r="7"/></g><path d="M34 34 H66 L94 92 H6Z" fill="#A9714B"/><path d="M34 34 H66 L72 47 Q68 60 62 50 Q58 44 54 60 Q48 76 43 56 Q38 44 34 54 Q28 58 28 47Z" fill="#FF8A3D"/><ellipse cx="50" cy="34" rx="16" ry="5" fill="#FFD057"/><circle cx="40" cy="74" r="3.5" fill="#3B2A63"/><circle cx="60" cy="74" r="3.5" fill="#3B2A63"/><path d="M42 81 Q50 88 58 81" stroke="#3B2A63" stroke-width="3" stroke-linecap="round" fill="none"/>',
  ticket: '<g transform="rotate(-14 50 50)"><path d="M6 28 H94 V42 A9 9 0 0 0 94 60 V74 H6 V60 A9 9 0 0 0 6 42Z" fill="#FFD057"/><path d="M68 32 V70" stroke="#E8A22B" stroke-width="4" stroke-dasharray="6 6"/><rect x="20" y="38" width="36" height="20" rx="5" fill="#F2647C"/><rect x="25" y="42" width="11" height="8" rx="2" fill="#fff"/><rect x="40" y="42" width="11" height="8" rx="2" fill="#fff"/><circle cx="28" cy="60" r="5" fill="#4A4160"/><circle cx="48" cy="60" r="5" fill="#4A4160"/></g>',
  bandage: '<g transform="rotate(-38 50 50)"><rect x="4" y="32" width="92" height="36" rx="18" fill="#FFB98A"/><rect x="32" y="32" width="36" height="36" fill="#FFE3CC"/><path d="M50 40 V60 M40 50 H60" stroke="#F0505F" stroke-width="7" stroke-linecap="round"/><g fill="#E8935C"><circle cx="16" cy="44" r="2.5"/><circle cx="16" cy="56" r="2.5"/><circle cx="25" cy="50" r="2.5"/><circle cx="84" cy="44" r="2.5"/><circle cx="84" cy="56" r="2.5"/><circle cx="75" cy="50" r="2.5"/></g></g>',
  'traffic-light': '<rect x="44" y="76" width="12" height="22" fill="#8794AD"/><rect x="28" y="4" width="44" height="78" rx="14" fill="#4A4160"/><circle cx="50" cy="19" r="10" fill="#F0505F"/><circle cx="50" cy="43" r="10" fill="#FFD057"/><circle cx="50" cy="67" r="10" fill="#5CC9B0"/>',
  bus: '<rect x="6" y="18" width="88" height="60" rx="12" fill="#F2647C"/><path d="M6 56 H94" stroke="#FFD057" stroke-width="7"/><g fill="#BFE6FF"><rect x="13" y="27" width="16" height="20" rx="4"/><rect x="34" y="27" width="16" height="20" rx="4"/><rect x="55" y="27" width="16" height="20" rx="4"/></g><rect x="76" y="27" width="13" height="44" rx="4" fill="#E8F3FF"/><g fill="#4A4160"><circle cx="28" cy="78" r="12"/><circle cx="68" cy="78" r="12"/></g><circle cx="28" cy="78" r="5" fill="#fff"/><circle cx="68" cy="78" r="5" fill="#fff"/>',
  firetruck: '<path d="M8 34 L62 20" stroke="#8794AD" stroke-width="5"/><path d="M12 42 L64 28 M20 32 L22 40 M34 28 L36 36 M48 24 L50 32" stroke="#8794AD" stroke-width="5"/><path d="M4 46 H62 V34 Q62 28 68 28 H82 Q88 28 90 36 L96 54 V76 H4Z" fill="#F0505F"/><path d="M70 36 H82 L88 54 H70Z" fill="#BFE6FF"/><rect x="70" y="18" width="12" height="10" rx="4" fill="#75A8F7"/><path d="M4 62 H96" stroke="#fff" stroke-width="6"/><g fill="#4A4160"><circle cx="26" cy="78" r="12"/><circle cx="74" cy="78" r="12"/></g><circle cx="26" cy="78" r="5" fill="#fff"/><circle cx="74" cy="78" r="5" fill="#fff"/>',

  // Only used inside games and the interface.
  seed: '<path d="M50 10 Q84 40 74 70 Q64 92 50 92 Q36 92 26 70 Q16 40 50 10Z" fill="#B57B4E"/>' + shine('M40 40 Q34 54 38 66'),
  can: '<path d="M34 40 H78 V86 Q56 94 34 86Z" fill="#75A8F7"/><path d="M34 62 L10 36 L4 42" stroke="#4A78C4" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M44 40 Q46 14 66 16 Q90 20 78 60" stroke="#4A78C4" stroke-width="7" fill="none"/>',
  pot: '<path d="M16 34 H84 L74 92 Q50 98 26 92Z" fill="#E88A5A"/><rect x="10" y="22" width="80" height="18" rx="7" fill="#F2A070"/><ellipse cx="50" cy="26" rx="32" ry="6" fill="#7A5038"/>',
  sprout: '<path d="M50 96 V50" stroke="#4DAF5B" stroke-width="8" stroke-linecap="round"/><path d="M50 56 Q26 58 20 34 Q46 30 50 56Z M50 50 Q54 24 82 28 Q78 54 50 50Z" fill="#6CCB6E"/>',
  hand: `<path d="M38 50 V16 Q38 8 45 8 Q52 8 52 16 V40 Q60 36 64 42 Q72 38 75 46 Q84 44 84 54 V68 Q82 94 58 94 Q42 94 34 80 L20 60 Q16 52 23 49 Q29 47 38 58Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
  ear: '<path d="M30 62 Q14 14 50 10 Q86 12 80 48 Q78 62 64 70 Q62 92 44 92 Q32 90 32 78" stroke="#3B2A63" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M42 46 Q44 28 58 32 Q68 38 56 54" stroke="#3B2A63" stroke-width="8" fill="none" stroke-linecap="round"/>',
  check: '<path d="M18 54 L40 76 L84 26" stroke="#3B2A63" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  coin: '<circle cx="50" cy="50" r="43" fill="#FFB84D" stroke="#E8932B" stroke-width="6"/><g fill="none" stroke-width="8" stroke-linecap="round"><path d="M24 64 A26 26 0 0 1 76 64" stroke="#F2647C"/><path d="M34 64 A16 16 0 0 1 66 64" stroke="#FFF6D8"/><path d="M44 64 A6 6 0 0 1 56 64" stroke="#5B8DEF"/></g>',
};

const shapeArt: Record<string, string> = {
  circle: '<circle cx="50" cy="50" r="40"/>', square: '<rect x="13" y="13" width="74" height="74" rx="6"/>', triangle: '<path d="M50 12 L92 86 H8Z"/>',
  star: '<path d="M50 6 L63 36 L95 39 L70 60 L78 92 L50 75 L22 92 L30 60 L5 39 L37 36Z"/>', heart: '<path d="M50 90 Q4 58 8 32 Q14 8 36 12 Q46 14 50 26 Q54 14 64 12 Q86 8 92 32 Q96 58 50 90Z"/>',
  rectangle: '<rect x="5" y="27" width="90" height="46" rx="6"/>', oval: '<ellipse cx="50" cy="50" rx="45" ry="27"/>', diamond: '<path d="M50 5 L84 50 L50 95 L16 50Z"/>',
};

const habitatArt: Record<string, string> = {
  farm: '<rect width="200" height="200" fill="#BFE6FF"/><path d="M0 130 Q100 100 200 130 V200 H0Z" fill="#8ED66B"/><rect x="104" y="74" width="70" height="62" fill="#F2647C"/><path d="M96 78 L139 40 L182 78Z" fill="#C9405C"/><rect x="126" y="100" width="26" height="36" fill="#fff"/><path d="M126 100 L152 136 M152 100 L126 136" stroke="#C9405C" stroke-width="4"/><path d="M0 150 H200 M0 168 H200 M20 138 V184 M60 138 V184 M100 138 V184 M140 138 V184 M180 138 V184" stroke="#fff" stroke-width="7"/>',
  forest: '<rect width="200" height="200" fill="#D3F2D8"/><g fill="#A8683E"><rect x="28" y="90" width="14" height="60"/><rect x="92" y="80" width="16" height="70"/><rect x="158" y="90" width="14" height="60"/></g><circle cx="35" cy="66" r="36" fill="#3FA763"/><circle cx="100" cy="52" r="42" fill="#5DBB63"/><circle cx="165" cy="66" r="36" fill="#3FA763"/><path d="M0 142 Q100 124 200 142 V200 H0Z" fill="#6CC46A"/>',
  sea: '<rect width="200" height="200" fill="#3E9ED8"/><path d="M0 40 Q25 26 50 40 T100 40 T150 40 T200 40 V0 H0Z" fill="#BFE6FF"/><path d="M0 168 Q100 146 200 168 V200 H0Z" fill="#F3DDA0"/><g stroke="#F2647C" stroke-width="9" stroke-linecap="round" fill="none"><path d="M34 172 V136 M34 156 L20 140 M34 150 L48 134"/></g><path d="M164 176 Q152 156 166 142 Q176 128 166 114" stroke="#4DAF7B" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="#fff" opacity=".7"><circle cx="100" cy="84" r="6"/><circle cx="112" cy="66" r="4"/></g>',
  ice: '<rect width="200" height="200" fill="#D6EEFF"/><path d="M10 130 L54 50 L92 130Z M84 130 L134 34 L190 130Z" fill="#fff"/><path d="M54 50 L68 80 L54 74 L42 84Z M134 34 L154 70 L136 62 L120 74Z" fill="#A9D3F0"/><path d="M0 126 H200 V200 H0Z" fill="#EFF8FF"/><path d="M0 170 Q50 158 100 170 T200 170 V200 H0Z" fill="#8FCBF0"/>',
};

const inner = (s: string) => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
function sceneSvg(id: string): string {
  const p = puzzlePictures[id]!;
  const parts = p.parts.map(([art, x, y, size]) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${inner(artSvg(art))}</svg>`).join('');
  return svg('0 0 300 300', `<rect width="300" height="300" fill="${p.sky}"/><path d="M0 190 Q150 150 300 190 V300 H0Z" fill="${p.ground}"/>${parts}`);
}

export const hasArt = (id: string) => id in thingArt;

/** Finds any drawing by key: a thing, `animal:lion`, `shape:circle:#F2647C`, `grid:110010000`, `habitat:sea` or `scene:village`. */
export function artSvg(key: string): string {
  const [kind, id, color] = key.split(':');
  if (kind === 'animal') return faceSvg(animalById.get(id!)!.look);
  if (kind === 'shape') return svg('0 0 100 100', `<g fill="${color}">${shapeArt[id!]}</g>`);
  if (kind === 'grid') return svg('0 0 100 100', [...id!].map((b, i) => `<rect x="${4 + (i % 3) * 31}" y="${4 + Math.floor(i / 3) * 31}" width="30" height="30" rx="5" fill="${b === '1' ? '#6A45A8' : '#E6DDF5'}"/>`).join(''));
  if (kind === 'habitat') return svg('0 0 200 200', habitatArt[id!]!);
  if (kind === 'scene') return sceneSvg(id!);
  return svg('0 0 100 100', thingArt[key]!);
}

export const dataUri = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`;
