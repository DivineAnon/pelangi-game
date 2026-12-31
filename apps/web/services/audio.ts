import { Capacitor } from '@capacitor/core';
import type { Lang, Spoken } from '@pelangi/game-core';

/** All sound is synthesised in the browser: nothing to download, works offline. */
let ctx: AudioContext | null = null;
let master: GainNode;
let music: GainNode;
let enabled = true;
let timer: ReturnType<typeof setInterval> | undefined;

const MUSIC_VOLUME = 0.16;
let musicVolume = MUSIC_VOLUME;

/** Browsers only allow sound after a touch, so this runs from a tap handler. */
export function unlockAudio() {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return; }
    master = ctx.createGain();
    master.gain.value = enabled ? 0.8 : 0;
    master.connect(ctx.destination);
    music = ctx.createGain();
    music.gain.value = musicVolume;
    music.connect(master);
    startMusic();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hush(); void ctx?.suspend(); } else void ctx?.resume();
    });
  }
  void ctx.resume();
}

export function setSound(on: boolean) {
  enabled = on;
  if (ctx) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
  if (!on) hush();
}

export function setMusic(on: boolean) {
  musicVolume = on ? MUSIC_VOLUME : 0;
  if (ctx) music.gain.setTargetAtTime(musicVolume, ctx.currentTime, 0.2);
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function note(midi: number, at: number, length: number, volume: number, out: AudioNode, type: OscillatorType = 'triangle') {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = hz(midi);
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(volume, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

const play = (notes: number[], gap: number, length = 0.3, volume = 0.3) => {
  if (!ctx) return;
  const now = ctx.currentTime;
  notes.forEach((n, i) => note(n, now + i * gap, length, volume, master));
};

export const sfx = {
  tap: () => play([76], 0, 0.12, 0.2),
  pick: () => play([72, 79, 84], 0.07),
  bounce: () => play([60, 67], 0.06, 0.2, 0.22),
  right: () => play([72, 76, 79, 84], 0.08),
  /** A soft two-note "hm", never a buzzer. */
  soft: () => play([67, 64], 0.14, 0.35, 0.18),
  win: () => play([72, 72, 76, 79, 76, 79, 84], 0.12, 0.5),
};

export type Instrument = 'drum' | 'guitar' | 'trumpet';
/** `drum` sounds like wooden bars, the default in the music game. */
export function playNote(midi: number, instrument: Instrument) {
  if (!ctx) return;
  const [type, length, volume] = ({ drum: ['triangle', 0.6, 0.4], guitar: ['sawtooth', 0.9, 0.13], trumpet: ['square', 0.45, 0.11] } as const)[instrument];
  note(midi, ctx.currentTime, length, volume, master, type);
}

/** Pitch slides that make up an animal's cry: from Hz, to Hz, seconds, pause after. `wobble` shakes the volume. */
type Slide = [from: number, to: number, length: number, pause: number];
const cries: Record<string, { type: OscillatorType; tone: number; wobble?: number; slides: Slide[] }> = {
  cow: { type: 'sawtooth', tone: 620, slides: [[130, 165, 0.5, 0], [165, 105, 0.9, 0]] },
  sheep: { type: 'sawtooth', tone: 1500, wobble: 9, slides: [[330, 290, 1.1, 0]] },
  chicken: { type: 'sawtooth', tone: 2400, slides: [[520, 640, 0.15, 0.05], [640, 700, 0.15, 0.05], [700, 980, 0.3, 0], [980, 560, 0.6, 0]] },
  cat: { type: 'triangle', tone: 3000, slides: [[480, 820, 0.3, 0], [820, 460, 0.55, 0]] },
  dog: { type: 'sawtooth', tone: 1100, slides: [[340, 170, 0.14, 0.16], [340, 170, 0.14, 0]] },
  duck: { type: 'square', tone: 1500, slides: [[420, 290, 0.16, 0.1], [420, 290, 0.16, 0.1], [400, 270, 0.2, 0]] },
  lion: { type: 'sawtooth', tone: 480, wobble: 24, slides: [[95, 150, 0.4, 0], [150, 65, 1.1, 0]] },
  elephant: { type: 'sawtooth', tone: 2200, wobble: 16, slides: [[320, 660, 0.35, 0], [660, 610, 0.6, 0]] },
  monkey: { type: 'triangle', tone: 3000, slides: [[380, 520, 0.16, 0.08], [380, 520, 0.16, 0.08], [600, 900, 0.18, 0.06], [600, 900, 0.18, 0]] },
  frog: { type: 'square', tone: 800, wobble: 34, slides: [[150, 210, 0.3, 0.15], [140, 230, 0.35, 0]] },
};

export function animalCry(id: string) {
  const cry = cries[id];
  if (!ctx || !cry) return;
  let at = ctx.currentTime + 0.02;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cry.tone;
  filter.Q.value = 4;
  const shake = ctx.createGain();
  filter.connect(shake).connect(master);
  const end = at + cry.slides.reduce((sum, s) => sum + s[2] + s[3], 0);
  if (cry.wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = cry.wobble;
    depth.gain.value = 0.4;
    shake.gain.value = 0.6;
    lfo.connect(depth).connect(shake.gain);
    lfo.start(at);
    lfo.stop(end);
  }
  for (const [from, to, length, pause] of cry.slides) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = cry.type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + length);
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(0.32, at + 0.03);
    env.gain.setValueAtTime(0.32, at + length * 0.75);
    env.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(env).connect(filter);
    osc.start(at);
    osc.stop(at + length + 0.02);
    at += length + pause;
  }
}

// Eight bars in C, original tune. Each bar is eight half-beats; 0 is a rest.
const MELODY = [
  [76, 0, 79, 0, 84, 0, 79, 0], [81, 0, 79, 76, 72, 0, 0, 0], [74, 0, 76, 0, 77, 0, 81, 0], [79, 0, 0, 0, 74, 0, 0, 0],
  [76, 0, 79, 0, 84, 0, 86, 0], [84, 0, 81, 79, 76, 0, 0, 0], [77, 0, 76, 0, 74, 0, 71, 0], [72, 0, 0, 0, 0, 0, 0, 0],
];
const CHORDS = [[48, 55, 64], [53, 57, 65], [50, 57, 65], [43, 55, 62], [48, 55, 64], [45, 57, 64], [43, 53, 62], [48, 55, 64]];
const STEP = 0.24;

function startMusic() {
  if (timer || !ctx) return;
  let step = 0;
  let next = ctx.currentTime + 0.3;
  timer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05; // the tab was throttled: skip, do not burst
    while (next < ctx.currentTime + 0.6) {
      const bar = Math.floor(step / 8) % 8;
      const beat = step % 8;
      const tune = MELODY[bar]![beat]!;
      if (tune) note(tune, next, 0.5, 0.5, music, 'sine');
      const chord = CHORDS[bar]!;
      if (beat % 2 === 0) note(chord[beat === 0 ? 0 : 1 + (beat / 2) % 2]!, next, 0.4, beat === 0 ? 0.6 : 0.28, music);
      next += STEP;
      step++;
    }
  }, 150);
}

