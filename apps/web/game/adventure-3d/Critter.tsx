'use client';
import type { Look } from '@pelangi/content';
import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode, type RefObject } from 'react';
import type { Group } from 'three';
import { box, cone, flat, ring, smile, sphere, toon, tube } from './toon';

export interface Motion { walking: boolean; happy: boolean }

const INK = '#3B2A63';
type V3 = [number, number, number];
const Ball = ({ at, size, color, tilt }: { at: V3; size: V3 | number; color: string; tilt?: V3 }) => (
  <mesh geometry={sphere} material={toon(color)} position={at} scale={size} rotation={tilt} castShadow />
);

function Ear({ look, side }: { look: Look; side: 1 | -1 }) {
  const color = look.earColor ?? look.fur;
  if (look.ears === 'none') return null;
  if (look.ears === 'floppy') return <Ball at={[0.6 * side, 0.02, 0]} size={[0.15, 0.32, 0.17]} color={color} tilt={[0, 0, 0.25 * side]} />;
  if (look.ears === 'pointy') return (
    <group position={[0.34 * side, 0.52, 0]} rotation={[0, 0, -0.28 * side]}>
      <mesh geometry={cone} material={toon(color)} scale={[0.22, 0.5, 0.14]} castShadow />
      <mesh geometry={cone} material={toon(look.inner)} position={[0, -0.05, 0.08]} scale={[0.12, 0.3, 0.08]} />
    </group>
  );
  const [at, size]: [V3, V3] = {
    round: [[0.42, 0.42, 0], [0.21, 0.21, 0.12]] as [V3, V3],
    big: [[0.62, 0.26, 0], [0.33, 0.33, 0.14]] as [V3, V3],
    long: [[0.21, 0.82, 0], [0.14, 0.46, 0.1]] as [V3, V3],
  }[look.ears];
  return (
    <group position={[at[0] * side, at[1], at[2]]} rotation={[0, 0, look.ears === 'long' ? -0.14 * side : 0]}>
      <Ball at={[0, 0, 0]} size={size} color={color} />
      <Ball at={[0, 0, size[2] * 0.6]} size={[size[0] * 0.6, size[1] * 0.68, size[2] * 0.6]} color={look.inner} />
    </group>
  );
}

/** Mane, horns, comb and other parts that make each animal recognisable. */
function HeadExtras({ look }: { look: Look }) {
  return <>
    {look.mane && Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2;
      return <Ball key={i} at={[Math.cos(a) * 0.55, Math.sin(a) * 0.5, -0.1]} size={[0.24, 0.24, 0.22]} color={look.mane!} />;
    })}
    {look.horns && [-1, 1].map((s) => <mesh key={s} geometry={cone} material={toon(look.horns!)} position={[0.28 * s, 0.6, 0]} rotation={[0, 0, -0.35 * s]} scale={[0.1, 0.36, 0.1]} castShadow />)}
    {look.spikes && [[0.6, 0.12], [0.5, -0.26], [0.2, -0.5]].map(([y, z]) => <mesh key={z} geometry={cone} material={toon(look.spikes!)} position={[0, y!, z!]} rotation={[-0.5 + z! * 2, 0, 0]} scale={[0.12, 0.32, 0.17]} castShadow />)}
    {look.frill && <>
      <Ball at={[0, 0.2, -0.24]} size={[0.92, 0.78, 0.14]} color={look.frill} />
      {[0.25, 0.9, 1.57, 2.24, 2.89].map((a) => <Ball key={a} at={[Math.cos(a) * 0.9, 0.2 + Math.sin(a) * 0.76, -0.24]} size={0.11} color="#FFF3DC" />)}
      <mesh geometry={cone} material={toon('#FFF3DC')} position={[0, 0.02, 0.66]} rotation={[0.7, 0, 0]} scale={[0.08, 0.26, 0.08]} castShadow />
    </>}
    {look.job === 'driver' && <group position={[0, 0.44, 0]}>
      <Ball at={[0, 0.06, 0]} size={[0.5, 0.24, 0.46]} color="#5B8DEF" /><mesh geometry={tube} material={toon('#3B2A63')} position={[0, -0.02, 0.1]} scale={[0.47, 0.07, 0.5]} castShadow /><Ball at={[0, 0.13, 0.42]} size={[0.09, 0.09, 0.05]} color="#FFD057" />
    </group>}
    {look.job === 'vet' && <group position={[0, 0.5, 0.06]}>
      <mesh geometry={tube} material={toon('#FFFFFF')} position={[0, 0.06, 0]} scale={[0.4, 0.3, 0.38]} castShadow />
      <mesh geometry={box} material={toon('#F0505F')} position={[0, 0.07, 0.38]} scale={[0.2, 0.07, 0.05]} /><mesh geometry={box} material={toon('#F0505F')} position={[0, 0.07, 0.38]} scale={[0.07, 0.2, 0.05]} />
    </group>}
    {look.antenna && [-1, 1].map((s) => <group key={s} position={[0.24 * s, 0.62, 0]} rotation={[0, 0, -0.4 * s]}>
      <mesh geometry={tube} material={toon(look.fur)} scale={[0.035, 0.42, 0.035]} /><Ball at={[0, 0.26, 0]} size={0.12} color={look.antenna!} />
    </group>)}
    {look.comb && [-0.16, 0, 0.16].map((z, i) => <Ball key={z} at={[0, 0.55 + (i === 1 ? 0.09 : 0), z]} size={[0.09, 0.16, 0.12]} color={look.comb!} />)}
    {look.helmet && <mesh geometry={sphere} position={[0, 0.06, 0]} scale={0.95}><meshBasicMaterial color="#D9F1FF" transparent opacity={0.28} depthWrite={false} /></mesh>}
  </>;
}

