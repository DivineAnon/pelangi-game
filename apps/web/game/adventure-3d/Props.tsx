'use client';
import type { PropDef, PropKind, WorldDef } from '@pelangi/content';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { SRGBColorSpace, Texture, type BufferGeometry, type Group } from 'three';
import { artSvg } from '../art';
import { svgImage } from '../svgImage';
import { blob, box, cone, disc, ring, roof, smile, sphere, toon, tube } from './toon';

type V3 = [number, number, number];
/** One coloured shape. */
function P({ g, c, at = [0, 0, 0], s = 1, r, shade = true }: { g: BufferGeometry; c: string; at?: V3; s?: V3 | number; r?: V3; shade?: boolean }) {
  return <mesh geometry={g} material={toon(c)} position={at} scale={s} rotation={r} castShadow={shade} receiveShadow />;
}
const FLAT: V3 = [Math.PI / 2, 0, 0];

function Window({ at }: { at: V3 }) {
  return <group position={at}>
    <P g={tube} c="#FFFFFF" s={[0.38, 0.1, 0.38]} r={FLAT} shade={false} />
    <P g={tube} c="#8FD4FF" at={[0, 0, 0.03]} s={[0.29, 0.1, 0.29]} r={FLAT} shade={false} />
  </group>;
}

function Door({ z, color = '#A8683E' }: { z: number; color?: string }) {
  return <>
    <P g={box} c={color} at={[0, 0.7, z]} s={[0.85, 1.4, 0.14]} />
    <P g={sphere} c="#FFD057" at={[0.27, 0.68, z + 0.09]} s={0.07} />
    <P g={box} c="#EAD9BE" at={[0, 0.07, z + 0.35]} s={[1.3, 0.16, 0.7]} />
  </>;
}

const House = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={box} c="#FFF6E3" at={[0, 1.1, 0]} s={[3, 2.2, 2.6]} />
  <P g={roof} c={color} at={[0, 3.05, 0]} s={[2.7, 1.9, 2.45]} />
  <P g={box} c="#C98B62" at={[0.95, 3.3, -0.3]} s={[0.45, 1.2, 0.45]} />
  <Door z={1.32} />
  <Window at={[-0.95, 1.25, 1.3]} /><Window at={[0.95, 1.25, 1.3]} />
  <P g={sphere} c="#6CC46A" at={[-1.05, 0.25, 1.55]} s={[0.45, 0.35, 0.3]} /><P g={sphere} c="#6CC46A" at={[1.05, 0.25, 1.55]} s={[0.45, 0.35, 0.3]} />
</>;

const School = ({ color = '#FFB84D' }: { color?: string }) => <>
  <P g={box} c="#FFF6E3" at={[0, 1.2, 0]} s={[5, 2.4, 2.8]} />
  <P g={roof} c={color} at={[0, 3, 0]} s={[4.1, 1.3, 2.6]} />
  <P g={box} c="#FFF6E3" at={[0, 2.4, 0.5]} s={[1.7, 2.8, 2.2]} />
  <P g={roof} c={color} at={[0, 4.5, 0.5]} s={[1.65, 1.5, 1.95]} />
  <P g={tube} c="#FFFFFF" at={[0, 2.95, 1.6]} s={[0.48, 0.1, 0.48]} r={FLAT} />
  <P g={box} c="#3B2A63" at={[0, 3.08, 1.67]} s={[0.07, 0.3, 0.05]} shade={false} /><P g={box} c="#3B2A63" at={[0.1, 2.95, 1.67]} s={[0.24, 0.07, 0.05]} shade={false} />
  <Door z={1.62} color="#5B8DEF" />
  <Window at={[-1.75, 1.3, 1.4]} /><Window at={[1.75, 1.3, 1.4]} />
  <P g={tube} c="#FFFFFF" at={[0, 5.7, 0.5]} s={[0.05, 1.3, 0.05]} /><P g={box} c="#F2647C" at={[0.38, 6.05, 0.5]} s={[0.75, 0.45, 0.06]} />
</>;

const Tree = () => <>
  <P g={tube} c="#A8683E" at={[0, 0.7, 0]} s={[0.24, 1.5, 0.24]} />
  <P g={blob} c="#5DBB63" at={[0, 2.2, 0]} s={[1.2, 1.1, 1.2]} /><P g={blob} c="#6CCB6E" at={[0.55, 2.75, 0.2]} s={0.78} /><P g={blob} c="#7BD67A" at={[-0.45, 2.95, 0.1]} s={0.72} />
  {([[-0.7, 2.1, 0.95], [0.5, 1.9, 1.05], [0.85, 2.7, 0.8]] as V3[]).map((at) => <P key={at[0]} g={sphere} c="#F2647C" at={at} s={0.15} shade={false} />)}
</>;

const Bush = () => <>
  <P g={blob} c="#5DBB63" at={[0, 0.4, 0]} s={[0.8, 0.6, 0.7]} /><P g={blob} c="#6CCB6E" at={[0.5, 0.35, 0.2]} s={0.45} />
  {([[-0.3, 0.75, 0.5], [0.3, 0.55, 0.65], [0.6, 0.65, 0.5]] as V3[]).map((at) => <P key={at[0]} g={sphere} c="#B58AE8" at={at} s={0.1} shade={false} />)}
</>;

function Pond() {
  const duck = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const a = (t.current += Math.min(dt, 0.05) * 0.45);
    duck.current!.position.set(Math.cos(a) * 1.6, 0.1 + Math.sin(a * 8) * 0.03, Math.sin(a) * 1.6);
    duck.current!.rotation.y = -a;
  });
  return <>
    <P g={disc} c="#F6DDA4" at={[0, 0.035, 0]} s={3.5} shade={false} /><P g={disc} c="#6CC5F2" at={[0, 0.05, 0]} s={3} shade={false} /><P g={disc} c="#9ADCFB" at={[-0.5, 0.06, -0.5]} s={[1.6, 1, 1]} shade={false} />
    {([[1.9, 0.08, 1], [-1.7, 0.08, 1.5]] as V3[]).map((at) => <group key={at[0]} position={at}><P g={tube} c="#5DBB63" s={[0.42, 0.05, 0.42]} /><P g={blob} c="#FF9DB0" at={[0, 0.14, 0]} s={[0.17, 0.14, 0.17]} /></group>)}
    <group ref={duck}>
      <P g={sphere} c="#FFD93D" at={[0, 0.2, 0]} s={[0.36, 0.28, 0.5]} /><P g={sphere} c="#FFD93D" at={[0, 0.58, 0.32]} s={0.26} />
      <P g={sphere} c="#FF9A4D" at={[0, 0.54, 0.6]} s={[0.14, 0.06, 0.14]} /><P g={cone} c="#FFD93D" at={[0, 0.34, -0.5]} s={[0.14, 0.3, 0.14]} r={[-0.9, 0, 0]} />
      <P g={sphere} c="#3B2A63" at={[0.13, 0.66, 0.5]} s={0.045} /><P g={sphere} c="#3B2A63" at={[-0.13, 0.66, 0.5]} s={0.045} />
    </group>
  </>;
}