/** Android's web view has no speech of its own, so the phone apps use the system's voice through a plugin. */
const nativeVoice = Capacitor.isNativePlatform() ? import('@capacitor-community/text-to-speech').then((m) => m.TextToSpeech) : null;
let line = 0;

function hush() {
  line++;
  if (nativeVoice) void nativeVoice.then((v) => v.stop()).catch(() => {});
  else if ('speechSynthesis' in window) speechSynthesis.cancel();
}
const duck = (on: boolean) => ctx && music.gain.setTargetAtTime(on ? musicVolume * 0.35 : musicVolume, ctx.currentTime, 0.1);

const codes: Record<Lang, string> = { id: 'id-ID', en: 'en-US' };

async function speakNative(parts: [string, Lang][], pitch: number) {
  const mine = line;
  const voice = await nativeVoice!;
  for (const [text, lang] of parts) {
    if (!(await voice.isLanguageSupported({ lang: codes[lang] })).supported) continue;
    if (mine !== line) return; // a newer line took over
    duck(true);
    await voice.speak({ text, lang: codes[lang], pitch, rate: 0.9 }).finally(() => { if (mine === line) duck(false); });
  }
}

/**
 * Development voice: the device's own speech engine. Silent when it has no voice for the language,
 * because Indonesian read by an English voice confuses children. See docs/ARCHITECTURE.md, "Aset sementara".
 */
export function speak(text: Spoken | string, lang: Lang, pitch = 1.15) {
  if (!enabled) return;
  hush();
  const parts: [string, Lang][] = typeof text === 'string' ? [[text, lang]] : [[text[lang], lang], ...(text.english ? [[text.english, 'en'] as [string, Lang]] : [])];
  if (nativeVoice) { speakNative(parts, pitch).catch(() => duck(false)); return; }
  if (!('speechSynthesis' in window)) return;
  const voices = speechSynthesis.getVoices();
  for (const [words, code] of parts) {
    // Android reports "id_ID", older engines report Indonesian as "in".
    const voice = voices.find((v) => v.lang.toLowerCase().startsWith(code) || (code === 'id' && v.lang.toLowerCase().startsWith('in_')));
    if (voices.length && !voice) continue;
    const said = new SpeechSynthesisUtterance(words);
    said.lang = codes[code];
    // English often has joke voices at the top of the list, so there the device picks its usual one.
    if (voice && code === 'id') said.voice = voice;
    said.pitch = pitch;
    said.rate = 0.9;
    said.onstart = () => duck(true);
    said.onend = said.onerror = () => duck(false);
    speechSynthesis.speak(said);
  }
}
