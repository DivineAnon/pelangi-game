'use client';
import type { Look } from '@pelangi/content';
import { Canvas, useThree } from '@react-three/fiber';
import { Critter } from './Critter';
import { toon } from './toon';
import { WebGLGuard } from './WebGLGuard';

/** The friends on a grassy hill, used behind the welcome and avatar screens. */
export function CritterStage({ looks, wearing }: { looks: Look[]; wearing?: string | null }) {
  const alone = looks.length === 1;
  return (
    <div className="absolute inset-0" aria-hidden>
      <WebGLGuard>
        <Canvas flat shadows="percentage" dpr={[1, 1.75]} camera={{ fov: 32, position: [0, 2.4, 13] }}
          onCreated={({ camera }) => camera.lookAt(0, 1.4, 0)}>
          <hemisphereLight args={['#ffffff', '#e9dfc8', 1.9]} />
          <directionalLight position={[4, 8, 7]} intensity={1.7} castShadow shadow-mapSize={1024} shadow-camera-left={-7} shadow-camera-right={7} />
          <Row looks={looks} alone={alone} wearing={wearing} />
          <mesh material={toon('#8ED66B')} position={[0, -9.95, 0]} scale={[22, 10, 9]} receiveShadow><sphereGeometry args={[1, 96, 64]} /></mesh>
        </Canvas>
      </WebGLGuard>
    </div>
  );
}

function Row({ looks, alone, wearing }: { looks: Look[]; alone: boolean; wearing?: string | null }) {
  const width = useThree((s) => s.viewport.width);
  const size = alone ? 1.35 : Math.min(0.8, width / (looks.length * 1.75));
  return looks.map((look, i) => {
    const x = (i - (looks.length - 1) / 2) * 1.6 * size;
    return <group key={look.fur} position={[x, -x * x * 0.018, alone ? 1.5 : Math.abs(x) * -0.12]} rotation={[0, -x * 0.09, 0]} scale={size}><Critter look={look} wearing={wearing} /></group>;
  });
}