const Garden = () => <>
  {[-1.2, 0, 1.2].map((z) => <group key={z} position={[0, 0, z]}>
    <P g={box} c="#9A6A45" at={[0, 0.06, 0]} s={[4, 0.24, 0.8]} />
    {[-1.4, -0.5, 0.4, 1.3].map((x, i) => <group key={x} position={[x, 0.28, 0]}>
      <P g={blob} c={(i + z) % 2 ? '#8ED66B' : '#6CC46A'} s={[0.3, 0.24, 0.3]} /><P g={blob} c="#C5EFA0" at={[0, 0.12, 0.05]} s={0.17} />
    </group>)}
  </group>)}
</>;

const Car = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={box} c={color} at={[0, 0.65, 0]} s={[1.5, 0.75, 2.7]} /><P g={box} c="#D9F1FF" at={[0, 1.2, -0.15]} s={[1.25, 0.7, 1.4]} /><P g={box} c={color} at={[0, 1.58, -0.15]} s={[1.35, 0.16, 1.5]} />
  {([[0.75, 0.36, 0.85], [-0.75, 0.36, 0.85], [0.75, 0.36, -0.85], [-0.75, 0.36, -0.85]] as V3[]).map((at) => <group key={at.join()} position={at}>
    <P g={tube} c="#4A4160" s={[0.36, 0.26, 0.36]} r={[0, 0, Math.PI / 2]} /><P g={tube} c="#FFFFFF" s={[0.17, 0.3, 0.17]} r={[0, 0, Math.PI / 2]} />
  </group>)}
  <P g={sphere} c="#FFE08A" at={[0.48, 0.72, 1.33]} s={0.16} /><P g={sphere} c="#FFE08A" at={[-0.48, 0.72, 1.33]} s={0.16} />
</>;

const Flowers = () => <>
  {([[0, 0, '#F2647C'], [0.6, 0.3, '#FFFFFF'], [-0.55, 0.35, '#B58AE8'], [0.2, -0.55, '#FFD057'], [-0.4, -0.45, '#FF9DB0']] as [number, number, string][]).map(([x, z, c]) => (
    <group key={c} position={[x, 0, z]}>
      <P g={tube} c="#5DBB63" at={[0, 0.2, 0]} s={[0.04, 0.4, 0.04]} shade={false} />
      <P g={ring} c={c} at={[0, 0.44, 0]} s={[0.13, 0.13, 0.3]} r={[1.1, 0, 0]} /><P g={sphere} c={c === '#FFD057' ? '#FFFFFF' : '#FFD057'} at={[0, 0.45, 0.02]} s={0.09} shade={false} />
    </group>))}
</>;

const Bench = () => <>
  <P g={box} c="#C98B62" at={[0, 0.5, 0]} s={[1.7, 0.14, 0.6]} /><P g={box} c="#C98B62" at={[0, 0.95, -0.28]} s={[1.7, 0.45, 0.12]} r={[-0.15, 0, 0]} />
  <P g={box} c="#5B8DEF" at={[-0.65, 0.25, 0]} s={[0.14, 0.5, 0.5]} /><P g={box} c="#5B8DEF" at={[0.65, 0.25, 0]} s={[0.14, 0.5, 0.5]} />
</>;

const Pine = () => <>
  <P g={tube} c="#8A5A3C" at={[0, 0.5, 0]} s={[0.22, 1, 0.22]} />
  {([[1.5, 1.3, 1.7], [2.4, 1.05, 1.5], [3.2, 0.75, 1.3]] as V3[]).map(([y, r, h], i) => <P key={y} g={cone} c={['#2F8F5B', '#3FA763', '#57BD74'][i]!} at={[0, y, 0]} s={[r, h, r]} />)}
</>;
const Mushroom = ({ color = '#F0505F' }: { color?: string }) => <>
  <P g={tube} c="#FFF1DA" at={[0, 0.6, 0]} s={[0.38, 1.2, 0.38]} /><P g={sphere} c={color} at={[0, 1.3, 0]} s={[1.15, 0.7, 1.15]} />
  {([[0, 1.98, 0.2], [0.6, 1.72, 0.45], [-0.6, 1.72, 0.45], [0.1, 1.55, 1.02]] as V3[]).map((at) => <P key={at.join()} g={sphere} c="#FFFFFF" at={at} s={[0.2, 0.1, 0.2]} shade={false} />)}
</>;
const Log = () => <>
  <P g={tube} c="#A8683E" at={[0, 0.42, 0]} s={[0.42, 2.2, 0.42]} r={[0, 0, Math.PI / 2]} />
  {[-1.11, 1.11].map((x) => <P key={x} g={tube} c="#F2D6B3" at={[x, 0.42, 0]} s={[0.33, 0.03, 0.33]} r={[0, 0, Math.PI / 2]} />)}
  <P g={sphere} c="#6CC46A" at={[0.3, 0.82, 0]} s={[0.55, 0.12, 0.36]} />
