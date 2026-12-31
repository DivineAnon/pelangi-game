'use client';
import type { Vec2 } from '@pelangi/game-core';
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { unlockAudio } from '@/services/audio';

const REACH = 44;

/** Touch screens only; a mouse uses tap-to-move or the arrow keys. */
export function Joystick({ stick }: { stick: RefObject<Vec2> }) {
  const knob = useRef<HTMLDivElement>(null);
  const set = (x: number, y: number) => {
    knob.current!.style.transform = `translate(${x}px, ${y}px)`;
    stick.current = { x: x / REACH, z: y / REACH };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left - b.width / 2;
    const y = e.clientY - b.top - b.height / 2;
    const k = Math.min(1, REACH / (Math.hypot(x, y) || 1));
    set(x * k, y * k);
  };
  const stop = () => { if (knob.current) set(0, 0); };
  useEffect(() => () => { stick.current = { x: 0, z: 0 }; }, [stick]);
  return (
    <div
      aria-hidden data-testid="joystick" className="hidden size-36 touch-none place-items-center rounded-full border-4 border-white bg-white/45 pointer-coarse:grid"
      onPointerDown={(e) => { unlockAudio(); e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
    ><div ref={knob} className="size-16 rounded-full bg-sunny shadow-[0_5px_0_#d98a1c]" /></div>
  );
}
