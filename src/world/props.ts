import { H, PI, pick, seeded, TAU } from '../math';
import {
  Atelier,
  brass,
  group,
  ink,
  ivory,
  line,
  Paint,
  patina,
  print,
  Root,
  swallow,
  tint,
  vermilion,
} from './atelier';
import { Stage } from './stage';
export const oak = '#773e26',
  edge = '#4a2d24',
  nickel = '#acac95',
  iron = '#363b38',
  teal = '#305555',
  plaster = '#ecc998';
export const stocks = ['#ecdaa7', '#daac68', '#c88452', '#f4e3bf', '#dca676', '#b4814c'];
export const covers = ['#633131', '#31524c', '#4f2821', '#d8be8c', '#955431', '#aa4829', '#ae8b61', '#1d3740'];
export function knobs(a: Atelier, g: Root, x: number, y: number, z: number, r = 0.036, c: Paint = ink) {
  a.cyl(g, x, y, z, r * 1.25, 0.017, brass, 16).rotation.x = H;
  a.cyl(g, x, y, z + 0.024, r, 0.054, c, 14).rotation.x = H;
  const b = a.box(g, x, y + r * 0.48, z + 0.052, r * 0.145, r * 0.61, 0.002, ivory);
  b.rotation.z = Math.sin(x * 5);
}
export function desk(
  a: Atelier,
  p: Root,
  x: number,
  z: number,
  w: number,
  d: number,
  h = 0.84,
  ry = 0,
  drawers = 0,
  col: Paint = oak,
) {
  const g = group(p, x, 0, z, ry);
  a.box(g, 0, h - 0.053, 0, w, 0.102, d, col);
  a.box(g, 0, h - 0.104, 0, w - 0.048, 0.033, d - 0.05, edge);
  a.box(g, 0, h - 0.149, 0, w - 0.13, 0.12, d - 0.123, col);
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      const X = k * (w / 2 - 0.121),
        Z = j * (d / 2 - 0.12);
      a.box(g, X, (h - 0.105) * 0.5, Z, 0.09, h - 0.105, 0.09, col);
      a.box(g, X, 0.065, Z, 0.105, 0.1, 0.105, edge);
      a.box(g, X, h - 0.216, Z, 0.115, 0.07, 0.115, edge);
    }
    a.box(g, k * (w / 2 - 0.121), 0.194, 0, 0.065, 0.057, d - 0.158, col);
    if (k > 0 ? drawers > 0 : drawers > 1) {
      const X = k * (w / 2 - 0.447);
      a.box(g, X, (h - 0.05) / 2, 0, 0.68, h - 0.2, d - 0.179, edge);
      for (let j = 0; j < 3; j++) {
        const Y = 0.197 + (j * (h - 0.219)) / 3;
        a.box(g, X, Y, d / 2 - 0.074, 0.647, (h - 0.238) / 3, 0.058, col);
        a.box(g, X, Y, d / 2 - 0.038, 0.2, 0.04, 0.031, brass);
        a.box(g, X, Y + 0.015, d / 2 - 0.028, 0.22, 0.02, 0.031, 0x77522c);
      }
    }
  }
  a.stain(g, 0, 0, 0, w * 1.43, d * 1.64, 0.52);
  return g;
}
export function shelf(
  a: Atelier,
  p: Root,
  x: number,
  z: number,
  w: number,
  h: number,
  n: number,
  ry = 0,
  files = false,
) {
  const g = group(p, x, 0, z, ry),
    r = seeded(Math.round(1901 + h * 102 + x * 48));
  a.box(g, 0, h / 2, -0.234, w, h, 0.066, 0x392020);
  for (const k of [-1, 1]) a.box(g, k * (w / 2 - 0.062), h / 2, 0, 0.124, h, 0.5, oak);
  a.box(g, 0, h + 0.04, 0, w + 0.12, 0.114, 0.62, edge);
  a.box(g, 0, h + 0.106, 0, w + 0.06, 0.057, 0.55, oak);
  for (let i = 0; i < n; i++) {
    const y = 0.142 + (i * (h - 0.12)) / n;
    a.box(g, 0, y - 0.036, 0, w - 0.14, 0.072, 0.525, oak);
    if (files) {
      const slots = Math.max(2, Math.floor(w / 0.435)),
        unit = (w - 0.224) / slots;
      for (let j = 0; j < slots; j++) {
        const X = -w / 2 + 0.11 + unit * (j + 0.5),
          H = (h - 0.12) / n - 0.08,
          Z = r() > 0.9 ? 0.18 : r(-0.025, 0.009);
        a.box(g, X, y + H / 2, Z, unit - 0.019, H, 0.48, tint(oak, r(0.78, 1.3)));
        a.box(g, X, y + H * 0.61, Z + 0.248, unit * 0.68, 0.096, 0.018, brass);
        a.box(g, X, y + H * 0.61, Z + 0.259, unit * 0.557, 0.062, 0.007, pick(r, stocks));
        a.box(g, X, y + H * 0.286, Z + 0.264, unit * 0.35, 0.035, 0.064, brass);
      }
    } else {
      let X = -w / 2 + 0.135;
      while (X < w / 2 - 0.26) {
        const W = r(0.039, 0.124),
          D = r(0.19, 0.34),
          H = ((h - 0.12) / n) * r(0.49, 0.813);
        const b = group(g, X + W * 0.5, y, 0);
        if (X > w / 2 - 0.42 || r() > 0.97) b.rotation.z = -0.118;
        a.box(b, 0, H * 0.5, 0, W, H, D, pick(r, covers));
        a.box(b, 0, H * 0.76, D * 0.5, W * 0.75, 0.018, 0.012, brass);
        if (r() > 0.3) a.box(b, 0, H * 0.21, D * 0.5, W * 0.91, 0.011, 0.012, brass);
        X += W + 0.008;
        if (r() > 0.946) X += r(0.031, 0.28);
      }
    }
  }
  a.stain(g, 0, 0, 0, w * 1.61, 1.05);
  return g;
}
export function stool(a: Atelier, p: Root, x: number, z: number, ry = 0, back = false, col: Paint = oak) {
  const g = group(p, x, 0, z, ry);
  if (back) {
    a.box(g, 0, 0.48, 0, 0.49, 0.065, 0.48, col);
    a.box(g, 0, 0.959, -0.211, 0.488, 0.118, 0.053, col);
    for (let i = -2; i <= 2; i++) a.box(g, i * 0.065, 0.736, -0.211, 0.027, 0.41, 0.031, col);
  } else {
    a.cyl(g, 0, 0.486, 0, 0.256, 0.068, col, 17);
    a.ring(g, 0, 0.215, 0, 0.232, 0.023, edge, H);
  }
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const l = back ? 0.209 : 0.135;
      a.beam(g, [k * 0.191, 0, j * 0.199], [k * l, back && j < 0 ? 1.066 : 0.468, j * l], 0.038, col, 0.03);
    }
  a.stain(g, 0, 0, 0, 0.98, 0.91, 0.56);
  return g;
}
export function cup(a: Atelier, p: Root, x: number, y: number, z: number, c: Paint = ivory, r = 0.06) {
  const g = group(p, x, y, z);
  g.scale.setScalar(r / 0.06);
  a.cyl(g, 0, 0.068, 0, 0.06, 0.136, c, 18, 0.046);
  a.cyl(g, 0, 0.079, 0, 0.062, 0.024, teal, 18, 0.059);
  a.ring(g, 0, 0.135, 0, 0.057, 0.0055, ivory, H);
  a.cyl(g, 0, 0.136, 0, 0.053, 0.001, 0x2a1812, 20);
  a.ring(g, 0.064, 0.074, 0, 0.037, 0.01, c);
  a.stain(g, 0, 0, 0, 0.21, 0.21);
  return g;
}
export function moka(a: Atelier, p: Root, x: number, y: number, z: number) {
  const g = group(p, x, y, z);
  for (const [Y, R, B, D, C] of [
    [0.055, 0.065, 0.094, 0.11, 0x929691],
    [0.121, 0.064, 0.061, 0.03, 0x483a31],
    [0.187, 0.085, 0.061, 0.108, 0xc0c1a8],
    [0.25, 0.045, 0.086, 0.026, 0x948e76],
    [0.278, 0.022, 0.015, 0.04, 0x222120],
  ]) {
    a.cyl(g, 0, Y, 0, R, D, C, 8, B);
  }
  a.wire(
    g,
    [
      [0.064, 0.216, 0],
      [0.151, 0.214, 0],
      [0.136, 0.129, 0],
    ],
    0.016,
    ink,
    7,
  );
  a.beam(g, [-0.061, 0.171, 0], [-0.116, 0.229, 0], 0.024, nickel, 0.019);
}
export function paper(
  a: Atelier,
  p: Root,
  x: number,
  y: number,
  z: number,
  ry = 0.14,
  title = 'RADIO   SAN VERO',
  scale = 1,
) {
  const g = group(p, x, y + 0.002, z, ry);
  g.scale.setScalar(scale);
  const m = a.graphic('paper' + title, 256, 343, (c, w, h) => {
    c.fillStyle = '#eddbba';
    c.fillRect(0, 0, w, h);
    print(c, title, w / 2, 31, 20, ink);
    line(c, 17, 51, w - 17, 51, ink, 2);
    const r = seeded(88);
    for (let i = 0; i < 17; i++) line(c, 21, 71 + i * 13, r(135, 232), 71 + i * 13, '#685041', r(1, 3));
    c.strokeStyle = vermilion;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(181, 257, 39, 0, TAU);
    c.stroke();
    print(c, 'VISTO', 180, 256, 17, vermilion);
    patina(c, w, h, 520);
  });
  a.plane(g, 0, 0.001, 0, 0.257, 0.35, m, 0, -H);
  return g;
}
export function papers(a: Atelier, p: Root, x: number, y: number, z: number, ry = 0.05, height = 0.038) {
  const g = group(p, x, y, z, ry);
  for (let j = 0; j < 5; j++)
    a.box(g, 0, (height * (j + 0.5)) / 5, 0, 0.254, height / 5, 0.35, stocks[j], Math.cos(j * 2.7) * 0.09);
  paper(a, g, 0, height, 0, -0.055);
}
export function lamp(s: Stage, p: Root, x: number, y: number, z: number, ry = 0.09, glow = false) {
  const a = s.a,
    g = group(p, x, y, z, ry);
  a.cyl(g, 0, 0.026, 0, 0.122, 0.052, edge, 24, 0.145);
  a.cyl(g, 0, 0.057, 0, 0.071, 0.032, brass, 20, 0.112);
  a.wire(
    g,
    [
      [0, 0.07, 0],
      [0, 0.331, -0.123],
      [0, 0.543, -0.071],
      [0, 0.58, 0.087],
    ],
    0.019,
    brass,
  );
  a.box(g, 0, 0.587, 0.084, 0.389, 0.038, 0.03, brass);
  const head = group(g, 0, 0.572, 0.103);
  head.rotation.x = -0.3;
  a.cyl(head, 0, 0, 0, 0.081, 0.127, 0x286655, 14, 0.122).scale.x *= 1.73;
  a.cyl(head, 0, -0.063, 0, 0.125, 0.014, brass, 14).scale.x *= 1.73;
  a.oval(head, 0, -0.071, 0, 0.209, 0.029, 0.116, a.light(0xffdf8d), 14);
  a.halo(g, 0, 0.472, 0.114, 0.86, 0xffb94a, 0.39);
  if (glow) a.bulb(g, 0, 0.398, 0.182, 0xffc167, 1.14, 2.3);
  return g;
}
export function hanging(
  s: Stage,
  p: Root,
  x: number,
  y: number,
  z: number,
  length: number,
  light = false,
  color = teal,
) {
  const a = s.a,
    g = group(p, x, y, z);
  a.cyl(g, 0, length / 2 + 0.163, 0, 0.011, length - 0.12, ink, 7);
  a.cyl(g, 0, 0.141, 0, 0.047, 0.154, brass, 10);
  a.cyl(g, 0, 0.063, 0, 0.123, 0.142, color, 22, 0.323);
  a.cyl(g, 0, -0.006, 0, 0.327, 0.023, brass, 24);
  a.cyl(g, 0, -0.02, 0, 0.312, 0.014, a.light(0xffdf92), 24);
  a.oval(g, 0, -0.058, 0, 0.083, 0.101, 0.083, a.light(0xffefa4));
  a.halo(g, 0, -0.13, 0, 1.51, 0xffcf6e, 0.41);
  if (light) a.bulb(g, 0, -0.24, 0, 0xffbe6e, 4.6, 4.56);
}
export function clock(a: Atelier, p: Root, x: number, y: number, z: number, r: number, m: number, ry = 0) {
  const g = group(p, x, y, z, ry);
  g.scale.setScalar(r);
  a.cyl(g, 0, 0, 0, 1, 0.228, edge, 48).rotation.x = H;
  a.ring(g, 0, 0, 0.121, 0.92, 0.065, brass, 0, 0, 40);
  a.plane(
    g,
    0,
    0,
    0.143,
    1.758,
    1.758,
    a.graphic(
      'clock',
      512,
      512,
      (c) => {
        c.fillStyle = ivory;
        c.beginPath();
        c.arc(256, 256, 256, 0, TAU);
        c.fill();
        c.translate(256, 256);
        for (let j = 0; j < 60; j++) {
          c.rotate(TAU / 60);
          line(c, 0, -249, 0, j % 5 === 0 ? -214 : -238, ink, j % 5 === 0 ? 8 : 3);
        }
        for (let j = 0; j < 12; j++)
          print(c, String(j || 12), Math.sin((j * PI) / 6) * 175, -Math.cos((j * PI) / 6) * 174, 56);
        print(c, 'MILANO', 0, 62, 18, edge);
      },
      true,
      true,
    ),
  );
  for (const [v, h, w] of [
    [m / 720, 0.47, 0.064],
    [m / 60, 0.716, 0.036],
  ]) {
    const hand = group(g, 0, 0, 0.159);
    hand.rotation.z = -v * TAU;
    a.box(hand, 0, h / 2, 0, w, h, 0.021, ink);
  }
  a.cyl(g, 0, 0, 0.185, 0.061, 0.058, vermilion, 12).rotation.x = H;
  return g;
}
export function poster(
  a: Atelier,
  p: Root,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  id: 'tour' | 'mic' | 'ration' | 'milk' | 'order' | 'train',
  ry = 0,
) {
  const mat = a.graphic('poster' + id, 512, 727, (c, W, L) => {
    const rect = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const circle = (x: number, y: number, r: number, col: string) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    };
    const poly = (ps: [number, number][], col: string) => {
      c.fillStyle = col;
      c.beginPath();
      ps.forEach(([x, y]) => c.lineTo(x, y));
      c.fill();
    };
    rect(0, 0, W, L, ivory);
    if (id === 'tour') {
      rect(15, 15, 482, 692, '#2c6570');
      circle(316, 188, 121, '#e7954c');
      poly(
        [
          [15, 378],
          [64, 202],
          [113, 288],
          [165, 143],
          [270, 283],
          [310, 247],
          [377, 364],
          [497, 251],
          [497, 510],
          [15, 510],
        ],
        '#88aca1',
      );
      poly(
        [
          [15, 363],
          [99, 277],
          [168, 377],
          [250, 262],
          [365, 429],
          [497, 343],
          [497, 559],
          [15, 559],
        ],
        '#22505a',
      );
      rect(15, 449, 482, 121, '#579d9a');
      for (let j = 0; j < 12; j++) rect(66 + 137 * Math.cos(j), 457 + 8 * j, 256, 3, '#e6d197');
      poly(
        [
          [156, 461],
          [241, 291],
          [241, 438],
        ],
        ivory,
      );
      poly(
        [
          [256, 448],
          [256, 328],
          [309, 441],
        ],
        vermilion,
      );
      poly(
        [
          [131, 460],
          [330, 452],
          [291, 476],
          [161, 478],
        ],
        ink,
      );
      print(c, 'SAN VERO', 256, 613, 106, ivory);
      print(c, 'L A G O   E   M O N T A G N A', 256, 677, 28, ivory);
    } else if (id === 'mic') {
      rect(14, 14, 484, 698, vermilion);
      for (let i = 0; i < 7; i++)
        poly(
          [
            [438, 511],
            [-99, 213 - i * 77],
            [-140, 284 - i * 77],
          ],
          '#fbc579',
        );
      rect(10, 0, 492, 120, ink);
      print(c, 'LA VOSTRA VOCE', 256, 54, 67, ivory);
      for (let i = 0; i < 5; i++) {
        circle(332, 409, 203 - i * 26, i % 2 ? vermilion : ink);
      }
      rect(295, 357, 71, 305, ink);
      rect(14, 552, 484, 156, ink);
      swallow(c, 323, 414, 124, ivory);
      print(c, 'RADIO', 249, 601, 106, ivory);
      print(c, 'S A N   V E R O', 256, 681, 41, '#ffa852');
    } else if (id === 'milk') {
      rect(14, 14, 484, 698, '#417161');
      circle(255, 323, 205, '#f8b451');
      poly(
        [
          [218, 145],
          [290, 145],
          [300, 230],
          [344, 266],
          [344, 496],
          [170, 496],
          [170, 266],
          [214, 230],
        ],
        ivory,
      );
      rect(208, 141, 96, 26, vermilion);
      rect(170, 301, 174, 128, vermilion);
      swallow(c, 257, 372, 71, ivory);
      print(c, 'LATTE', 256, 576, 142, ivory);
      print(c, 'L A T T E R I A    D E L    L A G O', 256, 669, 27, ivory);
    } else if (id === 'train') {
      rect(12, 12, 488, 703, '#d58c47');
      circle(258, 285, 200, '#ecbe65');
      for (let i = 0; i < 9; i++) line(c, 2, 520, 490, 30 + 60 * i, ink, 9);
      rect(13, 518, 486, 194, ink);
      print(c, 'PARTENZE', 256, 580, 97, ivory);
      print(c, 'D A L L E   O R E   0 6 . 0 0', 256, 660, 30, ivory);
    } else {
      const order = id === 'order';
      rect(15, 15, W - 30, L - 30, '#d8bd8a');
      c.lineWidth = 5;
      c.strokeStyle = ink;
      c.strokeRect(26, 26, W - 52, L - 52);
      print(c, order ? 'BEKANNTMACHUNG' : 'COMUNE DI SAN VERO', W / 2, 76, 53);
      print(c, order ? 'AVVISO' : 'TESSERE', W / 2, 178, 132, vermilion);
      print(c, order ? 'COPRIFUOCO' : 'RAZIONAMENTO', W / 2, 273, 61);
      print(c, order ? '20.00 — 06.00' : 'APRILE   1945', W / 2, 350, 68, ink);
      line(c, 56, 407, W - 56, 407, ink, 5);
      const r = seeded(283);
      for (let j = 0; j < 10; j++) line(c, 56, 442 + j * 15, r(368, 461), 442 + j * 15, ink, r(2, 5));
      print(c, order ? 'IL COMANDO TEDESCO' : 'IL COMMISSARIO', W * 0.57, 618, 23);
      c.strokeStyle = vermilion;
      c.lineWidth = 5;
      c.beginPath();
      c.arc(131, 604, 59, 0, TAU);
      c.stroke();
      print(c, 'VISTO', 131, 604, 28, vermilion);
    }
    patina(c, W, L, 24000);
  });
  return a.plane(p, x, y, z, w, h, mat, ry);
}
export function lamps(s: Stage, p: Root, x: number, z: number, lit = true, point = false) {
  const a = s.a,
    g = group(p, x, 0, z);
  const c = 0x203532;
  a.cyl(g, 0, 0.17, 0, 0.171, 0.34, c, 10, 0.225);
  a.cyl(g, 0, 0.607, 0, 0.093, 0.54, c, 10, 0.146);
  a.cyl(g, 0, 1.921, 0, 0.058, 2.38, c, 10, 0.082);
  for (const y of [0.34, 0.89, 2.61, 2.92]) a.cyl(g, 0, y, 0, 0.108, 0.069, brass, 10);
  a.cyl(g, 0, 3.012, 0, 0.211, 0.125, c, 6, 0.086);
  a.cyl(g, 0, 3.308, 0, 0.27, 0.488, lit ? a.light(0xffce73) : 0xe7d59e, 6, 0.193);
  for (let i = 0; i < 6; i++)
    a.beam(
      g,
      [0.193 * Math.sin((i * PI) / 3), 3.061, 0.193 * Math.cos((i * PI) / 3)],
      [0.277 * Math.sin((i * PI) / 3), 3.56, 0.277 * Math.cos((i * PI) / 3)],
      0.018,
      c,
    );
  a.cyl(g, 0, 3.55, 0, 0.336, 0.067, c, 6);
  a.cyl(g, 0, 3.682, 0, 0.078, 0.221, c, 6, 0.32);
  a.ball(g, 0, 3.847, 0, 0.071, 0.116, 0.071, brass);
  a.stain(g, 0, 0, 0, 0.934, 0.898);
  if (lit) {
    a.halo(g, 0, 3.31, 0.25, 2.58, 0xffa354, 0.68);
    if (point) a.bulb(g, 0, 3, 0, 0xffae56, 8, 6);
  }
  return g;
}
export function crate(
  a: Atelier,
  p: Root,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  ry = 0.08,
  c = oak,
) {
  const g = group(p, x, y, z, ry);
  a.box(g, 0, h / 2, 0, w, h, d, c);
  for (let j = 0; j < 5; j++)
    a.box(g, 0, ((j + 0.51) * h) / 5, 0, w + 0.01, h / 5 - 0.012, d + 0.009, tint(c, 0.83 + 0.14 * Math.cos(j * 2)));
  for (const k of [-1, 1]) {
    a.box(g, k * (w / 2 - 0.078), h / 2, 0, 0.139, h + 0.036, d + 0.052, c);
    a.box(g, 0, h / 2, k * (d / 2 - 0.093), w + 0.061, h + 0.03, 0.118, c);
    a.bar(g, [-w * 0.395, 0.075, k * (d / 2 + 0.018)], [w * 0.394, h - 0.075, k * (d / 2 + 0.018)], 0.116, 0.036, c);
    for (const j of [-1, 1]) a.box(g, (k * w) / 2, h / 2, j * (d / 2 - 0.056), 0.074, h + 0.057, 0.122, iron);
  }
  if (y === 0) a.stain(g, 0, 0, 0, w * 1.5, d * 1.58);
  return g;
}
export function valise(
  a: Atelier,
  p: Root,
  x: number,
  y: number,
  z: number,
  w = 0.84,
  d = 0.52,
  h = 0.28,
  c = 0x874432,
  ry = 0.05,
) {
  const g = group(p, x, y, z, ry);
  a.box(g, 0, h / 2, 0, w, h, d, c);
  a.box(g, 0, h * 0.66, 0, w + 0.009, h * 0.09, d + 0.009, edge);
  a.box(g, 0, h / 2, d / 2 + 0.036, 0.168, 0.034, 0.054, edge);
  for (const k of [-1, 1]) {
    a.box(g, k * w * 0.31, h / 2, 0, 0.066, h + 0.018, d + 0.019, edge);
    a.box(g, k * w * 0.31, h * 0.61, d / 2 + 0.018, 0.079, 0.077, 0.031, brass);
    a.box(g, k * 0.076, h / 2, d / 2 + 0.028, 0.034, 0.04, 0.061, brass);
    for (const l of [-1, 1])
      for (const m of [-1, 1])
        a.box(g, k * (w / 2 - 0.052), h / 2 + l * (h / 2 - 0.028), m * (d / 2 - 0.046), 0.108, 0.066, 0.094, edge);
  }
  if (y === 0) a.stain(g, 0, 0, 0, w * 1.4, d * 1.53);
  return g;
}