</>;
const Rock = () => <><P g={blob} c="#A9B4C8" at={[0, 0.45, 0]} s={[1, 0.75, 0.85]} /><P g={blob} c="#C3CCDC" at={[0.65, 0.3, 0.35]} s={[0.5, 0.42, 0.45]} /></>;
const TreeHouse = () => <>
  <P g={tube} c="#8A5A3C" at={[0, 1.5, 0]} s={[0.6, 3, 0.6]} /><P g={box} c="#C98B62" at={[0, 2.6, 0]} s={[3, 0.18, 2.8]} /><P g={box} c="#FFE0A8" at={[0, 3.4, 0]} s={[2, 1.5, 1.8]} />
  <P g={roof} c="#5CC9B0" at={[0, 4.7, 0]} s={[1.9, 1.2, 1.8]} /><P g={box} c="#8A5A3C" at={[-0.35, 3.2, 0.92]} s={[0.6, 1, 0.08]} /><Window at={[0.5, 3.5, 0.92]} />
  {[0.4, 0.9, 1.4, 1.9, 2.4].map((y) => <P key={y} g={box} c="#EAD9BE" at={[0, y, 1.4 - y * 0.1]} s={[0.8, 0.1, 0.12]} />)}
  <P g={blob} c="#5DBB63" at={[-1.2, 4.6, -0.9]} s={[1.3, 1.1, 1.1]} /><P g={blob} c="#6CCB6E" at={[1.2, 4.9, -0.8]} s={[1.2, 1, 1]} />
</>;
const Tent = ({ color = '#FF9A4D' }: { color?: string }) => <>
  <P g={roof} c={color} at={[0, 1.2, 0]} s={[2.2, 2.4, 2.2]} /><P g={cone} c="#5B3A4E" at={[0, 0.72, 0.92]} s={[0.55, 1.45, 0.7]} />
  <P g={tube} c="#FFFFFF" at={[0, 2.6, 0]} s={[0.04, 0.7, 0.04]} /><P g={box} c="#FFD057" at={[0.25, 2.8, 0]} s={[0.5, 0.28, 0.04]} />
</>;
const Coral = ({ color = '#F2647C' }: { color?: string }) => <>
  {([[0, 0.8, 0, 0], [-0.4, 0.65, 0.1, 0.45], [0.42, 0.6, 0, -0.45], [0.1, 0.55, 0.4, -0.15]] as [number, number, number, number][]).map(([x, h, z, tilt]) => <group key={x} position={[x * 0.6, 0, z]} rotation={[0, 0, tilt]}>
    <P g={tube} c={color} at={[0, h * 0.8, 0]} s={[0.15, h * 1.6, 0.15]} /><P g={sphere} c={color} at={[0, h * 1.6, 0]} s={0.24} /><P g={sphere} c="#FFFFFF" at={[0, h * 1.6 + 0.14, 0.12]} s={0.07} shade={false} />
  </group>)}
  <P g={sphere} c={color} at={[0, 0.1, 0]} s={[0.7, 0.25, 0.6]} />
</>;
function Seaweed() {
  const all = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => { t.current += Math.min(dt, 0.05); all.current!.children.forEach((c, i) => { c.rotation.z = Math.sin(t.current * 1.3 + i) * 0.14; }); });
  return <group ref={all}>
    {([[0, 1.7, 0], [-0.35, 1.2, 0.15], [0.35, 1.35, 0.1]] as V3[]).map(([x, h, z], i) => <group key={x} position={[x, 0, z]}>
      {[0, 1, 2, 3].map((n) => <P key={n} g={sphere} c={(n + i) % 2 ? '#4DAF7B' : '#6CCB8E'} at={[n % 2 ? 0.1 : -0.1, (n + 0.5) * h * 0.36, 0]} s={[0.17, h * 0.25, 0.1]} />)}
    </group>)}
  </group>;
}
const Clam = ({ color = '#FF9DB0' }: { color?: string }) => <>
  <P g={sphere} c={color} at={[0, 0.3, 0]} s={[1.1, 0.35, 0.9]} /><P g={sphere} c="#FFF1F4" at={[0, 0.42, 0.06]} s={[0.92, 0.28, 0.74]} /><P g={sphere} c={color} at={[0, 1, -0.6]} s={[1.1, 0.85, 0.3]} r={[-0.4, 0, 0]} />
  <P g={sphere} c="#F6F8FF" at={[0, 0.78, 0.2]} s={0.32} />
</>;
const Ship = () => <group rotation={[0, 0, 0.16]}>
  <P g={sphere} c="#A8683E" at={[0, 0.7, 0]} s={[3.1, 1.2, 1.3]} /><P g={box} c="#C98B62" at={[0, 1.35, 0]} s={[4.6, 0.3, 1.9]} /><P g={box} c="#A8683E" at={[-1.7, 2.1, 0]} s={[1.5, 1.3, 1.7]} />
  {[-1, 0.3, 1.5].map((x) => <P key={x} g={tube} c="#FFE08A" at={[x, 0.85, 1.22]} s={[0.26, 0.1, 0.26]} r={FLAT} />)}
  <P g={tube} c="#8A5A3C" at={[0.6, 3.1, 0]} s={[0.12, 3.6, 0.12]} /><P g={box} c="#FFF6E3" at={[0.6, 3.5, 0.12]} s={[1.9, 1.5, 0.08]} /><P g={sphere} c="#F2647C" at={[0.6, 3.5, 0.17]} s={[0.4, 0.4, 0.05]} shade={false} />
</group>;
const Chest = () => <>
  <P g={box} c="#A8683E" at={[0, 0.5, 0]} s={[1.7, 1, 1.1]} /><P g={tube} c="#C98B62" at={[0, 1.2, -0.45]} s={[0.55, 1.7, 0.55]} r={[0, 0, Math.PI / 2]} /><P g={sphere} c="#FFC93C" at={[0, 1, 0.05]} s={[0.72, 0.32, 0.45]} />
  {[-0.6, 0.6].map((x) => <P key={x} g={box} c="#FFC93C" at={[x, 0.5, 0.02]} s={[0.16, 1.04, 1.12]} />)}<P g={sphere} c="#F2647C" at={[0.25, 1.28, 0.2]} s={0.13} /><P g={sphere} c="#5CC9B0" at={[-0.25, 1.27, 0.15]} s={0.13} />
</>;
const Rocket = () => <>
  <P g={sphere} c="#FFFFFF" at={[0, 2.5, 0]} s={[1, 2.2, 1]} /><P g={cone} c="#F2647C" at={[0, 4.6, 0]} s={[0.72, 1.4, 0.72]} />
  {[0, 1, 2].map((i) => <group key={i} rotation={[0, (i * Math.PI * 2) / 3 + 0.5, 0]}><P g={box} c="#F2647C" at={[0, 0.8, 1]} s={[0.18, 1.6, 0.9]} r={[0.25, 0, 0]} /></group>)}
  <P g={tube} c="#FFD057" at={[0, 2.9, 0.9]} s={[0.5, 0.16, 0.5]} r={FLAT} /><P g={tube} c="#8FD4FF" at={[0, 2.9, 0.95]} s={[0.36, 0.16, 0.36]} r={FLAT} /><P g={tube} c="#4A4160" at={[0, 0.35, 0]} s={[0.5, 0.4, 0.5]} />
