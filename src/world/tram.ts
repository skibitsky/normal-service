import { H, lerp } from '../math';
import { Atelier, Root, brass, group, ink, ivory, swallow } from './atelier';
import { Stage } from './stage';

const red = '#ca3c24',
  red2 = '#852b20',
  black = '#222e36',
  cream = '#f8cb8f',
  stripe = '#ee994b',
  iron = '#3d484b';
export function tram(s: Stage, g: Root, open = false, lit = false) {
  const a = s.a;
  const hc = 2.52,
    hw = 1.34,
    hd = 1.76;
  // Steel chassis, screwed oak floor and fluted valance.
  a.box(g, 0, -0.2, 0, 2.54, 0.34, 3.41, black);
  for (let i = 0; i < 11; i++) a.box(g, (i - 5) * 0.237, -0.06, 0, 0.234, 0.12, 3.44, i % 2 ? 0x8c4c30 : 0x9d5734);
  for (const k of [-1, 1]) {
    a.box(g, k * 1.1, -0.38, 0, 0.142, 0.115, 3.12, iron);
    a.box(g, 0, -0.39, k * 1.22, 2.23, 0.14, 0.13, iron);
  }
  for (const k of [-1, 1])
    for (const w of [-1, 1]) a.box(g, hw * k, hc * 0.495, hd * w, 0.142, hc + 0.07, 0.142, red2);
  const paneColor = s.a.glass(lit ? 0xffbe6c : 0x92bece, lit ? 0.21 : 0.12);
  for (let i = 0; i < 4; i++) {
    const p = group(g, 0, 0, 0, H * i);
    const w = i % 2 ? hd : hw,
      z = i % 2 ? hw : hd;
    const n = i % 2 ? 4 : 3;
    const unit = (w * 2) / n;
    const recess = open && i === 1;
    const frame = (x: number, y: number, width: number, h: number, c: string, d = 0.112, Z = z) =>
      a.box(p, x, y, Z, width, h, d, c);
    frame(0, 2.345, 2 * w, 0.39, red);
    frame(0, 2.192, 2 * w, 0.07, cream, 0.141);
    frame(0, 2.49, 2 * w + 0.064, 0.052, red2, 0.164);
    for (let j = 0; j < n; j++) {
      const X = -w + unit * (j + 0.5);
      if (!recess || j === 0 || j === 3) {
        frame(X, 0.46, unit, 0.98, red);
        frame(X, 0.957, unit, 0.085, cream, 0.165);
        frame(X, 0.77, unit, 0.049, stripe, 0.124);
        frame(X, 0.08, unit, 0.12, red2, 0.136);
        frame(X, 0.159, unit, 0.035, cream, 0.137);
        frame(X, 0.015, unit, 0.097, black, 0.18);
        frame(X, 1.05, unit, 0.115, red, 0.115);
        frame(X, 1.139, unit, 0.037, black, 0.1);
        frame(X, 2.105, unit, 0.076, black, 0.115);
        for (const k of [-1, 1]) {
          frame(X + k * (unit / 2 - 0.044), 1.61, 0.083, 1.08, red);
          frame(X + k * (unit / 2 - 0.09), 1.61, 0.027, 1.03, black, 0.1);
        }
        a.plane(p, X, 1.61, z, unit - 0.14, 0.99, paneColor);
        if (lit) a.plane(p, X, 1.61, z - 0.016, unit - 0.18, 0.98, a.glass(0xffb354, 0.29));
        for (const k of [-1, 1]) {
          for (let l = 0; l < 3; l++)
            a.oval(p, X + k * (unit / 2 - 0.069), 0.23 + l * 0.23, z + 0.063, 0.017, 0.017, 0.011, red2, 6);
        }
        if (i % 2 && j > 0 && j < n - 1) {
          frame(X, 0.453, 0.59, 0.42, red2, 0.028, z + 0.056);
          frame(X, 0.453, 0.53, 0.36, red, 0.026, z + 0.067);
        }
      }
    }
    for (const k of [-1, 1]) {
      frame(k * w, 1.21, 0.123, 2.42, red, 0.157);
      frame(k * (w - 0.158), 2.342, 0.19, 0.09, cream, 0.04, z + 0.076);
      a.beam(p, [k * (w - 0.119), 0.48, z + 0.13], [k * (w - 0.119), 1.28, z + 0.13], 0.023, brass);
      for (const Y of [0.48, 1.28]) a.beam(p, [k * (w - 0.119), Y, z + 0.13], [k * (w - 0.119), Y, z], 0.024, iron);
    }
    a.label(
      p,
      0,
      2.348,
      z + 0.059,
      w * 1.26,
      0.222,
      i % 2 ? 'F U N I V I A   •   S A N   V E R O' : 'S A N   V E R O',
      black,
      ivory,
      0,
      !lit,
      false,
    );
    if (!(i % 2)) {
      a.cyl(p, 0, 0.47, z + 0.067, 0.256, 0.052, cream, 32).rotation.x = H;
      a.ring(p, 0, 0.47, z + 0.098, 0.224, 0.017, red2);
      a.label(p, 0, 0.48, z + 0.103, 0.25, 0.37, '2', '', red2, 0, true, false);
      for (const k of [-1, 1]) {
        for (let l = 0; l < 3; l++)
          frame(0.695 * k, 0.51 - l * 0.066, 0.49 - l * 0.092, 0.034, cream, 0.02, z + 0.068);
        a.cyl(p, k * 0.981, 0.289, z + 0.117, 0.115, 0.118, black, 14).rotation.x = H;
        a.oval(p, k * 0.981, 0.289, z + 0.177, 0.088, 0.088, 0.034, a.light(lit ? 0xffeeaf : 0xffce81), 12);
        if (lit) a.halo(p, k * 0.981, 0.289, z + 0.211, 0.81, 0xffae56, 0.59);
      }
    } else if (!recess) {
      for (const k of [-1, 1]) frame(k * 0.882, 1.09, 0.047, 2.15, red2, 0.038, z + 0.087);
      a.plane(
        p,
        -1.29,
        0.49,
        z + 0.062,
        0.5,
        0.5,
        a.graphic('bird-decal', 200, 200, (c) => swallow(c, 100, 104, 96, ivory), true, true),
      );
      a.label(p, 1.31, 0.45, z + 0.067, 0.42, 0.49, '02', '', cream, 0, true, false);
    }
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 5; i++) a.box(g, 0, 0.48, k * (1.17 + 0.108 * i), 2.45, 0.056, 0.102, 0x86482a);
    for (let i = 0; i < 3; i++) a.box(g, 0, 0.764 + i * 0.1, k * 1.641, 2.44, 0.09, 0.04, 0x86482a);
    for (const m of [-1, 1]) {
      a.box(g, m * 0.95, 0.224, k * 1.321, 0.089, 0.42, 0.39, iron);
      a.beam(g, [m * 1.164, 0.95, k * 1.122], [m * 1.164, 2.36, k * 1.122], 0.023, brass);
    }
    a.beam(g, [k * 0.736, 2.239, -1.65], [k * 0.736, 2.239, 1.65], 0.022, brass);
    for (let j = -1; j < 2; j++) {
      a.box(g, 0.736 * k, 2.155, j * 0.74, 0.043, 0.19, 0.042, 0x693e22);
      a.ring(g, 0.736 * k, 1.992, j * 0.74, 0.093, 0.017, 0x472d23, 0, H, 14);
    }
  }
  a.box(g, 0, 2.54, 0, 2.99, 0.148, 3.91, black);
  a.box(g, 0, 2.649, 0, 2.73, 0.142, 3.66, iron);
  a.box(g, 0, 2.74, 0, 1.363, 0.11, 3.52, black);
  a.box(g, 0, 2.44, 0, 2.54, 0.073, 3.432, cream);
  for (let j = 0; j < 4; j++)
    for (const k of [-1, 1]) a.box(g, k * (0.43 + 0.23 * j), 2.737, 0, 0.05, 0.058, 3.54, black);
  a.cyl(g, 0, 2.37, 0, 0.285, 0.078, brass, 18);
  a.oval(g, 0, 2.313, 0, 0.218, 0.094, 0.218, a.light(0xffda8b));
  if (lit) a.halo(g, 0, 2.16, 0, 2.5, 0xffbb67, 0.4);
  // Hanger curves out and back around the track rope.
  for (const k of [-1, 1]) {
    a.box(g, 0, 2.904, k * 0.57, 1.19, 0.26, 0.28, iron);
    a.bar(g, [-0.39, 2.8, k * 0.61], [0.23, 4.27, k * 0.36], 0.172, 0.191, iron);
    a.bar(g, [0.46, 2.8, k * 0.61], [0.24, 4.29, k * 0.36], 0.168, 0.19, black);
    a.bar(g, [0.23, 4.25, k * 0.36], [0.23, 4.947, k * 0.26], 0.167, 0.17, black);
    a.cyl(g, 0.289, 4.26, k * 0.35, 0.144, 0.082, brass, 10).rotation.z = H;
  }
  a.box(g, 0.18, 4.84, 0, 0.29, 0.45, 0.83, iron);
  return g;
}