function Face({ look }: { look: Look }) {
  if (look.beak) return <>
    <mesh geometry={cone} material={toon(look.beak)} position={[0, -0.13, 0.66]} rotation={[Math.PI / 2, 0, 0]} scale={[0.17, 0.34, 0.11]} castShadow />
  </>;
  if (look.trunk) return <>
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} at={[0, -0.12 - i * 0.13, 0.56 + Math.sin(i * 0.9) * 0.1]} size={0.15 - i * 0.012} color={look.fur} />)}
  </>;
  const muzzle = look.snout ?? look.belly;
  const wide = look.snout ? 1.3 : 1;
  return <>
    <Ball at={[0, -0.16, 0.42]} size={[0.25 * wide, 0.18, 0.18]} color={muzzle} />
    {look.snout ? [-1, 1].map((s) => <mesh key={s} geometry={sphere} material={flat(INK)} position={[0.1 * s, -0.11, 0.59]} scale={0.03} />)
      : <mesh geometry={sphere} material={flat(INK)} position={[0, -0.06, 0.58]} scale={[0.075, 0.055, 0.05]} />}
    <mesh geometry={smile} material={flat(INK)} position={[0, look.snout ? -0.2 : -0.17, 0.595]} rotation={[0.15, 0, 0]} scale={[0.075, 0.06, 0.06]} />
  </>;
}

