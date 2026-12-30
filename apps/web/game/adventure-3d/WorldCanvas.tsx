'use client';
import { worldObstacles, type Look, type NpcDef, type PropDef, type WorldDef } from '@pelangi/content';
import { moveOnIsland, type Vec2 } from '@pelangi/game-core';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Vector3, type Group } from 'three';
import { Critter, type Motion } from './Critter';
import { Backdrop, Item, Prop } from './Props';
import { cone, disc, flat, toon, tube } from './toon';
import { WebGLGuard } from './WebGLGuard';

const SPEED = 5.4;
const TALK_DISTANCE = 2.7;
const PICK_DISTANCE = 1.4;

export interface WorldCanvasProps {
  world: WorldDef;
  look: Look;
  wearing: string | null;
  /** Joystick or keys, each axis from -1 to 1. Read every frame, so it is a ref and not state. */
  stick: RefObject<Vec2>;
  /** Objects still to be found. */
  spots: { index: number; at: Vec2 }[];
  item: string;
  /** NPC with something to say; gets the bouncing arrow. */
  callingNpc: string | null;
  /** The NPC the child is talking to. Stops movement and moves the camera closer. */
  talkingTo: string | null;
  happy: boolean;
  paused: boolean;
  onNear: (npcId: string | null) => void;
  onTalk: (npcId: string) => void;
  onPick: (index: number) => void;
  onProp: (def: PropDef) => void;
}

const turnTo = (from: number, to: number, k: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;

function Npc({ def, player, calling, happy, onTap }: { def: NpcDef; player: RefObject<Vec2>; calling: boolean; happy: boolean; onTap: () => void }) {
  const body = useRef<Group>(null);
  const arrow = useRef<Group>(null);
  const t = useRef(0);
  const motion = useRef<Motion>({ walking: false, happy });
  useEffect(() => { motion.current.happy = happy; }, [happy]);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.05);
    const dx = player.current.x - def.x;
    const dz = player.current.z - def.z;
    const facing = Math.hypot(dx, dz) < 7 ? Math.atan2(dx, dz) : def.turn ?? 0;
    body.current!.rotation.y = turnTo(body.current!.rotation.y, facing, 0.1);
    if (arrow.current) arrow.current.position.y = 3.5 + Math.abs(Math.sin(t.current * 3.4)) * 0.4;
  });
  return (
    <group position={[def.x, 0, def.z]} onClick={(e) => { e.stopPropagation(); onTap(); }}>
      <group ref={body}><Critter look={def.look} motion={motion} /></group>
      {/* A generous invisible target for small fingers. */}
      <mesh position={[0, 1.4, 0]} geometry={tube} scale={[1.3, 3, 1.3]}><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      {calling && <group ref={arrow}><mesh geometry={cone} material={toon('#FFC93C')} rotation={[Math.PI, 0, 0]} scale={[0.36, 0.65, 0.36]} /></group>}
    </group>
  );
}

function Path({ from, to, color }: { from: Vec2; to: Vec2; color: string }) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  return (
    <mesh position={[(from.x + to.x) / 2, 0.015, (from.z + to.z) / 2]} rotation={[-Math.PI / 2, 0, Math.atan2(dx, dz)]} material={toon(color)} receiveShadow>
      <planeGeometry args={[1.9, Math.hypot(dx, dz)]} />
    </mesh>
  );
}

