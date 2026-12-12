import { H, PI, pick, Rng, seeded } from '../math';
import { Atelier, brass, group, ink, ivory, loose, Paint, Root, tint, wood } from './atelier';
import { Stage } from './stage';
import { chimneySmoke, cypress, lake, mountains, sky } from './valley';

export const walls = ['#e9b474', '#cf7b59', '#dcc49c', '#fae2ad', '#e9a47e', '#b68e64', '#edcd8b', '#b56641'];
export const tiles = ['#824035', '#a6482d', '#854535', '#b65a3a', '#7f3830'];
export const grey = '#716a61';
export function roof(
  a: Atelier,
  g: Root,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  rise: number,
  c: Paint,
  detailed = false,
) {
  const half = w * 0.53;
  const angle = Math.atan2(rise, half);
  const L = Math.hypot(half, rise);
  for (const sign of [-1, 1]) {
    const p = group(g, x + (sign * half) / 2, y + rise / 2, z);
    p.rotation.z = -sign * angle;
    a.box(p, 0, 0, 0, L + 0.03, 0.15, d + 0.38, c);
    if (detailed) {
      const N = Math.ceil(d / 0.19);
      for (let j = 0; j <= N; j++) {
        const rz = -d / 2 + (j * d) / N;
        a.cyl(p, 0, 0.07, rz, 0.054, L + 0.05, c, 7).rotation.z = H;
      }
      for (let j = 0; j < L / 0.31; j++) {
        a.box(p, -L / 2 + 0.31 * j, 0.081, 0, 0.012, 0.014, d + 0.38, 0x552921);
      }
    }
  }
  a.cyl(g, x, y + rise + 0.08, z, 0.112, d + 0.43, c, 9).rotation.x = H;
}
export function distantHouse(s: Stage, g: Root, x: number, y: number, z: number, r: Rng, scale = 1) {
  const a = s.a,
    p = group(g, x, y, z, r(-0.34, 0.34));
  p.scale.setScalar(scale);
  const w = r(3.2, 6),
    d = r(3.3, 5.2),
    n = Math.floor(r(1.25, 4)),
    h = 2.53 * n + 0.55;
  const c = pick(r, walls),
    tile = pick(r, tiles);
  a.box(p, 0, h / 2, 0, w, h, d, c);
  a.box(p, 0, h - 0.23, 0, w + 0.18, 0.17, d + 0.18, tint(c, 0.73));
  const rise = r(0.8, 1.53);
  if (r() > 0.44) {
    roof(a, p, 0, h, 0, w, d, rise, tile);
    a.cut(
      p,
      [
        [-w / 2, 0],
        [0, rise],
        [w / 2, 0],
      ],
      -d / 2,
      d,
      c,
    ).position.y = h;
  } else {
    a.box(p, 0, h + 0.17, 0, w + 0.35, 0.36, d + 0.35, tile);
    a.box(p, 0, h + 0.59, 0, w * 0.89, 0.48, d * 0.89, tile);
  }
  a.box(p, w * 0.31, h + rise * 0.8, -0.4, 0.51, 1.82, 0.53, c);
  a.box(p, w * 0.31, h + rise * 0.8 + 0.9, -0.4, 0.64, 0.14, 0.67, tile);
  for (let f = 0; f < n; f++)
    for (let j = -1; j < 2; j++) {
      const X = j * w * 0.296,
        Y = f * 2.53 + 1.63;
      const glow = s.palette.night && r() > 0.73;
      const col = glow ? a.light(0xffbe6e) : 0x343d3a;
      a.box(p, X, Y, d / 2 + 0.03, 0.71, 1.32, 0.08, col);
      if (Math.abs(x) > 8) a.box(p, -Math.sign(x) * (w * 0.5 + 0.03), Y, j * d * 0.31, 0.08, 1.26, 0.68, col);
    }
}
export function bellTower(s: Stage, g: Root, x: number, y: number, z: number, h = 18) {
  const a = s.a,
    p = group(g, x, y, z, 0.23);
  p.scale.setScalar(h / 18);
  const base = 0xe0b17e,
    trim = 0xf5c990;
  a.box(p, 0, 6.6, 0, 2.81, 13.2, 2.81, base);
  for (let i = 0; i < 4; i++) {
    const side = group(p, 0, 0, 0, i * H);
    for (const k of [-1, 1]) a.box(side, 1.29 * k, 6.6, 1.41, 0.2, 13, 0.1, trim);
    for (let j = 0; j < 3; j++) a.box(side, 0, 3 + j * 2.1, 1.412, 0.31, 0.89, 0.06, 0x473b3c);
    const f = a.cyl(side, 0, 9.8, 1.431, 0.921, 0.09, 0x644327, 24);
    f.rotation.x = H;
    a.cyl(side, 0, 9.8, 1.487, 0.815, 0.1, s.palette.night ? a.light(0xffbe64) : ivory, 24).rotation.x = H;
    a.bar(side, [0, 9.8, 1.552], [0.27, 10.32, 1.552], 0.076, 0.05, ink);
    a.bar(side, [0, 9.8, 1.552], [-0.44, 9.71, 1.552], 0.105, 0.05, ink);
    a.box(side, 0, 12.41, 1.417, 1.34, 1.73, 0.11, 0x43332a);
    a.cyl(side, 0, 13.11, 1.418, 0.672, 0.11, 0x43332a, 18).rotation.x = H;
    for (const k of [-1, 1]) a.box(side, 0.82 * k, 12.72, 1.48, 0.21, 2.4, 0.17, trim);
  }
  a.box(p, 0, 13.79, 0, 2.8, 1.25, 2.8, base);
  for (const y of [2.4, 8.35, 11.02, 11.36, 14.18, 14.51]) a.box(p, 0, y, 0, 3.19, 0.25, 3.19, trim);
  a.cyl(p, 0, 15.92, 0, 0.19, 2.51, 0x435857, 4, 2.38).rotation.y = PI / 4;
  a.ball(p, 0, 17.26, 0, 0.25, 0.25, 0.25, brass);
  a.box(p, 0, 17.84, 0, 0.083, 1.36, 0.083, 0x433e37);
  a.box(p, 0, 18, 0, 0.83, 0.088, 0.088, 0x433e37);
}
export function skiff(s: Stage, p: Root, x: number, y: number, z: number, ry: number, scale = 1, sail = false) {
  const a = s.a,
    g = loose(group(p, x, y, z, ry));
  g.scale.setScalar(scale);
  a.loft(
    g,
    [
      [-0.27, 0.2, 1.46],
      [0.04, 0.59, 1.98],
      [0.35, 0.71, 2.21],
      [0.41, 0.72, 2.25],
    ],
    0x693526,
    16,
  );
  a.loft(
    g,
    [
      [0.28, 0.701, 2.2],
      [0.39, 0.74, 2.28],
    ],
    0xefca8a,
    16,
  );
  a.oval(g, 0, 0.41, 0, 0.65, 0.036, 2.16, 0x3c2b26);
  for (const m of [-1, 0, 1]) a.box(g, 0, 0.483, m, m ? 1.19 : 1.42, 0.09, 0.21, 0xac683f);
  if (sail) {
    a.cyl(g, 0, 2.75, 0.33, 0.041, 4.87, 0x754324, 8, 0.072);
    const wing = group(g, 0, 0.79, 0.33, -H);
    a.cut(
      wing,
      [
        [0.06, 0.02],
        [0.06, 4.28],
        [2.28, 0.32],
      ],
      0,
      0.056,
      0xffd69a,
    );
    a.cut(
      wing,
      [
        [-0.06, 0.24],
        [-0.06, 3.52],
        [-1.67, 0.75],
      ],
      0,
      0.049,
      0xb55131,
    );
    a.beam(wing, [0, 0, 0], [2.3, 0.28, 0], 0.039, 0x734131);
  }
  s.tick((t) => {
    g.position.y = y + 0.06 * Math.sin(t * 1.63 + x);
    g.rotation.z = Math.sin(t + z) * 0.043;
  });
}
export function steamer(s: Stage, g: Root, x: number, y: number, z: number, ry = 0) {
  const a = s.a,
    p = group(g, x, y, z, ry);
  a.loft(
    p,
    [
      [-0.58, 4.6, 1.1],
      [0.12, 6.81, 1.57],
      [1.45, 7.63, 1.71],
    ],
    0x1d2b37,
    22,
  );
  a.loft(
    p,
    [
      [1.31, 7.69, 1.73],
      [1.55, 7.81, 1.78],
    ],
    ivory,
    22,
  );
  a.box(p, 0, 2.04, 0, 9.6, 1.3, 2.41, ivory);
  a.box(p, -0.63, 3.06, 0, 7.43, 1.22, 2.17, 0xe3caa3);
  for (const k of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const col = s.palette.night ? a.light(0xffba70) : ink;
      a.box(p, (i - 5) * 0.8, 2.17, k * 1.21, 0.52, 0.62, 0.06, col);
      if (i < 8) a.box(p, (i - 4.1) * 0.86, 3.13, k * 1.09, 0.61, 0.56, 0.05, col);
    }
  a.box(p, 0, 2.71, 0, 10.04, 0.15, 3.28, 0xb8734e);
  a.box(p, -0.63, 3.72, 0, 7.9, 0.13, 2.51, 0x975236);
  a.cyl(p, 0.6, 4.71, 0, 0.48, 2.18, 0x983821, 13);
  a.cyl(p, 0.6, 5.71, 0, 0.49, 0.59, ink, 13);
  a.cyl(p, -2.14, 4.56, 0, 0.047, 3.72, wood, 7);
  a.box(p, -1.69, 6.12, 0, 0.87, 0.48, 0.082, 0xc8482b);
  chimneySmoke(s, p, 0.61, 6, 0, 1.6, true);
}
export function town(s: Stage, g: Root, x: number, y: number, z: number, angle = 0, scale = 1) {
  const a = s.a,
    r = seeded(88);
  const p = group(g, x, y, z, angle);
  p.scale.setScalar(scale);
  a.box(p, 0, -1.4, -12, 56, 4.55, 27, 0x6a6261);
  a.box(p, 0, 0.77, -0.32, 56, 0.19, 4.6, 0xc1ac8d);
  for (let i = 0; i < 5; i++) {
    a.box(p, 0, -2.45 + i * 1.4, -7 - i * 4, 58, 8, 7.9, 0x465241);
    for (let j = -5; j <= 5; j++) {
      if (j === 0 && i === 1) continue;
      const X = 5 * j + r(-0.55, 0.55),
        Z = -3 - i * 4.5;
      distantHouse(s, p, X, 0.68 + i * 1.48, Z, r, 0.83);
      if (r() > 0.72) cypress(a, p, X - 2, 0.8 + i * 1.48, Z + 1, r(6, 9), r);
    }
  }
  bellTower(s, p, 0.18, 2.11, -7.2, 22);
  for (let i = 0; i < 19; i++) cypress(a, p, r(-31, 30), 7.15, r(-30, -19), r(7, 13), r);
  for (let i = 0; i < 7; i++) cypress(a, p, -24 + 8 * i, 0.8, -0.09, r(3.8, 6.2), r);
  if (s.id !== 'return') chimneySmoke(s, p, 14, 13, -16, 3, true);
}
export function background(s: Stage, level: number, withWater = true) {
  sky(s);
  mountains(s, level);
  if (withWater) lake(s, level);
}