</>;
const Planet = ({ color = '#F28AA8' }: { color?: string }) => <>
  <P g={tube} c="#8794AD" at={[0, 0.5, 0]} s={[0.16, 1, 0.16]} /><P g={sphere} c={color} at={[0, 1.9, 0]} s={1.05} />
  <group position={[0, 1.9, 0]} rotation={[1.25, 0.25, 0]}><P g={ring} c="#FFD057" s={[1.5, 1.5, 0.35]} /></group>
</>;
const Crater = () => <><P g={disc} c="#8374D2" at={[0, 0.03, 0]} s={1.5} shade={false} /><P g={disc} c="#6A58BC" at={[0.08, 0.045, 0.06]} s={1.15} shade={false} /></>;
const Dome = ({ color = '#75A8F7' }: { color?: string }) => <>
  <P g={tube} c="#FFFFFF" at={[0, 0.4, 0]} s={[2.2, 0.8, 2.2]} /><P g={sphere} c={color} at={[0, 0.8, 0]} s={[2.05, 1.9, 2.05]} /><P g={box} c="#FFFFFF" at={[0, 0.85, 1.95]} s={[1.2, 1.7, 0.6]} />
  <P g={box} c="#4A4160" at={[0, 0.75, 2.26]} s={[0.8, 1.35, 0.05]} /><Window at={[-1.2, 1.5, 1.5]} /><Window at={[1.2, 1.5, 1.5]} /><P g={tube} c="#FFFFFF" at={[0, 3, 0]} s={[0.05, 0.9, 0.05]} /><P g={sphere} c="#F2647C" at={[0, 3.5, 0]} s={0.16} />
</>;
const Crystals = ({ color = '#8FE3F0' }: { color?: string }) => <>
  {([[0, 2, 0, 0], [-0.5, 1.3, 0.1, 0.35], [0.5, 1.45, 0.05, -0.32], [0.1, 0.9, 0.5, -0.1]] as [number, number, number, number][]).map(([x, h, z, tilt]) => <group key={x} position={[x, 0, z]} rotation={[0, 0, tilt]}>
    <P g={roof} c={color} at={[0, h * 0.68, 0]} s={[0.4, h * 0.64, 0.4]} /><P g={roof} c={color} at={[0, h * 0.2, 0]} s={[0.4, h * 0.4, 0.4]} r={[Math.PI, 0, 0]} />
  </group>)}
</>;
const Satellite = () => <>
  <P g={tube} c="#8794AD" at={[0, 0.7, 0]} s={[0.14, 1.4, 0.14]} /><group position={[0, 1.9, 0]} rotation={[-0.7, 0, 0]}><P g={sphere} c="#FFFFFF" s={[1.1, 0.35, 1.1]} /><P g={sphere} c="#B9C6E4" at={[0, 0.16, 0]} s={[0.95, 0.25, 0.95]} /><P g={tube} c="#8794AD" at={[0, 0.6, 0]} s={[0.05, 0.9, 0.05]} /><P g={sphere} c="#F2647C" at={[0, 1.05, 0]} s={0.16} /></group>
</>;
const Pencil = ({ color = '#FFC93C' }: { color?: string }) => <>
  <P g={tube} c={color} at={[0, 1.5, 0]} s={[0.45, 3, 0.45]} /><P g={cone} c="#FFE8C7" at={[0, 3.5, 0]} s={[0.45, 1, 0.45]} /><P g={cone} c={color} at={[0, 3.83, 0]} s={[0.17, 0.38, 0.17]} />
  <P g={tube} c="#B9C6E4" at={[0, 0.3, 0]} s={[0.48, 0.3, 0.48]} /><P g={tube} c="#FF9DB0" at={[0, 0.08, 0]} s={[0.47, 0.2, 0.47]} />
</>;
const PaintPot = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={tube} c="#FFFFFF" at={[0, 0.7, 0]} s={[0.9, 1.4, 0.9]} /><P g={tube} c={color} at={[0, 1.38, 0]} s={[0.8, 0.1, 0.8]} /><P g={tube} c={color} at={[0, 0.7, 0]} s={[0.92, 0.55, 0.92]} />
  <P g={sphere} c={color} at={[0.45, 1.1, 0.74]} s={[0.16, 0.4, 0.12]} /><group rotation={[0.5, 0, 0.5]} position={[0.1, 1.7, -0.1]}><P g={tube} c="#C98B62" at={[0, 0.5, 0]} s={[0.08, 1.4, 0.08]} /></group>
</>;
const Easel = () => <>
  {[-0.7, 0.7].map((x) => <P key={x} g={box} c="#C98B62" at={[x, 1.1, 0]} s={[0.12, 2.3, 0.12]} r={[-0.1, 0, x * 0.12]} />)}<P g={box} c="#C98B62" at={[0, 0.9, -0.5]} s={[0.12, 2, 0.12]} r={[0.35, 0, 0]} />
  <P g={box} c="#FFFFFF" at={[0, 1.6, 0.12]} s={[2, 1.5, 0.1]} r={[-0.1, 0, 0]} /><P g={sphere} c="#FFD057" at={[0.55, 1.95, 0.16]} s={[0.22, 0.22, 0.06]} shade={false} /><P g={sphere} c="#5CC9B0" at={[-0.3, 1.28, 0.2]} s={[0.55, 0.28, 0.06]} shade={false} /><P g={sphere} c="#F2647C" at={[-0.4, 1.8, 0.16]} s={[0.2, 0.2, 0.06]} shade={false} />
</>;
const Drum = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={tube} c={color} at={[0, 0.7, 0]} s={[1.15, 1.3, 1.15]} /><P g={tube} c="#FFF6E6" at={[0, 1.4, 0]} s={[1.08, 0.12, 1.08]} />
  {[0.1, 1.32].map((y) => <P key={y} g={tube} c="#FFD057" at={[0, y, 0]} s={[1.22, 0.16, 1.22]} />)}
  {[[-0.3, 0.5], [0.35, -0.4]].map(([x, r]) => <P key={x} g={tube} c="#C98B62" at={[x!, 1.6, 0.1]} s={[0.07, 1.3, 0.07]} r={[Math.PI / 2, 0, r!]} />)}
