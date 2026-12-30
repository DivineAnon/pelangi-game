import type { Vec2 } from './types.ts';

export interface Obstacle extends Vec2 { r: number }

export const BODY_RADIUS = 0.55;

/** Moves along `dir` (unit vector), slides around round obstacles and stays inside the island. */
export function moveOnIsland(pos: Vec2, dir: Vec2, dist: number, obstacles: Obstacle[], islandRadius: number): Vec2 {
  let x = pos.x + dir.x * dist;
  let z = pos.z + dir.z * dist;
  for (const o of obstacles) {
    const min = o.r + BODY_RADIUS;
    let nx = x - o.x;
    let nz = z - o.z;
    const d = Math.hypot(nx, nz);
    if (d >= min) continue;
    if (d < 1e-6) { nx = -dir.x; nz = -dir.z; } else { nx /= d; nz /= d; }
    x = o.x + nx * min;
    z = o.z + nz * min;
    // Heading straight in would stall; step sideways, to the side that is already closer to the way round.
    if (dir.x * nx + dir.z * nz < -0.3) {
      const side = dir.z * nx - dir.x * nz >= 0 ? 1 : -1;
      x -= nz * side * dist * 0.8;
      z += nx * side * dist * 0.8;
    }
  }
  const fromCentre = Math.hypot(x, z);
  if (fromCentre > islandRadius) { x *= islandRadius / fromCentre; z *= islandRadius / fromCentre; }
  return { x, z };
}
