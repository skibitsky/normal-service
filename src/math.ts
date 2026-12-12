import { MathUtils, Vector3 } from 'three';
export type XYZ = [number, number, number];
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const vec = (p: XYZ) => V(...p);
export const { clamp, lerp, degToRad, damp } = MathUtils;
export const TAU = Math.PI * 2,
  PI = Math.PI,
  H = PI / 2;
export const sat = (n: number) => clamp(n, 0, 1);
export const ease = (n: number) => {
  const a = sat(n);
  return a * a * (3 - 2 * a);
};
export function seeded(seed: number) {
  return function random(min = 0, max = 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + (seed / 4294967296) * (max - min);
  };
}
export type Rng = ReturnType<typeof seeded>;
export const pick = <T>(random: Rng, arr: readonly T[]) => arr[Math.floor(random(0, arr.length))];
export const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