</>;
const Piano = () => <>
  <P g={box} c="#7A55C4" at={[0, 1, -0.3]} s={[3, 2, 0.9]} /><P g={box} c="#7A55C4" at={[0, 0.85, 0.45]} s={[3, 0.25, 0.9]} /><P g={box} c="#FFFFFF" at={[0, 1.02, 0.5]} s={[2.8, 0.14, 0.7]} />
  {[-1.1, -0.75, -0.05, 0.3, 0.65].map((x) => <P key={x} g={box} c="#3B2A63" at={[x, 1.12, 0.35]} s={[0.18, 0.12, 0.42]} />)}{[-1.35, 1.35].map((x) => <P key={x} g={box} c="#5B3FA0" at={[x, 0.4, 0.75]} s={[0.2, 0.8, 0.2]} />)}
  <P g={box} c="#FFF6E3" at={[0, 1.65, 0.18]} s={[0.9, 0.6, 0.05]} /><P g={tube} c="#F2647C" at={[0, 0.4, 1.6]} s={[0.45, 0.8, 0.45]} />
</>;
const Puddle = ({ color = '#F2647C' }: { color?: string }) => <><P g={disc} c={color} at={[0, 0.03, 0]} s={[1.3, 1, 1]} shade={false} /><P g={disc} c={color} at={[1.05, 0.034, 0.5]} s={0.5} shade={false} /><P g={disc} c={color} at={[-0.9, 0.034, -0.6]} s={0.6} shade={false} /></>;
const Tower = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={tube} c="#F4ECFF" at={[0, 2, 0]} s={[1.15, 4, 1.15]} /><P g={tube} c="#DCC8F7" at={[0, 4, 0]} s={[1.4, 0.5, 1.4]} /><P g={cone} c={color} at={[0, 5.4, 0]} s={[1.5, 2.4, 1.5]} />
  <P g={tube} c="#FFFFFF" at={[0, 6.9, 0]} s={[0.04, 0.8, 0.04]} /><P g={box} c="#FFD057" at={[0.3, 7.1, 0]} s={[0.6, 0.35, 0.05]} /><P g={box} c="#5B8DEF" at={[0, 2.6, 1.1]} s={[0.5, 0.9, 0.12]} />
</>;
const Castle = () => <>
  <P g={box} c="#F4ECFF" at={[0, 1.7, 0]} s={[6.4, 3.4, 3.6]} />{[-2.6, -1.3, 0, 1.3, 2.6].map((x) => <P key={x} g={box} c="#DCC8F7" at={[x, 3.6, 1.5]} s={[0.8, 0.7, 0.6]} />)}
  <P g={box} c="#F4ECFF" at={[0, 3.6, -0.4]} s={[3, 4.4, 2.4]} /><P g={roof} c="#B58AE8" at={[0, 6.8, -0.4]} s={[2.4, 2, 2.1]} />
  {[-3.2, 3.2].map((x) => <group key={x} position={[x, 0, 0.9]}><Tower color="#B58AE8" /></group>)}
  <P g={box} c="#8A5A3C" at={[0, 1.05, 1.82]} s={[1.6, 2.1, 0.12]} /><P g={sphere} c="#FFD057" at={[0.5, 1, 1.92]} s={0.1} /><Window at={[0, 4.4, 0.85]} /><Window at={[-1.8, 2, 1.85]} /><Window at={[1.8, 2, 1.85]} />
</>;
const Books = () => <>
  {([[0, '#F2647C', 0.1], [0.5, '#5CC9B0', -0.15], [1, '#FFB84D', 0.2], [1.5, '#75A8F7', -0.05]] as [number, string, number][]).map(([y, c, r]) => <group key={y} position={[0, y + 0.26, 0]} rotation={[0, r, 0]}>
    <P g={box} c={c} s={[1.8, 0.5, 1.3]} /><P g={box} c="#FFFFFF" at={[0.06, 0, 0.04]} s={[1.76, 0.34, 1.3]} />
  </group>)}
</>;
const Blocks = () => <>
  {([[-0.55, 0.5, 0, '#F2647C', 0.1], [0.6, 0.5, 0.1, '#75A8F7', -0.2], [0, 1.5, 0, '#FFD057', 0.3]] as [number, number, number, string, number][]).map(([x, y, z, c, r]) => <group key={c} position={[x, y, z]} rotation={[0, r, 0]}>
    <P g={box} c={c} s={1} /><P g={sphere} c="#FFFFFF" at={[0, 0, 0.5]} s={[0.27, 0.27, 0.04]} shade={false} />
  </group>)}