export function runningGear(a: Atelier, p: Root) {
  for (const k of [-1, 1]) {
    a.box(p, k * 0.18, 0.24, 0, 0.092, 0.146, 2.88, ink);
    for (const i of [-1, 1]) {
      a.box(p, k * 0.183, 0.23, i * 1.306, 0.101, 0.26, 0.41, 0x364448);
      a.beam(p, [k * 0.144, 0.195, i * 1.31], [k * 0.166, -0.23, i * 0.41], 0.068, 0x323d3e);
    }
  }
  for (const j of [-1.34, -0.81, 0.81, 1.34]) {
    a.cyl(p, 0, 0.19, j, 0.186, 0.33, 0x17252c, 16).rotation.z = H;
    for (const k of [-1, 1]) a.cyl(p, k * 0.227, 0.192, j, 0.074, 0.078, brass, 10).rotation.z = H;
  }
}
export function cable(a: Atelier, g: Root, low: number, high: number) {
  for (const [x, y, t] of [
    [0, 0, 0.037],
    [0, 0.49, 0.021],
    [0.055, -0.316, 0.015],
  ]) {
    a.beam(g, [x, y, low], [x, y, high], t, 0x192331);
  }
}
export function tower(a: Atelier, g: Root, x: number, y: number, z: number, h: number) {
  const p = group(g, x, y, z);
  for (const k of [-1, 1])
    for (const m of [-1, 1]) {
      a.beam(p, [k * 1.2, 0, m * 0.74], [k * 0.51, h, m * 0.32], 0.112, 0x263336, 0.064);
      const n = Math.ceil(h / 1.82);
      for (let j = 0; j < n; j++) {
        const x0 = lerp(1.2, 0.51, j / n),
          x1 = lerp(1.2, 0.51, (j + 1) / n),
          y0 = (j * h) / n,
          y1 = ((j + 1) * h) / n;
        a.beam(p, [k * x0, y0, m * x0 * 0.614], [-k * x1, y1, m * x1 * 0.614], 0.046, 0x2d3e42);
        a.beam(p, [k * x0, y0, m * x0 * 0.614], [k * x1, y1, -m * x1 * 0.614], 0.045, 0x344649);
      }
    }
  a.box(p, 0, h - 0.41, 0, 7, 0.28, 1.1, 0x1e2d38);
  for (const k of [-1, 1]) a.beam(p, [k * 0.56, h - 2.42, 0], [k * 3.1, h - 0.45, 0], 0.095, ink);
}