function Scene(p: WorldCanvasProps) {
  const { world } = p;
  const obstacles = useMemo(() => worldObstacles(world), [world]);
  const player = useRef<Vec2>({ ...world.spawn });
  const body = useRef<Group>(null);
  const pointer = useRef<Group>(null);
  const flag = useRef<Group>(null);
  const goal = useRef<{ at: Vec2; npc?: string; best: number; stuck: number } | null>(null);
  const near = useRef<string | null>(null);
  const picked = useRef(new Set<number>());
  const motion = useRef<Motion>({ walking: false, happy: false });
  const look = useRef(new Vector3(world.spawn.x, 1, world.spawn.z - 6));
  const aim = useRef(new Vector3());
  const t = useRef(0);
  const { camera, size } = useThree();

  useEffect(() => { motion.current.happy = p.happy; }, [p.happy]);
  useEffect(() => { if (p.talkingTo) goal.current = null; }, [p.talkingTo]);
  useEffect(() => { picked.current.clear(); }, [p.item]); // the next quest numbers its spots from 0 again

  const walkTo = (at: Vec2, npc?: string) => { if (!p.talkingTo) goal.current = { at: { x: at.x, z: at.z }, npc, best: Infinity, stuck: 0 }; };
  const onGround = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); walkTo(e.point); };

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    t.current += dt;
    const pos = player.current;

    // Where to walk: the stick wins over a tapped target.
    let dir: Vec2 | null = null;
    let speed = 1;
    const stick = p.stick.current;
    const push = Math.hypot(stick.x, stick.z);
    if (!p.talkingTo && push > 0.15) {
      goal.current = null;
      dir = { x: stick.x / push, z: stick.z / push };
      speed = Math.min(1, push);
    } else if (!p.talkingTo && goal.current) {
      const g = goal.current;
      const dx = g.at.x - pos.x;
      const dz = g.at.z - pos.z;
      const d = Math.hypot(dx, dz);
      if (d < g.best - 0.02) { g.best = d; g.stuck = 0; } else g.stuck += dt;
      if (g.npc && d < TALK_DISTANCE - 0.3) { goal.current = null; p.onTalk(g.npc); }
      else if (d < 0.15 || g.stuck > 1.6) goal.current = null; // reached, or it is inside something solid
      else dir = { x: dx / d, z: dz / d };
    }
    if (dir) {
      player.current = moveOnIsland(pos, dir, SPEED * speed * dt, obstacles, world.radius);
      body.current!.rotation.y = turnTo(body.current!.rotation.y, Math.atan2(dir.x, dir.z), 0.22);
    }
    motion.current.walking = !!dir;
    const me = player.current;
    body.current!.position.set(me.x, 0, me.z);
    if (process.env.NODE_ENV !== 'production') Object.assign(window, { __player: me }); // lets the e2e test steer

    flag.current!.visible = !!goal.current && !goal.current.npc;
    if (goal.current) flag.current!.position.set(goal.current.at.x, 0.04, goal.current.at.z);

    const npc = world.npcs.find((n) => Math.hypot(n.x - me.x, n.z - me.z) < TALK_DISTANCE) ?? null;
    if ((npc?.id ?? null) !== near.current) { near.current = npc?.id ?? null; p.onNear(near.current); }
    const partner = world.npcs.find((n) => n.id === p.talkingTo);
    if (partner) body.current!.rotation.y = turnTo(body.current!.rotation.y, Math.atan2(partner.x - me.x, partner.z - me.z), 0.14);

    for (const s of p.spots) {
      if (!picked.current.has(s.index) && Math.hypot(s.at.x - me.x, s.at.z - me.z) < PICK_DISTANCE) { picked.current.add(s.index); p.onPick(s.index); }
    }

    // The yellow arrow at the child's feet points to the nearest thing to do.
    const targets = p.spots.length ? p.spots.map((s) => s.at) : world.npcs.filter((n) => n.id === p.callingNpc);
    let best: Vec2 | null = null;
    let bestD = Infinity;
    for (const q of targets) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < bestD) { bestD = d; best = q; } }
    pointer.current!.visible = !!best && bestD > 2.8 && !p.talkingTo;
    if (best) {
      pointer.current!.position.set(me.x, 0.35, me.z);
      pointer.current!.rotation.y = Math.atan2(best.x - me.x, best.z - me.z);
      pointer.current!.children[0]!.position.z = 1.9 + Math.sin(t.current * 5) * 0.14;
    }

    // Camera: always looks north, further away on tall screens, closer in a conversation.
    const tall = size.width < size.height;
    const k = 1 - Math.exp(-dt * (partner ? 3 : 4));
    const cx = partner ? (me.x + partner.x) / 2 : me.x;
    const cz = partner ? (me.z + partner.z) / 2 : me.z;
    let back: Vec2 = { x: 0, z: 1 };
    if (partner) {
      // Step to the side of the pair, so the child's own character does not hide the friend.
      const dx = partner.x - me.x;
      const dz = partner.z - me.z;
      const side = (dx < 0 ? -1 : 1) / (Math.hypot(dx, dz) || 1);
      const bx = -dz * side * 0.85;
      const bz = dx * side * 0.85 + 0.5;
      const len = Math.hypot(bx, bz) || 1;
      back = { x: bx / len, z: bz / len };
    }
    const far = (tall ? 14.5 : 11) * (partner ? 0.62 : 1);
    camera.position.lerp(aim.current.set(cx + back.x * far, partner ? far * 0.42 + 0.6 : tall ? 11.6 : 8, cz + back.z * far), k);
    look.current.lerp(aim.current.set(cx, partner ? 0.9 : 1.3, cz - (partner ? 0 : 1.2)), k);
    camera.lookAt(look.current);
  });

  return (
    <>
      <fog attach="fog" args={[world.colors.fog, 34, 78]} />
      <hemisphereLight args={['#ffffff', '#e9dfc8', 1.9]} />
      <directionalLight position={[10, 20, 12]} intensity={1.7} castShadow shadow-mapSize={1024} shadow-bias={-0.0006} shadow-normalBias={0.04}
        shadow-camera-left={-23} shadow-camera-right={23} shadow-camera-top={23} shadow-camera-bottom={-23} shadow-camera-far={60} />
      <Backdrop kind={world.backdrop} />

      <mesh geometry={disc} material={toon(world.colors.water)} position={[0, -1.3, 0]} scale={110} />
      <mesh geometry={tube} material={toon(world.colors.edge)} position={[0, -0.86, 0]} scale={[world.radius + 2.6, 1.5, world.radius + 2.6]} receiveShadow />
      <mesh geometry={disc} material={toon(world.colors.grass)} scale={world.radius + 1.6} onClick={onGround} receiveShadow />
      <mesh geometry={disc} material={toon(world.colors.path)} position={[0, 0.02, 0]} scale={3.6} receiveShadow />
      {world.paths.map((path, i) => <Path key={i} {...path} color={world.colors.path} />)}

      {world.props.map((def, i) => <Prop key={i} def={def} onTap={(d) => { p.onProp(d); walkTo(d); }} />)}
      {world.npcs.map((n) => (
        <Npc key={n.id} def={n} player={player} calling={p.callingNpc === n.id} happy={p.happy} onTap={() => walkTo(n, n.id)} />
      ))}
      {p.spots.map((s) => (
        <group key={s.index} position={[s.at.x, 0, s.at.z]} onClick={(e) => { e.stopPropagation(); walkTo(s.at); }}><Item id={p.item} /></group>
      ))}

      <group ref={body} position={[world.spawn.x, 0, world.spawn.z]} rotation={[0, Math.PI * 0.85, 0]}><Critter look={p.look} motion={motion} wearing={p.wearing} /></group>
      <group ref={pointer} visible={false}><mesh geometry={cone} material={flat('#FFC93C')} rotation={[Math.PI / 2, 0, 0]} scale={[0.42, 0.85, 0.14]} /></group>
      <group ref={flag} visible={false}><mesh geometry={disc} material={flat('#FFFFFF')} scale={0.4} /></group>
    </>
  );
}

export function WorldCanvas(p: WorldCanvasProps) {
  const { spawn } = p.world;
  return (
    <WebGLGuard>
      <Canvas flat shadows="percentage" dpr={[1, 1.75]} frameloop={p.paused ? 'never' : 'always'}
        camera={{ fov: 42, near: 0.5, far: 130, position: [spawn.x + 6, 20, spawn.z + 24] }} style={{ touchAction: 'none' }}>
        <Scene {...p} />
      </Canvas>
    </WebGLGuard>
  );
}