</>;
function Fountain() {
  const drops = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    drops.current!.children.forEach((d, i) => { const k = (t.current * 0.8 + i / 9) % 1; const a = i * 0.7; d.position.set(Math.cos(a) * k * 1.2, 2 + Math.sin(k * Math.PI) * 0.9 - k * 1.5, Math.sin(a) * k * 1.2); });
  });
  return <>
    <P g={tube} c="#DCC8F7" at={[0, 0.3, 0]} s={[1.8, 0.6, 1.8]} /><P g={tube} c="#6CC5F2" at={[0, 0.58, 0]} s={[1.55, 0.08, 1.55]} /><P g={tube} c="#DCC8F7" at={[0, 1.1, 0]} s={[0.25, 1.4, 0.25]} /><P g={sphere} c="#F4ECFF" at={[0, 1.8, 0]} s={[0.8, 0.2, 0.8]} />
    <group ref={drops}>{Array.from({ length: 9 }, (_, i) => <P key={i} g={sphere} c="#9ADCFB" s={0.11} shade={false} />)}</group>
  </>;
}
const Globe = () => <>
  <P g={tube} c="#A8683E" at={[0, 0.12, 0]} s={[0.8, 0.24, 0.8]} /><P g={tube} c="#A8683E" at={[0, 0.5, 0]} s={[0.12, 0.8, 0.12]} /><P g={sphere} c="#75A8F7" at={[0, 1.8, 0]} s={1} />
  {([[0.35, 2.2, 0.72], [-0.5, 1.7, 0.72], [0.3, 1.35, 0.74]] as V3[]).map((at) => <P key={at[0]} g={sphere} c="#6CCB6E" at={at} s={[0.38, 0.3, 0.26]} shade={false} />)}
  <group position={[0, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}><P g={ring} c="#FFD057" s={[1.12, 1.12, 0.2]} /></group>
</>;

function Volcano() {
  const puffs = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    puffs.current!.children.forEach((p, i) => { const k = (t.current * 0.16 + i / 4) % 1; p.position.set(Math.sin(i * 2 + k * 3) * 0.5, 4.6 + k * 3, 0); p.scale.setScalar(0.25 + Math.sin(k * Math.PI) * 0.65); });
  });
  return <>
    <mesh material={toon('#A9714B')} position={[0, 2.1, 0]} castShadow receiveShadow><cylinderGeometry args={[1.25, 3.7, 4.2, 20]} /></mesh>
    <P g={tube} c="#8A5A3C" at={[0, 4.2, 0]} s={[1.32, 0.3, 1.32]} /><P g={tube} c="#FF8A3D" at={[0, 4.3, 0]} s={[1.05, 0.2, 1.05]} shade={false} />
    {([[0, 3.5, 1.62, 1], [-0.75, 3.85, 1.2, 0.6], [0.8, 3.7, 1.25, 0.75]] as [number, number, number, number][]).map(([x, y, z, h]) => <P key={x} g={sphere} c="#FF8A3D" at={[x, y, z]} s={[0.28, h, 0.2]} r={[-0.53, 0, 0]} shade={false} />)}
    {[-0.62, 0.62].map((x) => <P key={x} g={sphere} c="#3B2A63" at={[x, 1.75, 2.62]} s={[0.17, 0.22, 0.12]} shade={false} />)}<P g={smile} c="#3B2A63" at={[0, 1.4, 2.95]} s={[0.36, 0.28, 0.3]} r={[-0.53, 0, 0]} shade={false} />
    <group ref={puffs}>{[0, 1, 2, 3].map((i) => <P key={i} g={blob} c="#FFFFFF" shade={false} />)}</group>
  </>;
}
const Nest = () => <>
  <P g={ring} c="#A8683E" at={[0, 0.3, 0]} s={[1.05, 1.05, 1.1]} r={FLAT} /><P g={ring} c="#C98B62" at={[0, 0.52, 0]} s={[1, 1, 0.6]} r={FLAT} /><P g={disc} c="#8A5A3C" at={[0, 0.14, 0]} s={1} shade={false} />
  {([[-0.42, 0.1, '#FFF6E3', '#75A8F7'], [0.42, 0.15, '#DDF5D8', '#6CC46A'], [0, -0.38, '#FFE3EC', '#F2647C']] as [number, number, string, string][]).map(([x, z, c, dot]) => <group key={c} position={[x, 0.75, z]}>
    <P g={sphere} c={c} s={[0.38, 0.52, 0.38]} /><P g={sphere} c={dot} at={[0.08, 0.15, 0.33]} s={[0.09, 0.09, 0.04]} shade={false} /><P g={sphere} c={dot} at={[-0.14, -0.08, 0.33]} s={[0.07, 0.07, 0.04]} shade={false} />
  </group>)}
