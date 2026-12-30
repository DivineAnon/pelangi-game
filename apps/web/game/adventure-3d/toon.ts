import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Materials and shapes are shared across the whole world, which keeps phones fast. */
const ramp = new THREE.DataTexture(new Uint8Array([165, 215, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

function cached<T>(make: (key: string) => T) {
  const store = new Map<string, T>();
  return (key: string) => {
    let hit = store.get(key);
    if (!hit) store.set(key, (hit = make(key)));
    return hit;
  };
}

export const toon = cached((color) => new THREE.MeshToonMaterial({ color, gradientMap: ramp }));
export const flat = cached((color) => new THREE.MeshBasicMaterial({ color }));

export const sphere = new THREE.SphereGeometry(1, 32, 22);
export const blob = new THREE.IcosahedronGeometry(1, 3);
export const cone = new THREE.ConeGeometry(1, 1, 20);
export const roof = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
export const tube = new THREE.CylinderGeometry(1, 1, 1, 24);
export const disc = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
export const ring = new THREE.TorusGeometry(1, 0.28, 10, 28);
export const smile = new THREE.TorusGeometry(1, 0.2, 6, 14, Math.PI).rotateZ(Math.PI);
export const box = new RoundedBoxGeometry(1, 1, 1, 3, 0.08);
