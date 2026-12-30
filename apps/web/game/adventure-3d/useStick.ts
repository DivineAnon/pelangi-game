'use client';
import type { Vec2 } from '@pelangi/game-core';
import { useEffect, useRef } from 'react';

const KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

/** One shared direction, written by the keyboard here and by the on-screen joystick. */
export function useStick() {
  const stick = useRef<Vec2>({ x: 0, z: 0 });
  useEffect(() => {
    const held = new Set<string>();
    const apply = () => {
      let x = 0;
      let z = 0;
      for (const k of held) { x += KEYS[k]![0]; z += KEYS[k]![1]; }
      const len = Math.hypot(x, z) || 1;
      stick.current = { x: x / len, z: z / len };
    };
    const down = (e: KeyboardEvent) => { if (KEYS[e.code]) { e.preventDefault(); held.add(e.code); apply(); } };
    const up = (e: KeyboardEvent) => { if (held.delete(e.code)) apply(); };
    const clear = () => { held.clear(); apply(); };
    addEventListener('keydown', down);
    addEventListener('keyup', up);
    addEventListener('blur', clear);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); };
  }, []);
  return stick;
}