</>;
const Fossil = () => <>
  <P g={sphere} c="#D9B27C" at={[0, 0, 0]} s={[2, 0.3, 1.2]} />
  {[-0.9, -0.55, -0.2, 0.15].map((x, i) => <group key={x} position={[x, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}><mesh material={toon('#FFF6E3')} castShadow><torusGeometry args={[0.62 + (i % 3) * 0.08, 0.08, 8, 20, Math.PI]} /></mesh></group>)}
  <P g={tube} c="#FFF6E3" at={[-0.35, 0.98, 0]} s={[0.09, 1.7, 0.09]} r={[0, 0, Math.PI / 2]} />
  <P g={sphere} c="#FFF6E3" at={[1.05, 0.85, 0]} s={[0.55, 0.45, 0.42]} /><P g={sphere} c="#FFF6E3" at={[1.5, 0.68, 0]} s={[0.36, 0.26, 0.3]} />
  {[-1, 1].map((s) => <P key={s} g={sphere} c="#4A4160" at={[1.12, 0.95, 0.34 * s]} s={[0.13, 0.15, 0.1]} shade={false} />)}
</>;
/** Leaves that bend outwards from one point. */
const Fan = ({ n, y, size, color }: { n: number; y: number; size: number; color: [string, string] }) => <>
  {Array.from({ length: n }, (_, i) => <group key={i} position={[0, y, 0]} rotation={[0, (i / n) * Math.PI * 2, 0]}>
    <P g={sphere} c={color[i % 2]!} at={[0, size * 0.3, size * 0.55]} s={[size * 0.2, size * 0.07, size * 0.62]} r={[-0.45, 0, 0]} /><P g={sphere} c={color[i % 2]!} at={[0, size * 0.32, size * 1.25]} s={[size * 0.16, size * 0.06, size * 0.4]} r={[0.55, 0, 0]} />
  </group>)}
</>;
const Fern = () => <><Fan n={7} y={0.1} size={1} color={['#3FA763', '#6CCB6E']} /><Fan n={5} y={0.5} size={0.7} color={['#57BD74', '#8ED66B']} /></>;
const Palm = () => <>
  {[0, 1, 2, 3].map((i) => <P key={i} g={tube} c={i % 2 ? '#B9774A' : '#C98B62'} at={[i * i * 0.05, 0.4 + i * 0.8, 0]} s={[0.26 - i * 0.025, 0.86, 0.26 - i * 0.025]} r={[0, 0, -i * 0.08]} />)}
  <group position={[0.55, 3.1, 0]}><Fan n={8} y={0} size={1.2} color={['#3FA763', '#57BD74']} />{([[0.2, -0.05, 0.25], [-0.25, -0.05, 0.15], [0, -0.05, -0.28]] as V3[]).map((at) => <P key={at[0]} g={sphere} c="#8A5A3C" at={at} s={0.2} />)}</group>
</>;
const Shop = ({ color = '#F2647C' }: { color?: string }) => <>
  <P g={box} c="#FFF6E3" at={[0, 1.4, 0]} s={[3.2, 2.8, 2.6]} /><P g={box} c={color} at={[0, 2.9, 0]} s={[3.5, 0.4, 2.9]} />
  {[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => <P key={x} g={box} c={i % 2 ? '#FFFFFF' : color} at={[x, 2.05, 1.62]} s={[0.62, 0.12, 0.95]} r={[0.35, 0, 0]} />)}
  <P g={box} c="#8FD4FF" at={[-0.65, 1.05, 1.3]} s={[1.35, 1.1, 0.1]} shade={false} /><group position={[0.85, 0, 0]}><Door z={1.32} color={color} /></group>
  <P g={box} c="#C98B62" at={[-0.65, 0.35, 1.6]} s={[1.4, 0.35, 0.55]} />{[-1.1, -0.8, -0.5, -0.2].map((x, i) => <P key={x} g={sphere} c={['#F0505F', '#FFD93D', '#6CC46A', '#FF9A4D'][i]!} at={[x, 0.6, 1.62]} s={0.17} />)}
</>;
const Bus = () => <>
  <P g={box} c="#F2647C" at={[0, 1.35, 0]} s={[1.9, 1.9, 4.4]} /><P g={box} c="#FFD057" at={[0, 0.95, 0]} s={[1.94, 0.22, 4.44]} /><P g={box} c="#FFFFFF" at={[0, 2.32, 0]} s={[1.7, 0.16, 4.1]} />
  {[-1.4, -0.45, 0.5, 1.45].map((z) => <P key={z} g={box} c="#D9F1FF" at={[0, 1.72, z]} s={[1.96, 0.65, 0.72]} shade={false} />)}<P g={box} c="#D9F1FF" at={[0, 1.65, 2.17]} s={[1.6, 0.85, 0.12]} shade={false} />
  {([[0.85, 0.42, 1.35], [-0.85, 0.42, 1.35], [0.85, 0.42, -1.35], [-0.85, 0.42, -1.35]] as V3[]).map((at) => <group key={at.join()} position={at}>
    <P g={tube} c="#4A4160" s={[0.42, 0.3, 0.42]} r={[0, 0, Math.PI / 2]} /><P g={tube} c="#FFFFFF" s={[0.2, 0.34, 0.2]} r={[0, 0, Math.PI / 2]} />
  </group>)}
  {[-0.6, 0.6].map((x) => <P key={x} g={sphere} c="#FFE08A" at={[x, 0.85, 2.2]} s={0.17} />)}
</>;
const Hospital = () => <>
  <P g={box} c="#FFFFFF" at={[0, 1.5, 0]} s={[4.8, 3, 2.8]} /><P g={box} c="#5CC9B0" at={[0, 3.1, 0]} s={[5, 0.35, 3]} /><P g={box} c="#FFFFFF" at={[0, 3.2, 0.3]} s={[1.9, 2.4, 2.4]} /><P g={box} c="#5CC9B0" at={[0, 4.45, 0.3]} s={[2.1, 0.3, 2.6]} />
  <P g={box} c="#F0505F" at={[0, 3.6, 1.52]} s={[0.95, 0.3, 0.1]} shade={false} /><P g={box} c="#F0505F" at={[0, 3.6, 1.52]} s={[0.3, 0.95, 0.1]} shade={false} />
  <Door z={1.44} color="#5CC9B0" /><Window at={[-1.6, 1.6, 1.4]} /><Window at={[1.6, 1.6, 1.4]} />
</>;
const FireStation = () => <>
  <P g={box} c="#F0505F" at={[0, 1.6, 0]} s={[4.8, 3.2, 2.8]} /><P g={box} c="#FFF6E3" at={[0, 3.3, 0]} s={[5, 0.35, 3]} />
  {[-1.15, 1.15].map((x) => <group key={x} position={[x, 0, 1.42]}><P g={box} c="#FFF6E3" at={[0, 1.15, 0]} s={[1.9, 2.2, 0.1]} />{[0.5, 1, 1.5].map((y) => <P key={y} g={box} c="#D5DEEF" at={[0, y, 0.05]} s={[1.6, 0.34, 0.08]} shade={false} />)}</group>)}
  <P g={box} c="#C9405C" at={[1.7, 4.4, -0.5]} s={[1.2, 2.6, 1.2]} /><P g={roof} c="#FFD057" at={[1.7, 6.1, -0.5]} s={[1.1, 1, 1.1]} /><P g={sphere} c="#FFD057" at={[-1, 3.75, 0.6]} s={[0.4, 0.4, 0.4]} /><P g={tube} c="#FFD057" at={[-1, 3.55, 0.6]} s={[0.5, 0.1, 0.5]} />
</>;
const TrafficLight = () => <>
  <P g={tube} c="#8794AD" at={[0, 1, 0]} s={[0.12, 2, 0.12]} /><P g={tube} c="#8794AD" at={[0, 0.08, 0]} s={[0.4, 0.16, 0.4]} /><P g={box} c="#4A4160" at={[0, 2.7, 0]} s={[0.75, 1.9, 0.6]} />
  {(['#5CC9B0', '#FFD057', '#F0505F']).map((c, i) => <P key={c} g={sphere} c={c} at={[0, 2.15 + i * 0.55, 0.3]} s={[0.22, 0.22, 0.1]} shade={false} />)}
</>;
const Slide = () => <>
  {[-0.45, 0.45].map((x) => <P key={x} g={tube} c="#5B8DEF" at={[x, 1.3, -1.1]} s={[0.09, 2.6, 0.09]} />)}{[0.4, 0.9, 1.4, 1.9].map((y) => <P key={y} g={box} c="#FFD057" at={[0, y, -1.1]} s={[0.9, 0.1, 0.12]} />)}
  <P g={box} c="#5B8DEF" at={[0, 2, -0.75]} s={[1.1, 0.14, 0.8]} /><P g={box} c="#F2647C" at={[0, 1.1, 0.6]} s={[0.95, 0.12, 2.8]} r={[0.72, 0, 0]} />
  {[-0.5, 0.5].map((x) => <P key={x} g={box} c="#FFD057" at={[x, 1.24, 0.6]} s={[0.12, 0.3, 2.8]} r={[0.72, 0, 0]} />)}<P g={box} c="#F2647C" at={[0, 0.2, 1.85]} s={[0.95, 0.12, 0.7]} />
</>;

const kinds: Record<PropKind, ComponentType<{ color?: string }>> = {
  house: House, school: School, tree: Tree, bush: Bush, pond: Pond, garden: Garden, car: Car, flowers: Flowers, bench: Bench,
  pine: Pine, mushroom: Mushroom, log: Log, rock: Rock, treehouse: TreeHouse, tent: Tent,
  coral: Coral, seaweed: Seaweed, clam: Clam, ship: Ship, chest: Chest,
  rocket: Rocket, planet: Planet, crater: Crater, dome: Dome, crystals: Crystals, satellite: Satellite,
  pencil: Pencil, paintpot: PaintPot, easel: Easel, drum: Drum, piano: Piano, puddle: Puddle,
  castle: Castle, tower: Tower, books: Books, blocks: Blocks, fountain: Fountain, globe: Globe,
  volcano: Volcano, nest: Nest, fossil: Fossil, fern: Fern, palm: Palm,
  shop: Shop, bus: Bus, hospital: Hospital, firestation: FireStation, trafficlight: TrafficLight, slide: Slide,
};

/** Every object in the world squashes and says its name when tapped. */
export function Prop({ def, onTap }: { def: PropDef; onTap: (def: PropDef) => void }) {
  const Kind = kinds[def.kind];
  const body = useRef<Group>(null);
  const wobble = useRef(0);
  useFrame((_, dt) => {
    if (wobble.current <= 0) return;
    wobble.current = Math.max(0, wobble.current - Math.min(dt, 0.05) * 1.6);
    const k = Math.sin(wobble.current * 18) * wobble.current * 0.14;
    body.current!.scale.set(1 + k, 1 - k, 1 + k);
  });
  return (
    <group position={[def.x, 0, def.z]} rotation={[0, def.turn ?? 0, 0]} scale={def.scale ?? 1}
      onClick={(e) => { e.stopPropagation(); wobble.current = 1; onTap(def); }}>
      <group ref={body}><Kind color={def.color} /></group>
    </group>
  );
}

const skyBands = ['#F2647C', '#FF9A4D', '#FFD057', '#5CC9B0', '#75A8F7', '#B58AE8'];
const Rainbow = () => <group position={[-4, -3, -38]}>
  {skyBands.map((c, i) => <mesh key={c}><torusGeometry args={[27 - i * 1.3, 0.72, 8, 56, Math.PI]} /><meshBasicMaterial color={c} fog={false} /></mesh>)}
</group>;

function Clouds() {
  const all = useRef<Group>(null);
  useFrame((_, dt) => { all.current!.children.forEach((c) => { c.position.x += Math.min(dt, 0.05) * 0.35; if (c.position.x > 40) c.position.x = -40; }); });
  return <group ref={all}>
    {([[-26, 11, -30], [-6, 15, -34], [16, 12, -28], [32, 9, -22], [-34, 7, -14]] as V3[]).map((at) => <group key={at[0]} position={at}>
      <P g={blob} c="#FFFFFF" s={[2.6, 1.3, 1.4]} shade={false} /><P g={blob} c="#FFFFFF" at={[2, -0.2, 0]} s={[1.6, 0.9, 1]} shade={false} /><P g={blob} c="#FFFFFF" at={[-2, -0.3, 0]} s={[1.5, 0.8, 1]} shade={false} />
    </group>)}
  </group>;
}

function Stars() {
  const at = useMemo(() => new Float32Array(Array.from({ length: 260 }, (_, i) => {
    const a = i * 2.39996;
    const y = 6 + ((i * 7) % 40);
    return [Math.cos(a) * 60, y, Math.sin(a) * 60];
  }).flat()), []);
  return <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[at, 3]} /></bufferGeometry><pointsMaterial color="#FFF6D8" size={3.2} sizeAttenuation={false} fog={false} /></points>;
}

