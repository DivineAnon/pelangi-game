const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const SKY = 'M8 8H392V392H8Z';

/** Rings of petals around the middle, for a steady hand. */
const mandala = () => {
  const at = (r: number, turn: number) => `${(200 + r * Math.sin(turn)).toFixed(1)} ${(200 - r * Math.cos(turn)).toFixed(1)}`;
  const ring = (n: number, from: number, to: number, wide: number, shift = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((i + shift) / n) * Math.PI * 2;
    const middle = (from + to) / 2;
    return `M${at(from, a)}Q${at(middle, a - wide)} ${at(to, a)}Q${at(middle, a + wide)} ${at(from, a)}Z`;
  });
  return [SKY, ...ring(8, 70, 188, 0.62, 0.5), ...ring(8, 50, 150, 0.6), circle(200, 200, 62), ...ring(6, 16, 60, 0.75), circle(200, 200, 18)];
};

/** Areas from back to front on a 400 by 400 sheet; `extra` is drawn on top and cannot be coloured. */
export const coloringPictures: Record<string, { areas: string[]; extra: string }> = {
  mandala: { areas: mandala(), extra: '' },
  fish: {
    areas: [SKY, 'M8 340Q200 300 392 340V392H8Z', 'M282 200L374 106Q350 200 374 294Z', 'M146 122Q190 36 256 70L240 130Z', 'M160 280Q190 344 244 326L230 272Z',
      'M30 205Q110 84 240 112Q312 140 312 200Q312 262 240 290Q110 322 30 205Z', 'M144 104Q184 200 144 300Q172 306 194 300Q232 200 194 102Q170 98 144 104Z', circle(60, 70, 20), circle(330, 50, 15)],
    extra: '<circle cx="98" cy="180" r="15" fill="#3B2A63"/><circle cx="93" cy="174" r="5" fill="#fff"/><path d="M52 226Q74 238 92 226" stroke="#3B2A63" stroke-width="7" fill="none" stroke-linecap="round"/>',
  },
  rocket: {
    areas: [SKY, circle(72, 92, 46), 'M330 60L342 92L376 94L350 114L360 148L330 128L300 148L310 114L284 94L318 92Z', 'M140 200L76 300L150 282Z', 'M260 200L324 300L250 282Z', 'M160 292H240L200 380Z',
      'M200 30Q284 120 256 292H144Q116 120 200 30Z', 'M200 30Q244 80 256 140H144Q156 80 200 30Z', circle(200, 196, 34)],
    extra: '<path d="M182 186Q188 174 200 172" stroke="#3B2A63" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="56" cy="84" r="8" fill="#3B2A63" opacity=".35"/><circle cx="86" cy="106" r="11" fill="#3B2A63" opacity=".35"/>',
  },
  butterfly: {
    areas: [SKY, 'M192 190Q130 40 50 66Q-4 130 60 200Q120 230 192 205Z', 'M208 190Q270 40 350 66Q404 130 340 200Q280 230 208 205Z', 'M192 215Q90 215 80 290Q96 370 160 350Q196 310 192 215Z',
      'M208 215Q310 215 320 290Q304 370 240 350Q204 310 208 215Z', circle(98, 130, 28), circle(302, 130, 28), circle(136, 292, 20), circle(264, 292, 20), 'M200 124Q224 140 217 240Q213 320 200 334Q187 320 183 240Q176 140 200 124Z'],
    extra: '<path d="M194 128Q180 80 156 72M206 128Q220 80 244 72" stroke="#3B2A63" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="154" cy="71" r="8" fill="#3B2A63"/><circle cx="246" cy="71" r="8" fill="#3B2A63"/>',
  },
  house: {
    areas: [SKY, circle(330, 76, 38), 'M8 310Q200 286 392 310V392H8Z', 'M42 230H66V334H42Z', circle(54, 206, 44), 'M118 180H302V334H118Z', 'M94 186L210 76L326 186Z', 'M184 334V252Q210 226 236 252V334Z', circle(150, 228, 19), circle(270, 228, 19)],
    extra: '<circle cx="224" cy="290" r="6" fill="#3B2A63"/>',
  },
};