/** Accessories by id from packages/content/src/rewards.ts, placed on the head. */
const wear: Record<string, () => ReactNode> = {
  bow: () => <group position={[0.34, 0.46, 0.22]} rotation={[0, 0.3, -0.5]}>
    {[-1, 1].map((s) => <mesh key={s} geometry={cone} material={toon('#F2647C')} position={[0.15 * s, 0, 0]} rotation={[0, 0, (Math.PI / 2) * s]} scale={[0.15, 0.28, 0.08]} castShadow />)}
    <Ball at={[0, 0, 0.03]} size={0.08} color="#C9405C" />
  </group>,
  'flower-pin': () => <group position={[0.4, 0.38, 0.28]} rotation={[-0.3, 0.6, 0]}>
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} at={[Math.cos(i * 1.2566) * 0.12, Math.sin(i * 1.2566) * 0.12, 0]} size={[0.09, 0.09, 0.05]} color="#FF9DB0" />)}
    <Ball at={[0, 0, 0.03]} size={0.08} color="#FFD057" />
  </group>,
  'party-hat': () => <group position={[0, 0.78, 0]}>
    <mesh geometry={cone} material={toon('#75A8F7')} scale={[0.27, 0.62, 0.27]} castShadow />
    <mesh geometry={ring} material={toon('#FFD057')} position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.24, 0.24, 0.16]} /><Ball at={[0, 0.34, 0]} size={0.09} color="#F2647C" />
  </group>,
  glasses: () => <group position={[0, 0.07, 0.56]}>
    {[-1, 1].map((s) => <mesh key={s} geometry={ring} material={toon('#F2647C')} position={[0.24 * s, 0, 0]} rotation={[0, 0.35 * s, 0]} scale={[0.15, 0.15, 0.07]} />)}
    <mesh geometry={box} material={toon('#F2647C')} position={[0, 0, 0.04]} scale={[0.14, 0.04, 0.04]} />
  </group>,
  cap: () => <group position={[0, 0.42, 0.02]}>
    <Ball at={[0, 0, 0]} size={[0.46, 0.27, 0.42]} color="#5CC9B0" /><mesh geometry={tube} material={toon('#35937E')} position={[0, -0.03, 0.3]} scale={[0.36, 0.05, 0.36]} castShadow />
  </group>,
  'crown-hat': () => <group position={[0, 0.58, 0]}>
    <mesh geometry={tube} material={toon('#FFC93C')} scale={[0.3, 0.16, 0.3]} castShadow />
    {[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[0, i * 1.2566, 0]}><mesh geometry={cone} material={toon('#FFC93C')} position={[0, 0.17, 0.25]} scale={[0.1, 0.24, 0.06]} /><Ball at={[0, 0, 0.3]} size={0.045} color={['#F2647C', '#5CC9B0', '#75A8F7', '#B58AE8', '#F2647C'][i]!} /></group>)}
  </group>,
};