function Bubbles() {
  const all = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => { t.current += Math.min(dt, 0.05); all.current!.children.forEach((b, i) => { b.position.y = (t.current * (0.7 + (i % 4) * 0.2) + i * 1.7) % 13; }); });
  return <group ref={all}>
    {Array.from({ length: 22 }, (_, i) => <mesh key={i} geometry={sphere} position={[Math.cos(i * 2.4) * (4 + (i % 6) * 2.6), 0, Math.sin(i * 2.4) * (4 + (i % 6) * 2.6)]} scale={0.12 + (i % 3) * 0.07}>
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.45} depthWrite={false} />
    </mesh>)}
  </group>;
}

export function Backdrop({ kind }: { kind: WorldDef['backdrop'] }) {
  if (kind === 'stars') return <Stars />;
  if (kind === 'bubbles') return <Bubbles />;
  return <><Rainbow /><Clouds /></>;
}

function Carrot() {
  return <>
    <P g={cone} c="#FF8A3D" s={[0.27, 1, 0.27]} r={[Math.PI, 0, 0]} />
    <P g={sphere} c="#FF8A3D" at={[0, 0.48, 0]} s={[0.27, 0.13, 0.27]} />
    {[-0.4, 0, 0.4].map((z) => <P key={z} g={cone} c="#4DAF5B" at={[-z * 0.35, 0.78, 0]} s={[0.09, 0.5, 0.09]} r={[0, 0, z]} />)}
  </>;
}

/** Things without their own model stand in the world as their drawing. */
function Drawing({ id }: { id: string }) {
  const [map, setMap] = useState<Texture | null>(null);
  useEffect(() => {
    let gone = false;
    let made: Texture | undefined;
    void svgImage(artSvg(id)).then((img) => {
      if (gone) return;
      made = new Texture(img);
      made.colorSpace = SRGBColorSpace;
      made.needsUpdate = true;
      setMap(made);
    });
    return () => { gone = true; made?.dispose(); };
  }, [id]);
  return map && <sprite scale={1.25} position={[0, 0.25, 0]}><spriteMaterial map={map} fog={false} /></sprite>;
}

/** A quest item, floating so it can be seen from afar. */
export function Item({ id }: { id: string }) {
  const body = useRef<Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => { t.current += Math.min(dt, 0.05); body.current!.position.y = 1 + Math.sin(t.current * 3) * 0.14; body.current!.rotation.y = t.current * 1.4; });
  return <>
    <P g={disc} c="#FFF2A8" at={[0, 0.07, 0]} s={0.95} shade={false} />
    <group ref={body} scale={1.25}>{id === 'carrot' ? <Carrot /> : <Drawing id={id} />}</group>
  </>;
}