export function Critter({ look, motion, wearing }: { look: Look; motion?: RefObject<Motion>; wearing?: string | null }) {
  const all = useRef<Group>(null);
  const head = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  const limbs = useRef<(Group | null)[]>([]);
  const lightEyes = look.eyePatch === '#4A4160' || look.eyePatch === '#6B5648'; // only dark patches need them
  const time = useRef(0.2 + Math.random() * 3); // everyone blinks at their own moment

  useFrame((_, dt) => {
    const t = (time.current += Math.min(dt, 0.05));
    const { walking = false, happy = false } = motion?.current ?? {};
    const stride = Math.sin(t * 13);
    all.current!.position.y = happy ? Math.abs(Math.sin(t * 7)) * 0.55 : walking ? Math.abs(stride) * 0.1 : 0;
    all.current!.scale.y = walking || happy ? 1 : 1 + Math.sin(t * 2.6) * 0.018;
    head.current!.rotation.z = walking ? stride * 0.06 : Math.sin(t * 1.4) * 0.05;
    eyes.current!.scale.y = t % 3.4 < 0.12 ? 0.12 : 1;
    const [footL, footR, armL, armR] = limbs.current;
    footL!.rotation.x = walking ? stride * 0.9 : 0;
    footR!.rotation.x = walking ? -stride * 0.9 : 0;
    armL!.rotation.set(walking ? -stride * 0.8 : 0, 0, happy ? 2.5 : 0.45);
    armR!.rotation.set(walking ? stride * 0.8 : 0, 0, happy ? -2.5 : -0.45);
  });
  const limb = (i: number) => (g: Group | null) => { limbs.current[i] = g; };

  return (
    <group ref={all}>
      {[-1, 1].map((s, i) => (
        <group key={s} ref={limb(i)} position={[0.23 * s, 0.4, 0]}>
          <Ball at={[0, -0.26, 0.07]} size={[0.19, 0.14, 0.26]} color={look.earColor ?? look.fur} />
        </group>
      ))}
      <mesh geometry={sphere} material={toon(look.fur)} position={[0, 0.7, 0]} scale={[0.5, 0.54, 0.45]} castShadow />
      <Ball at={[0, 0.66, 0.15]} size={[0.36, 0.4, 0.34]} color={look.belly} />
      {[1, -1].map((s, i) => (
        <group key={s} ref={limb(i + 2)} position={[0.43 * s, 0.95, 0.04]}>
          <Ball at={[0, -0.2, 0]} size={[0.13, 0.27, 0.14]} color={look.earColor ?? look.fur} />
        </group>
      ))}
      <mesh geometry={ring} material={toon(look.scarf)} position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.34, 0.32, 0.42]} />
      <Ball at={[0.2, 0.9, 0.42]} size={[0.09, 0.2, 0.06]} color={look.scarf} tilt={[0, 0, 0.25]} />
      {look.shell && <><Ball at={[0, 0.74, -0.28]} size={[0.56, 0.6, 0.36]} color={look.shell} />
        {([[0, 0.95], [-0.25, 0.65], [0.25, 0.65]] as const).map(([x, y]) => <Ball key={x} at={[x, y, -0.56]} size={[0.14, 0.14, 0.08]} color={look.fur} />)}</>}
      {look.tail === 'puff' && <Ball at={[0, 0.5, -0.46]} size={0.17} color={look.earColor ?? look.belly} />}
      {look.tail === 'long' && <Ball at={[0.1, 0.72, -0.6]} size={[0.09, 0.44, 0.09]} color={look.fur} tilt={[-0.6, 0, 0]} />}
      {look.tail === 'thick' && [0, 1, 2, 3].map((i) => <Ball key={i} at={[0, 0.46 - i * 0.07, -0.42 - i * 0.2]} size={0.28 - i * 0.055} color={look.fur} />)}
      {look.spikes && [0, 1].map((i) => <mesh key={i} geometry={cone} material={toon(look.spikes!)} position={[0, 1 - i * 0.24, -0.4 - i * 0.12]} rotation={[-1.1, 0, 0]} scale={[0.1, 0.28, 0.15]} castShadow />)}
      {look.tail === 'bushy' && <>
        <Ball at={[0, 0.62, -0.62]} size={[0.2, 0.42, 0.22]} color={look.fur} tilt={[-0.8, 0, 0]} />
        <Ball at={[0, 0.9, -0.88]} size={[0.14, 0.18, 0.15]} color={look.belly} tilt={[-0.8, 0, 0]} />
      </>}

      <group ref={head} position={[0, 1.58, 0]}>
        <mesh geometry={sphere} material={toon(look.fur)} scale={[0.62, 0.55, 0.55]} castShadow />
        <Ear look={look} side={1} />
        <Ear look={look} side={-1} />
        {look.eyePatch && [-1, 1].map((s) => <Ball key={s} at={[0.25 * s, 0.06, 0.41]} size={[0.15, 0.18, 0.1]} color={look.eyePatch!} tilt={[0, 0.4 * s, 0.4 * s]} />)}
        <group ref={eyes} position={[0, 0.08, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[0.24 * s, 0, 0.49]}>
              <mesh geometry={sphere} material={flat(lightEyes ? '#FFFFFF' : INK)} scale={[0.085, 0.1, 0.05]} />
              <mesh geometry={sphere} material={flat(lightEyes ? INK : '#FFFFFF')} position={lightEyes ? [0, -0.01, 0.035] : [0.025, 0.04, 0.04]} scale={lightEyes ? [0.05, 0.06, 0.03] : 0.028} />
            </group>
          ))}
        </group>
        {[-1, 1].map((s) => <mesh key={s} geometry={sphere} material={flat('#FF9DB0')} position={[0.4 * s, -0.11, 0.37]} rotation={[0, 0.8 * s, 0]} scale={[0.09, 0.06, 0.03]} />)}
        <Face look={look} />
        <HeadExtras look={look} />
        {wearing && wear[wearing]?.()}
      </group>
    </group>
  );
}
